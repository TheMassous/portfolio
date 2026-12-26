import { assistant, projects, ui, type CertificateId, type Localized, type ProjectId } from "@/content/portfolio";
import type { ObjectId } from "./art";

/** What a panel shows. */
export type View = { kind: "about" } | { kind: "contact" } | { kind: "all" } | { kind: "assistant" } | { kind: "certificate"; id: CertificateId } | { kind: "cv" };
export type Action = View | { kind: "project"; id: ProjectId } | { kind: "replay" };
/** The page of a project, and the object it comes from. */
export interface Page {
  id: ProjectId;
  object: ObjectId;
  /** The button that led here from another project. */
  way?: "previous" | "next";
}

export interface SceneObject {
  id: ObjectId;
  name: string | Localized;
  opens: Action;
  /** On hover, focus or tap: rise above its shadow, or light up in place. */
  reaction: "lift" | "glow";
  /** Where its signal blinks, in % of the object: [x, y] in landscape, then in portrait. Only on projects. */
  signal?: { wide: [number, number]; tall: [number, number] };
}

/** Shadows and glows reach this far past their object, in %. Same value as PAD in scripts/build-scene.mjs. */
export const SPRITE_PAD = 30;

function project(id: ProjectId): Pick<SceneObject, "name" | "opens"> {
  const name = projects.find((p) => p.id === id)?.name ?? id;
  return { name, opens: { kind: "project", id } };
}

/**
 * The order is the keyboard (Tab) order, and the stacking order where objects
 * are close: the later one wins the tap. Positions come from positions.json.
 */
export const objects: SceneObject[] = [
  { id: "laptop", name: assistant.name, opens: { kind: "assistant" }, reaction: "glow" },
  { id: "dumbbell", ...project("gymz"), reaction: "lift", signal: { wide: [50, 48], tall: [50, 48] } },
  { id: "phone", ...project("vermeg"), reaction: "lift", signal: { wide: [72, 74], tall: [80, 24] } },
  { id: "xray", ...project("chestxpert"), reaction: "glow", signal: { wide: [70, 56], tall: [68, 56] } },
  { id: "frame", name: ui.frameName, opens: { kind: "about" }, reaction: "glow" },
  { id: "wizard-hat", ...project("teachini"), reaction: "lift", signal: { wide: [48, 58], tall: [48, 58] } },
  { id: "bird", ...project("twitter"), reaction: "lift", signal: { wide: [48, 66], tall: [48, 66] } },
  { id: "blocks", ...project("english"), reaction: "glow", signal: { wide: [50, 72], tall: [50, 72] } },
  { id: "envelope", name: ui.contact, opens: { kind: "contact" }, reaction: "lift" },
  { id: "football", name: ui.replay, opens: { kind: "replay" }, reaction: "lift" },
];

/** Stars painted in each room's window: [x, y] in %, wide then tall. */
export const stars: { wide: [number, number]; tall: [number, number] }[] = [
  { wide: [50.2, 9.9], tall: [55.3, 23.1] },
  { wide: [39.9, 13.8], tall: [41, 24.8] },
  { wide: [43.4, 6.9], tall: [45.9, 21.8] },
  { wide: [43, 13.8], tall: [45.4, 24.8] },
  { wide: [54.2, 4.2], tall: [60.8, 20.5] },
  { wide: [52.2, 20.8], tall: [60.1, 26.9] },
  { wide: [39.2, 19.2], tall: [40.2, 27.1] },
  { wide: [48.4, 32.5], tall: [52.8, 33.1] },
  { wide: [43.1, 34.7], tall: [45.9, 34] },
  { wide: [53.4, 30], tall: [59.8, 33.9] },
  { wide: [45.6, 36.8], tall: [49.2, 35] },
];
