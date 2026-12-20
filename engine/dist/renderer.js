import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import puppeteer from "puppeteer-core";
import { buildCompositionHtml, ENGINE_DIR, loadProject } from "./composition.js";
/** Find a Chrome/Chromium binary: env override, then the Puppeteer cache. */
export function findChrome() {
    for (const env of ["CHROME_PATH", "PUPPETEER_EXECUTABLE_PATH"]) {
        if (process.env[env] && existsSync(process.env[env]))
            return process.env[env];
    }
    const cache = join(homedir(), ".cache", "puppeteer");
    const candidates = [];
    const walk = (dir, depth) => {
        if (depth > 4 || !existsSync(dir))
            return;
        for (const e of readdirSync(dir, { withFileTypes: true })) {
            const p = join(dir, e.name);
            if (e.isDirectory())
                walk(p, depth + 1);
            else if (e.name === "chrome-headless-shell" || e.name === "chrome")
                candidates.push(p);
        }
    };
    walk(cache, 0);
    // Prefer the lighter headless shell; it renders identical frames for our use.
    candidates.sort((a, b) => Number(b.includes("headless-shell")) - Number(a.includes("headless-shell")));
    for (const sys of ["/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/google-chrome"]) {
        if (existsSync(sys))
            candidates.push(sys);
    }
    return candidates[0] ?? null;
}
function run(cmd, args, label) {
    const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    if (r.status !== 0)
        throw new Error(`${label} failed:\n${(r.stderr || r.stdout || "").slice(-3000)}`);
}
/**
 * Deterministic frame render: seek(t) -> screenshot -> FFmpeg image2pipe.
 * No wall-clock animation anywhere: GSAP timeline is paused, CSS has no
 * animations, grain/captions/counters are pure functions of t.
 */
export async function renderSilent(projectDir, project, outFile, opts = {}) {
    const fps = opts.fps ?? project.fps ?? 30;
    const scale = opts.scale ?? 1;
    const width = Math.round((project.width * scale) / 2) * 2;
    const height = Math.round((project.height * scale) / 2) * 2;
    const frames = Math.max(1, Math.round(project.duration * fps));
    const chrome = findChrome();
    if (!chrome)
        throw new Error("No Chrome found. Set CHROME_PATH or install via: npx puppeteer browsers install chrome-headless-shell");
    const html = buildCompositionHtml(projectDir, project, scale);
    const tmpHtml = join(tmpdir(), `studio-composition-${process.pid}.html`);
    writeFileSync(tmpHtml, html);
    mkdirSync(dirname(resolve(outFile)), { recursive: true });
    const browser = await puppeteer.launch({
        executablePath: chrome,
        headless: true,
        args: [
            "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage",
            "--hide-scrollbars", "--force-color-profile=srgb",
            "--autoplay-policy=no-user-gesture-required",
            `--window-size=${width},${height}`,
        ],
    });
    const ffmpeg = spawn("ffmpeg", [
        "-y", "-f", "image2pipe", "-framerate", String(fps), "-i", "-",
        "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-r", String(fps),
        "-crf", String(opts.crf ?? 18), "-preset", opts.preset ?? (scale < 1 ? "veryfast" : "medium"),
        "-movflags", "+faststart", outFile,
    ], { stdio: ["pipe", "ignore", "pipe"] });
    let ffErr = "";
    ffmpeg.stderr?.on("data", (d) => { ffErr = (ffErr + d).slice(-4000); });
    const ffDone = new Promise((res, rej) => {
        ffmpeg.on("error", rej);
        ffmpeg.on("close", (code) => (code === 0 ? res() : rej(new Error(`ffmpeg encode failed (${code}):\n${ffErr}`))));
    });
    try {
        const page = await browser.newPage();
        await page.setViewport({ width, height, deviceScaleFactor: 1 });
        await page.goto(`file://${tmpHtml}`, { waitUntil: "load", timeout: 60_000 });
        await page.evaluate(() => window.__ready);
        const t0 = Date.now();
        for (let i = 0; i < frames; i++) {
            const t = i / fps;
            await page.evaluate((tt) => window.__seek(tt), t);
            // JPEG q90: ~3x faster than PNG capture, visually lossless at CRF 18 re-encode
            const shot = await page.screenshot({ type: "jpeg", quality: 90 });
            if (!ffmpeg.stdin.write(shot)) {
                await new Promise((res) => ffmpeg.stdin.once("drain", res));
            }
            if (i % 60 === 0 || i === frames - 1) {
                const pct = Math.round(((i + 1) / frames) * 100);
                console.log(`  frame ${i + 1}/${frames} (${pct}%) t=${t.toFixed(2)}s elapsed=${((Date.now() - t0) / 1000).toFixed(1)}s`);
            }
        }
        ffmpeg.stdin.end();
        await ffDone;
    }
    finally {
        await browser.close().catch(() => { });
        if (!ffmpeg.killed)
            ffmpeg.kill();
    }
    return { frames, fps, width, height };
}
/** Fallback audio mux when engine/audio/mix.mjs is absent: voice + quiet BGM. */
function fallbackMux(projectDir, project, silent, out) {
    const audio = project.audio ?? {};
    const voice = audio.voice && existsSync(join(projectDir, audio.voice)) ? join(projectDir, audio.voice) : null;
    const bgm = audio.bgm && existsSync(join(projectDir, audio.bgm)) ? join(projectDir, audio.bgm) : null;
    if (audio.sfx?.length)
        console.warn("WARN: SFX cues ignored in fallback mux (audio/mix.mjs handles SFX)");
    const dur = String(project.duration);
    if (!voice && !bgm) {
        run("ffmpeg", ["-y", "-i", silent, "-f", "lavfi", "-i", "anullsrc=r=48000:cl=stereo",
            "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-shortest", out], "silent-audio mux");
    }
    else if (voice && bgm) {
        run("ffmpeg", ["-y", "-i", silent, "-i", voice, "-stream_loop", "-1", "-i", bgm,
            "-filter_complex", "[1:a]volume=1.0[v];[2:a]volume=0.16[b];[v][b]amix=inputs=2:duration=first:dropout_transition=0[a]",
            "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-t", dur, out], "voice+bgm mux");
    }
    else {
        const src = (voice ?? bgm);
        const vol = voice ? "1.0" : "0.5";
        run("ffmpeg", ["-y", "-i", silent, "-stream_loop", voice ? "0" : "-1", "-i", src,
            "-map", "0:v", "-map", "1:a", "-af", `volume=${vol}`, "-c:v", "copy", "-c:a", "aac", "-t", dur, out], "audio mux");
    }
}
export async function makeVideo(projectDir, outFile, opts = {}) {
    projectDir = resolve(projectDir);
    outFile = resolve(outFile);
    const project = loadProject(projectDir);
    const silent = outFile.replace(/\.mp4$/i, "") + ".silent.mp4";
    console.log(`Studio: "${project.title}" ${project.width}x${project.height} @${opts.fps ?? project.fps}fps ` +
        `${project.duration}s, ${project.scenes.length} scenes, scale=${opts.scale ?? 1}`);
    const info = await renderSilent(projectDir, project, silent, opts);
    console.log(`Silent video: ${silent} (${info.frames} frames, ${info.width}x${info.height})`);
    const mixScript = join(ENGINE_DIR, "audio", "mix.mjs");
    if (existsSync(mixScript)) {
        console.log("Audio: engine/audio/mix.mjs (voice + ducked BGM + SFX + loudness)");
        const r = spawnSync("node", [mixScript, projectDir, silent, outFile], { stdio: "inherit" });
        if (r.status !== 0)
            throw new Error(`audio/mix.mjs failed with exit code ${r.status}`);
    }
    else {
        console.log("Audio: fallback mux (audio/mix.mjs not present)");
        fallbackMux(projectDir, project, silent, outFile);
    }
    console.log(`Done: ${outFile}`);
}
