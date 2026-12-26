import type { ComponentType } from "react";
import type { ObjectId } from "@/components/desk/art";
import type { SceneProps } from "./scenes/kit";

/** x, y, width and height, in % of the scene. */
export type Region = readonly [number, number, number, number];
type Span = readonly [number, number];

export interface Scene {
  Scene: ComponentType<SceneProps>;
  /** Width / height. */
  aspect: number;
  /** Colours of the room and of the light in it. */
  night: string;
  halo: string;
  /** Where the object is in the scene when it arrives. "stretch" makes its picture fill the scene. */
  region: (object: ObjectId) => Region | "stretch";
  /** Seconds: from the desk to the middle, lights on, to its place on the page, text, end. */
  times: { fly: Span; light: Span; settle: Span; text: Span; end: number };
}
