#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { cpus, freemem, totalmem } from "node:os";
import { join, resolve } from "node:path";
import { ENGINE_DIR } from "./composition.js";
import { findChrome, makeVideo } from "./renderer.js";
const HELP = `Jaggu Studio Engine — deterministic HTML+GSAP -> MP4

Usage:
  studio make <projectDir> [--out file.mp4] [--fps N] [--scale 0.5]
  studio doctor
  studio help

  make     Render <projectDir>/project.json to MP4 (frames -> silent video ->
           audio mix via engine/audio/mix.mjs if present, else fallback mux).
           --out    output path (default: <projectDir>/out.mp4)
           --fps    override project fps (draft: --fps 15)
           --scale  size multiplier (draft: --scale 0.5)
  doctor   Report environment: Node, FFmpeg, Chrome, GSAP, audio dept, RAM/CPU.
`;
function version(cmd, args) {
    const r = spawnSync(cmd, args, { encoding: "utf8" });
    const first = (r.stdout || r.stderr || "").split("\n")[0]?.trim();
    return r.status === 0 && first ? first : "NOT FOUND";
}
function doctor() {
    const chrome = findChrome();
    const rows = [
        ["Node", process.version],
        ["FFmpeg", version("ffmpeg", ["-version"])],
        ["FFprobe", version("ffprobe", ["-version"])],
        ["Chrome", chrome ?? "NOT FOUND (set CHROME_PATH)"],
        ["GSAP (vendored)", existsSync(join(ENGINE_DIR, "assets", "gsap.min.js")) ? "assets/gsap.min.js present (no CDN at render)" : "MISSING"],
        ["Template", existsSync(join(ENGINE_DIR, "templates", "shorts.html")) ? "templates/shorts.html" : "MISSING"],
        ["Audio dept", existsSync(join(ENGINE_DIR, "audio", "mix.mjs")) ? "audio/mix.mjs present" : "absent -> fallback mux"],
        ["HyperFrames", "v0.10.57 installs via npx; doctor: Chrome-cache perms + low RAM/tmp — see README. Engine uses its own deterministic renderer behind the same seek(t) contract."],
        ["CPU / RAM", `${cpus().length} cores, ${(totalmem() / 2 ** 30).toFixed(1)}GB total, ${(freemem() / 2 ** 30).toFixed(1)}GB free, no GPU`],
        ["Engine dir", ENGINE_DIR],
    ];
    console.log("Studio doctor\n");
    for (const [k, v] of rows)
        console.log(`  ${k.padEnd(16)} ${v}`);
}
async function main() {
    const [cmd, ...rest] = process.argv.slice(2);
    if (!cmd || cmd === "help" || cmd === "--help" || cmd === "-h") {
        console.log(HELP);
        return;
    }
    if (cmd === "doctor")
        return doctor();
    if (cmd === "make") {
        const projectDir = rest.find((a) => !a.startsWith("--"));
        if (!projectDir)
            throw new Error("usage: studio make <projectDir> [--out file.mp4] [--fps N] [--scale 0.5]");
        const flag = (name) => {
            const i = rest.indexOf(name);
            return i >= 0 ? rest[i + 1] : undefined;
        };
        const out = flag("--out") ?? join(resolve(projectDir), "out.mp4");
        const fps = flag("--fps") ? Number(flag("--fps")) : undefined;
        const scale = flag("--scale") ? Number(flag("--scale")) : undefined;
        if (fps !== undefined && !(fps > 0))
            throw new Error("--fps must be a positive number");
        if (scale !== undefined && !(scale > 0 && scale <= 2))
            throw new Error("--scale must be in (0, 2]");
        await makeVideo(projectDir, out, { fps, scale });
        return;
    }
    throw new Error(`unknown command "${cmd}"\n\n${HELP}`);
}
main().catch((err) => {
    console.error(`studio: ${err instanceof Error ? err.message : err}`);
    process.exit(1);
});
