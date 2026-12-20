import { existsSync, readFileSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
export const ENGINE_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export function loadProject(projectDir) {
    const file = join(projectDir, "project.json");
    if (!existsSync(file))
        throw new Error(`project.json not found in ${projectDir}`);
    const raw = JSON.parse(readFileSync(file, "utf8"));
    const project = {
        title: raw.title ?? "Untitled",
        width: raw.width ?? 720,
        height: raw.height ?? 1280,
        fps: raw.fps ?? 30,
        duration: raw.duration ?? 0,
        scenes: raw.scenes ?? [],
        captions: raw.captions ?? [],
        audio: raw.audio ?? {},
    };
    if (!project.duration) {
        project.duration = Math.max(0, ...project.scenes.map((s) => s.end ?? 0), ...(project.captions ?? []).map((c) => c.end ?? 0));
    }
    if (!project.duration)
        throw new Error("project.json: duration is 0 and no scenes/captions to infer it from");
    if (!project.scenes.length)
        throw new Error("project.json: at least one scene is required");
    for (const [i, s] of project.scenes.entries()) {
        if (s.image) {
            const p = isAbsolute(s.image) ? s.image : join(projectDir, s.image);
            if (!existsSync(p))
                throw new Error(`scene ${i}: image not found: ${p}`);
        }
    }
    return project;
}
/**
 * Build the self-contained composition HTML: template + vendored GSAP (file://,
 * no network CDN at render time) + project data with image paths absolutised.
 * The page exposes window.__seek(t) — a paused GSAP timeline, seeked frame by
 * frame by the renderer. This is the same contract HyperFrames compositions
 * use, so a HyperFrames backend can be swapped in later without changing
 * project.json or the template's motion design.
 */
export function buildCompositionHtml(projectDir, project, scale) {
    const template = readFileSync(join(ENGINE_DIR, "templates", "shorts.html"), "utf8");
    const gsapPath = join(ENGINE_DIR, "assets", "gsap.min.js");
    if (!existsSync(gsapPath)) {
        throw new Error("assets/gsap.min.js missing — run: npm install && cp node_modules/gsap/dist/gsap.min.js assets/");
    }
    const data = {
        ...project,
        scenes: project.scenes.map((s) => ({
            ...s,
            image: s.image
                ? pathToFileURL(isAbsolute(s.image) ? s.image : resolve(projectDir, s.image)).href
                : undefined,
        })),
    };
    return template
        .replace("%%GSAP_SRC%%", pathToFileURL(gsapPath).href)
        .replace("%%SCALE%%", String(scale))
        .replace("%%PROJECT_JSON%%", JSON.stringify(data).replace(/</g, "\\u003c"));
}
