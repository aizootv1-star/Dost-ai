// Fixed project format — other studio departments depend on this interface.
// A project folder contains project.json; all paths are relative to that folder.
export interface Scene {
  start: number;
  end: number;
  /** relative path to a still image (jpg/png/webp). Omit for a Three.js canvas slot. */
  image?: string;
  headline?: string;
  sub?: string;
  label?: string;
  /** big HUD stat, e.g. "42", "1,200+", "98%". First number counts up. */
  stat?: string;
  statLabel?: string;
  stamp?: string;
  zoom?: "in" | "out" | "pan-left" | "pan-right";
}

export interface Caption {
  start: number;
  end: number;
  text: string; // engine splits into words, highlights current word proportionally
}

export type SfxType = "whoosh" | "thud" | "pop" | "tick" | "sparkle" | "riser";

export interface Project {
  title: string;
  width: number;   // default 720
  height: number;  // default 1280
  fps: number;     // default 30
  duration: number; // seconds
  scenes: Scene[];
  captions?: Caption[];
  audio?: {
    voice?: string;
    bgm?: string;
    sfx?: { t: number; type: SfxType | string }[];
  };
}

export interface RenderOptions {
  fps?: number;
  /** 1 = full size from project.json, 0.5 = half-size draft */
  scale?: number;
  crf?: number;
  preset?: string;
}
