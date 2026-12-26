import { ARRIVED } from "@/components/desk/arrivals";

/**
 * When everything happens, in screen heights scrolled. The whole story is a
 * function of this one number, which is why scrolling back plays it in reverse.
 */
const LANDED = 11;
export const T = {
  glow: [0.2, 0.85],
  toPitch: [1.3, 1.6],
  kick: [2.6, 3.5],
  /** A plane flies by behind the boy, before and during the kick. */
  pitchPlane: [2.1, 3.4],
  /** The ball covers the screen: the scene changes behind it. */
  swap: 3.6,
  shrink: [3.7, 4.3],
  zoom: [5.2, 6.4],
  goal: 6.85,
  toRoad: [7.6, 7.9],
  bounceIn: [7.75, 8.15],
  toSousse: [8.15, 8.75],
  toCalais: [8.85, 9.75],
  /** A plane crosses the sky while the ball is on the bridge. */
  plane: [8.98, 9.6],
  /** From here the desk is pinned underneath the story. */
  desk: 10,
  roadOut: [10.05, 10.4],
  /** The bar makes way for the header of the desk, which has the same buttons. */
  barOut: [LANDED + ARRIVED - 0.3, LANDED + ARRIVED - 0.05],
  fall: [10, LANDED],
  /** The other objects have joined the ball, each in its own way: see arrivals.ts of the desk. */
  ready: LANDED + ARRIVED,
  end: LANDED + ARRIVED + 0.2,
} as const;

/** Captions: [start fading in, fully visible, start fading out, gone]. */
export const CAPTIONS = {
  computer: [-2, -1, 1.15, 1.35],
  ball: [1.6, 1.75, 2.55, 2.75],
  website: [4.2, 4.35, 5.25, 5.45],
  road: [7.9, 8.05, 9.85, 10.05],
} as const;

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);
/** Progress of `u` through a range, from 0 to 1. */
export const part = (u: number, [a, b]: readonly [number, number]) => clamp((u - a) / (b - a));
