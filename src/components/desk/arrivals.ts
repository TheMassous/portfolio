/**
 * How each object gets to its place after the ball has landed. Every function
 * turns a progress from 0 (not there yet) to 1 (exactly where it is on the desk)
 * into a CSS transform, so scrolling back plays everything in reverse.
 * Distances are in cqw and cqh: % of the width and height of the room.
 */
import type { ObjectId } from "./art";

export type Range = readonly [number, number];

/** In screen heights scrolled since the ball has landed. Nearly all at once, the dumbbell last: it makes the others jump. */
export const ARRIVALS = {
  laptop: [0.05, 0.85],
  blocks: [0.15, 0.9],
  xray: [0.2, 1.15],
  phone: [0.25, 0.85],
  envelope: [0.3, 1.2],
  "wizard-hat": [0.35, 1.4],
  frame: [0.45, 0.95],
  bird: [0.65, 1.35],
  dumbbell: [1, 1.45],
} as const satisfies Partial<Record<ObjectId, Range>>;
/** When almost everything is there, the plane of the story passes outside the window. */
export const PLANE: Range = [1, 1.57];
/** Everything is in place, and the last hop is over. */
export const ARRIVED = 1.6;

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const part = (v: number, [a, b]: Range) => clamp((v - a) / (b - a));
const { sin, cos, PI, abs } = Math;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const out = (t: number) => 1 - (1 - t) ** 3;
const smooth = (t: number) => t * t * (3 - 2 * t);

const n = (v: number) => +v.toFixed(3);
const move = (x: number, y: number, rotate = 0, scale = 1) =>
  `translate(${n(x)}cqw, ${n(y)}cqh) rotate(${n(rotate)}deg) scale(${n(scale)})`;
/** Something that swings less and less, from 1 to 0. */
const settle = (t: number, swings: number) => cos(t * swings * 2 * PI) * (1 - t) ** 2;

/** From one side of the window to the other. The distances depend on the picture: see the CSS. */
export const plane = (t: number) => `translate(calc(${n(t)} * var(--across)), calc(${n(t)} * var(--up))) rotate(var(--tilt))`;

/** Slides in closed from the front of the desk... */
export const laptop = (t: number) => {
  const away = 1 - out(part(t, [0, 0.5]));
  return move(0, 75 * away, -5 * away, 1 + 0.35 * away);
};
/** ...then opens. How far it is folded, in degrees: 0 is open. */
const lidAngle = (t: number) => {
  const open = part(t, [0.48, 0.9]);
  return 114 * (1 - smooth(open)) - 5 * sin(PI * part(t, [0.8, 1]));
};
/** Landscape: seen from the front. 78cqh is 4 times the height of the lid. */
export const lidWide = (t: number) => `perspective(78cqh) rotateX(${n(-lidAngle(t))}deg)`;
/**
 * Portrait: the laptop is turned, so its lid is skewed instead. In px of the
 * picture: the hinge, the open lid, and what the lid passes by when half folded,
 * chosen so that it ends flat on the keyboard.
 */
const HINGE = [198.4, -51.8];
const OPEN = [-33, -160];
const HALF = [92, 9];
export const lidTall = (t: number) => {
  const angle = (lidAngle(t) * PI) / 180;
  const [vx, vy] = OPEN.map((v, k) => v * cos(angle) + HALF[k] * sin(angle));
  // The matrix that leaves the hinge alone and takes the open lid to (vx, vy).
  const det = HINGE[0] * OPEN[1] - HINGE[1] * OPEN[0];
  const a = (HINGE[0] * OPEN[1] - vx * HINGE[1]) / det;
  const b = (HINGE[1] * OPEN[1] - vy * HINGE[1]) / det;
  const c = (vx * HINGE[0] - HINGE[0] * OPEN[0]) / det;
  const d = (vy * HINGE[0] - HINGE[1] * OPEN[0]) / det;
  return `matrix(${[a, b, c, d].map((v) => v.toFixed(5)).join(", ")}, 0, 0)`;
};
/** The back of the lid shows until it is seen from the side. */
export const lidBackWide = (t: number) => (lidAngle(t) > 76 ? 1 : 0);
export const lidBackTall = (t: number) => (lidAngle(t) > 80 ? 1 : 0);
export const screenLight = (t: number) => sin(PI * part(t, [0.82, 1]));

/** Three cubes tumble down one after the other, and bounce. */
export const cube = (i: number) => (all: number) => {
  const t = part(all, [i * 0.2, i * 0.2 + 0.6]);
  const fall = part(t, [0, 0.6]);
  const bounce = 7 * sin(PI * part(t, [0.6, 0.85])) + 2 * sin(PI * part(t, [0.85, 1]));
  const side = [-1, 1, 1][i];
  return move(side * 9 * (1 - fall), -100 * (1 - fall * fall) - bounce, side * -330 * (1 - fall) + side * 7 * sin(PI * part(t, [0.6, 0.85])));
};

/** Flicked across the desk, spinning. It vibrates once it has stopped. */
export const phone = (t: number) => {
  const away = (1 - part(t, [0, 0.72])) ** 2.4;
  const buzz = sin(part(t, [0.76, 1]) * 9 * 2 * PI) * sin(PI * part(t, [0.76, 1]));
  return move(60 * away + 0.12 * buzz, 14 * away, 620 * away + 2.2 * buzz);
};

/** A sheet of paper: it swings from side to side, tilts and slows down on each turn. */
export const envelope = (t: number) => {
  const left = 1 - t;
  const swing = t * 3.5 * PI;
  const size = left ** 0.7;
  const x = 17 * sin(swing) * size;
  const y = -105 * left - 6 * (1 - cos(2 * swing)) * left;
  return `translate(${n(x)}cqw, ${n(y)}cqh) perspective(60cqh) rotate(${n(-26 * cos(swing) * size * part(left, [0, 0.15]))}deg) rotateX(${n(48 * sin(swing * 1.4) * size)}deg) rotateY(${n(30 * sin(swing) * size)}deg)`;
};

/** The X-ray floats to the wall, hangs from its first piece of tape, then swings straight. */
export const sheet = (t: number) => {
  const away = 1 - out(part(t, [0, 0.4]));
  const hang = 9 * settle(part(t, [0.5, 0.78]), 1.5);
  return `translate(calc(var(--from) * ${n(55 * away)}cqw), ${n(-6 * sin(PI * away))}cqh) rotate(${n(hang + 22 * away * cos(away * 5))}deg) scale(${n(1 + 0.25 * away)})`;
};
/** When each piece of tape is pressed on. The landscape X-ray only has the first two. */
export const TAPES: Range[] = [
  [0.4, 0.5],
  [0.72, 0.82],
  [0.81, 0.91],
  [0.9, 1],
];
export const tape = (i: number) => (all: number) => {
  const away = 1 - part(all, TAPES[i]) ** 2;
  return move((i % 2 ? 4 : -4) * away, -7 * away, (i % 2 ? 50 : -50) * away, 1 + 1.8 * away);
};
export const tapeShown = (i: number) => (all: number) => part(all, [TAPES[i][0], TAPES[i][0] + 0.03]);

/** Drops onto the shelf and rocks. */
export const frame = (t: number) => {
  const fall = part(t, [0, 0.5]);
  const rock = part(t, [0.5, 1]);
  return move(0, -65 * (1 - fall * fall), rock > 0 ? 7 * sin(rock * 5 * PI) * (1 - rock) ** 1.6 : 0);
};

/** Loops through the room, hovers above the shelf, and lets itself down. */
export const hatAt = (t: number) => {
  const flight = part(t, [0, 0.8]);
  const left = 1 - smooth(flight);
  const loops = flight * 2.25 * 2 * PI;
  const wide = left ** 0.6;
  const hover = 9 * (1 - smooth(part(t, [0.84, 1])));
  return {
    x: -78 * left + 9 * sin(loops) * wide,
    y: 26 * left - 15 * (1 - cos(loops)) * wide * 0.8 - hover * smooth(flight),
    turn: -400 * left + 12 * sin(PI * part(t, [0.72, 1]) * 2) * (1 - part(t, [0.72, 1])),
    scale: 1 + 0.35 * sin(PI * flight),
  };
};
export const hat = (t: number) => {
  const { x, y, turn, scale } = hatAt(t);
  return move(x, y, turn, scale);
};
/** The stars the hat leaves behind: each one stays where the hat was a moment ago, and sinks. */
export const TRAIL = 18;
export const trail = (i: number) => (t: number) => {
  const age = (i + 1) * 0.02;
  const { x, y } = hatAt(clamp(t - age));
  const spread = sin(i * 12.9) * 2.6;
  return move(x + spread * 0.7, y + 5 + spread + i * 0.45, i * 40 + t * 500, trailShown(i)(t) * (0.55 + 0.45 * abs(sin(i * 7 + t * 45))));
};
export const trailShown = (i: number) => (t: number) => {
  const age = (i + 1) * 0.02;
  return part(t, [age, age + 0.04]) * (1 - part(t, [0.8 + age * 0.35, 0.86 + age * 0.35])) * (1 - i / (TRAIL + 4));
};
/** A last ring of stars when it lands. */
export const POOF = 8;
export const poof = (i: number) => (t: number) => {
  const p = out(part(t, [0.88, 1]));
  const angle = (i / POOF) * 2 * PI + 0.3;
  return move(6.5 * cos(angle) * p, 9 * sin(angle) * p, 200 * p, sin(PI * p));
};
export const poofShown = (t: number) => (t > 0.88 && t < 1 ? 1 : 0);

/** Flutters in from outside, then takes two little hops. */
export const bird = (t: number) => {
  const flight = part(t, [0, 0.7]);
  const left = 1 - out(flight);
  const flap = sin(t * 26 * PI) * (1 - part(t, [0.6, 0.72]));
  const hops = 3.2 * abs(sin(2 * PI * part(t, [0.7, 1]))) * (1 - 0.5 * part(t, [0.7, 1]));
  return `translate(${n(52 * left)}cqw, ${n(-30 * left + 5 * sin(flight * 3 * PI) * left ** 0.5 - hops)}cqh) rotate(${n(-20 * left + 9 * sin(flight * 3 * PI) * left)}deg) scale(${n(1 - 0.04 * flap)}, ${n(1 + 0.13 * flap)})`;
};

/** Heavy: straight down, one tiny bounce, and what lies on the desk jumps. */
const THUD = 0.45;
export const dumbbell = (t: number) => {
  const fall = part(t, [0, THUD]);
  const after = part(t, [THUD, 1]);
  return move(0, -95 * (1 - fall * fall) - 1.6 * sin(PI * part(after, [0, 0.4])), 24 * (1 - fall) - 5 * sin(PI * part(after, [0, 0.55])));
};
const [heavy, landed] = ARRIVALS.dumbbell;
const thud = lerp(heavy, landed, THUD);
/** How high an object of the desk is thrown by the dumbbell, `time` being the same clock as ARRIVALS. */
export const jump = (time: number) =>
  move(0, -2.2 * sin(PI * part(time, [thud, thud + 0.2])) - 0.5 * sin(PI * part(time, [thud + 0.2, thud + 0.32])));
