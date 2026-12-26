import type { Region } from "./types";

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const clamp = (v: number) => Math.min(1, Math.max(0, v));
/** Progress of `v` through a range, from 0 to 1. */
export const part = (v: number, [a, b]: readonly [number, number]) => clamp((v - a) / (b - a));
export const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

export function mix(a: Box, b: Box, t: number): Box {
  const at = (key: keyof Box) => a[key] + (b[key] - a[key]) * t;
  return { x: at("x"), y: at("y"), w: at("w"), h: at("h") };
}

export const boxOf = ({ x, y, width: w, height: h }: DOMRect): Box => ({ x, y, w, h });

/** The scene as large as the screen allows, in the middle. */
export function centreBox(aspect: number): Box {
  const h = Math.min(window.innerHeight * 0.84, (window.innerWidth * 0.86) / aspect);
  const w = h * aspect;
  return { x: (window.innerWidth - w) / 2, y: (window.innerHeight - h) / 2, w, h };
}

/** The scene so small that the object in it, which fits inside `region`, is exactly where it was on the desk. */
export function startBox(object: Box, region: Region | "stretch", aspect: number): Box {
  if (region === "stretch") return object;
  // As if the scene was 1 wide.
  const [x, y, w, h] = region.map((v) => v / 100);
  const height = 1 / aspect;
  const shape = object.w / object.h;
  const width = Math.min(w, h * height * shape);
  const scale = object.w / width;
  const left = x + (w - width) / 2;
  const top = y * height + (h * height - width / shape) / 2;
  return { x: object.x - left * scale, y: object.y - top * scale, w: scale, h: height * scale };
}
