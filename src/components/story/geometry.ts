import portraitPositions from "../../../public/story/mobile/positions.json";
import positions from "../../../public/story/positions.json";
import { PORTRAIT_ROAD, ROAD_END, ROAD_HEIGHT, ROAD_SOUSSE, ROAD_START, ROAD_WIDTH, roadAt } from "./road";
import { T, clamp, lerp, part, smooth } from "./timeline";

export interface Point {
  x: number;
  y: number;
}
interface Spot extends Point {
  /** Diameter. */
  d: number;
}
interface Box extends Point {
  w: number;
  h: number;
}

/** Where things are on the stage, in px. */
export interface Geometry {
  w: number;
  h: number;
  /** Road units to px, and where the top of the road picture is. */
  road: { k: number; top: number };
  pitchBall: Spot;
  floorBall: Spot;
  screen: Point[];
  /** The round edge of the glass of that screen, as a clip-path. */
  glass: string;
  deskBall: Spot;
}

type Spots = [x: number, y: number][];
/** From px of a picture to %. */
const percent = (w: number, h: number, points: Spots): Spots => points.map(([x, y]) => [(x / w) * 100, (y / h) * 100]);

/** A smooth line through all the points, as many short straight ones. */
function curve(points: Spots): Spots {
  const at = (i: number) => points[clamp(i, 0, points.length - 1)];
  return points.slice(1).flatMap((_, i) => {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    return Array.from({ length: 8 }, (_, s): Spots[number] => {
      const t = s / 8;
      const mix = (k: 0 | 1) =>
        0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
      return [mix(0), mix(1)];
    });
  });
}

/** Portrait screens have their own pictures. Everything is in % of the picture. */
export const LAYOUT = {
  landscape: {
    ball: positions.ball,
    /** The website on the computer: a flat page around the whole glass (tl, tr, br, bl), cut along the round edge of the glass. */
    screen: percent(1344, 756, [[861.4, 299.8], [928.8, 298], [917.8, 444.4], [850.8, 431.2]]),
    glass: percent(1344, 756, [
      ...curve([[927.5, 301.5], [922.8, 339.7], [919, 376.1], [916.9, 410.4], [916.3, 441.4]]),
      ...curve([[916.3, 441.4], [895.2, 439.3], [871.6, 432], [861.9, 426.9], [857.3, 417.5], [854.9, 398.3], [855.2, 378.1], [858.3, 349.8], [862.6, 324.5], [866.8, 307.3], [870.6, 303.5], [881.9, 300.8], [898.2, 299.8], [927.5, 301.5]]),
    ]),
    /** The ball painted on the floor of scene 3: centre and width. */
    floorBall: { x: 24.4, y: 85.6, width: 7.6 },
  },
  portrait: {
    ball: portraitPositions.ball,
    screen: percent(756, 1344, [[454.2, 788.6], [500.5, 788.4], [493.9, 893.5], [448.4, 884]]),
    glass: percent(756, 1344, [
      ...curve([[499.8, 790.2], [496.7, 828.3], [494.4, 863.9], [493.5, 891.7]]),
      ...curve([[493.5, 891.7], [482.8, 891], [466.1, 886], [455, 880.6], [452, 875.5], [450.5, 864], [450.3, 847.2], [452.2, 825], [455.5, 805], [457.8, 795.3], [460.8, 792], [469, 789.8], [480.5, 788.9], [499.8, 790.2]]),
    ]),
    floorBall: { x: 10.5, y: 77.7, width: 10.75 },
  },
};
/** The same test as in the CSS, so that both always agree. Browser only. */
export const isPortrait = () => matchMedia("(orientation: portrait)").matches;

export const polygon = (points: string[]) => `polygon(${points.join(", ")})`;

/** Position inside the stage, ignoring transforms. */
function boxIn(el: HTMLElement, stage: HTMLElement): Box {
  const box = { x: 0, y: 0, w: el.offsetWidth, h: el.offsetHeight };
  for (let node: HTMLElement | null = el; node && node !== stage; node = node.offsetParent as HTMLElement | null) {
    box.x += node.offsetLeft;
    box.y += node.offsetTop;
  }
  return box;
}

export function measure(stage: HTMLElement, landing: Element | null): Geometry | null {
  const find = (name: string) => stage.querySelector<HTMLElement>(`[data-measure="${name}"]`);
  const [pitch, website] = [find("pitch"), find("website")];
  if (!pitch || !website || !stage.offsetWidth) return null;
  const p = boxIn(pitch, stage);
  const s = boxIn(website, stage);
  const desk = landing?.closest("section")?.getBoundingClientRect();
  const ball = landing?.getBoundingClientRect();
  const portrait = isPortrait();
  const layout = portrait ? LAYOUT.portrait : LAYOUT.landscape;
  const ballWidth = (layout.ball.width / 100) * p.w;
  const h = stage.offsetHeight;
  const k = h / (portrait ? PORTRAIT_ROAD.height : ROAD_HEIGHT);
  return {
    w: stage.offsetWidth,
    h,
    road: { k, top: portrait ? PORTRAIT_ROAD.top * k : 0 },
    pitchBall: {
      x: p.x + (layout.ball.left / 100) * p.w + ballWidth / 2,
      y: p.y + (layout.ball.top / 100) * p.h + ballWidth / 2,
      d: ballWidth,
    },
    floorBall: {
      x: s.x + (layout.floorBall.x / 100) * s.w,
      y: s.y + (layout.floorBall.y / 100) * s.h,
      d: (layout.floorBall.width / 100) * s.w,
    },
    screen: layout.screen.map(([x, y]) => ({ x: s.x + (x / 100) * s.w, y: s.y + (y / 100) * s.h })),
    glass: polygon(layout.glass.map(([x, y]) => `${(s.x + (x / 100) * s.w).toFixed(2)}px ${(s.y + (y / 100) * s.h).toFixed(2)}px`)),
    deskBall:
      desk && ball
        ? { x: ball.x - desk.x + ball.width / 2, y: ball.y - desk.y + ball.height / 2, d: ball.width }
        : { x: stage.offsetWidth / 2, y: stage.offsetHeight / 2, d: 80 },
  };
}

/** How far the drawing of the plane reaches in front of and behind its middle, in road units. */
const PLANE = { nose: 130, tail: 560 };
const BALL_RADIUS = 46; // on the road, in road units

/** Road units to stage px, with the camera following the ball. */
export function roadCamera(u: number, g: Geometry) {
  const { k } = g.road;
  const x = roadX(u);
  const pan = clamp(x * k - g.w * 0.42, 0, ROAD_WIDTH * k - g.w);
  return { k, pan };
}

function roadX(u: number) {
  const first = lerp(ROAD_START, ROAD_SOUSSE, smooth(part(u, T.toSousse)));
  return lerp(first, ROAD_END, smooth(part(u, T.toCalais)));
}

function onRoad(u: number, g: Geometry): Spot & { turn: number } {
  const { k, pan } = roadCamera(u, g);
  const x = roadX(u);
  const { y, length } = roadAt(x);
  return {
    x: x * k - pan,
    y: g.road.top + (y - BALL_RADIUS - 8) * k,
    d: 2 * BALL_RADIUS * k,
    turn: length / (2 * Math.PI * BALL_RADIUS),
  };
}

/** The plane goes from one side of the screen to the other, climbing: below the caption, then above the town. */
export function planeAt(u: number, g: Geometry) {
  const t = part(u, T.plane);
  const { k } = g.road;
  const [low, high] = g.w < g.h ? [0.47, 0.3] : [0.46, 0.17];
  // Far enough outside for its trail to leave the screen too.
  const from = -PLANE.nose * k;
  const to = g.w + PLANE.tail * k;
  const rise = (low - high) * g.h;
  return {
    x: lerp(from, to, t),
    y: low * g.h - rise * t + Math.sin(t * 3 * Math.PI) * 6 * k,
    tilt: (-Math.atan2(rise, to - from) * 180) / Math.PI,
    scale: k,
  };
}

export interface Ball extends Spot {
  /** Full turns. */
  turn: number;
  opacity: number;
}

/** The one ball that travels through the whole story. */
export function ballAt(u: number, g: Geometry): Ball {
  const centre = { x: g.w / 2, y: g.h / 2, d: Math.hypot(g.w, g.h) * 1.3 };

  if (u < T.shrink[0]) {
    // The kick: grow at a constant rate, on a slightly curved path.
    const t = part(u, T.kick);
    const move = smooth(t);
    const { pitchBall: from } = g;
    return {
      x: lerp(from.x, centre.x, move),
      y: lerp(from.y, centre.y, move) - Math.sin(Math.PI * t) * g.h * 0.12,
      d: from.d * (centre.d / from.d) ** (t * t * 0.4 + t * 0.6),
      turn: 1.4 * t + 0.1 * part(u, [T.kick[1], T.shrink[0]]),
      opacity: part(u, T.toPitch),
    };
  }
  if (u < T.bounceIn[0]) {
    const t = smooth(part(u, T.shrink));
    const { floorBall: to } = g;
    return {
      x: lerp(centre.x, to.x, t),
      y: lerp(centre.y, to.y, t),
      d: centre.d * (to.d / centre.d) ** t,
      turn: 1.5 + 1.5 * t,
      opacity: 1 - part(u, [T.shrink[1], T.shrink[1] + 0.08]),
    };
  }
  if (u < T.fall[0]) {
    const spot = onRoad(u, g);
    const t = part(u, T.bounceIn);
    // One drop, one small bounce.
    const height = t < 0.6 ? 1 - (t / 0.6) ** 2 : 0.16 * Math.sin((Math.PI * (t - 0.6)) / 0.4);
    return { ...spot, y: spot.y - height * g.h * 0.7, opacity: part(u, [T.bounceIn[0], T.bounceIn[0] + 0.1]) };
  }
  const from = onRoad(T.fall[0], g);
  const { deskBall: to } = g;
  const t = part(u, T.fall);
  const fall = Math.min(1, t / 0.8);
  const bounce = t > 0.8 ? Math.sin((Math.PI * (t - 0.8)) / 0.2) * g.h * 0.045 : 0;
  // Up first, then down faster and faster: a parabola through both points.
  const rise = Math.max(from.y - g.h * 0.12, 0) + g.h * 0.1;
  return {
    x: lerp(from.x, to.x, fall),
    y: lerp(from.y, to.y, fall) - 4 * rise * 0.55 * fall * (1 - fall) - bounce,
    d: lerp(from.d, to.d, smooth(fall)),
    turn: from.turn + (Math.ceil(from.turn) + 1 - from.turn) * t,
    opacity: t < 1 ? 1 : 0,
  };
}

/** The zoom into the computer: moves and scales the scene, and says where the corners of the website are in it. */
export function zoomAt(u: number, g: Geometry) {
  const t = smooth(part(u, T.zoom));
  const [tl, tr, br, bl] = g.screen;
  const cx = (tl.x + tr.x + br.x + bl.x) / 4;
  const cy = (tl.y + tr.y + br.y + bl.y) / 4;
  const width = Math.min(tr.x - tl.x, br.x - bl.x);
  const height = Math.min(bl.y - tl.y, br.y - tr.y);
  const scale = (1.3 * Math.max(g.w / width, g.h / height)) ** t;
  const x = lerp(cx, g.w / 2, t) - cx * scale;
  const y = lerp(cy, g.h / 2, t) - cy * scale;
  const flat = smooth(part(t, [0.6, 1]));
  const view = [
    { x: 0, y: 0 },
    { x: g.w, y: 0 },
    { x: g.w, y: g.h },
    { x: 0, y: g.h },
  ];
  const corners = g.screen.map((p, i) => ({
    x: lerp(p.x, (view[i].x - x) / scale, flat),
    y: lerp(p.y, (view[i].y - y) / scale, flat),
  }));
  return { x, y, scale, corners };
}

/** CSS transform that puts a w x h box (origin at its top left) onto four corners: tl, tr, br, bl. */
export function perspective(w: number, h: number, [a, b, c, d]: Point[]): string {
  const dx1 = b.x - c.x;
  const dx2 = d.x - c.x;
  const dy1 = b.y - c.y;
  const dy2 = d.y - c.y;
  const sx = a.x - b.x + c.x - d.x;
  const sy = a.y - b.y + c.y - d.y;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / det;
  const k = (dx1 * sy - sx * dy1) / det;
  const m = [
    (b.x - a.x + g * b.x) / w, (b.y - a.y + g * b.y) / w, 0, g / w,
    (d.x - a.x + k * d.x) / h, (d.y - a.y + k * d.y) / h, 0, k / h,
    0, 0, 1, 0,
    a.x, a.y, 0, 1,
  ];
  return `matrix3d(${m.map((v) => +v.toFixed(8)).join(",")})`;
}
