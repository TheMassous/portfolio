/** The road, in its own units. It always goes to the right, so a position is just an x. */
export const ROAD_WIDTH = 3600;
export const ROAD_HEIGHT = 900;
/** Portrait screens see more sky and more ground, so that they are not too narrow: units in view, and units above the picture. */
export const PORTRAIT_ROAD = { height: 1400, top: 312 };
export const ROAD_START = 480;
export const ROAD_SOUSSE = 1330;
export const ROAD_END = 3080;

const START = [-50, 690] as const;
const CURVES = [
  [150, 670, 300, 630, 480, 640],
  [700, 652, 850, 740, 1050, 705],
  [1200, 680, 1300, 625, 1500, 630],
  [1700, 636, 1800, 625, 2050, 625],
  [2300, 625, 2400, 628, 2550, 618],
  [2750, 603, 2850, 660, 3080, 630],
  [3300, 602, 3450, 620, 3660, 610],
] as const;

export const ROAD_PATH = `M${START.join(" ")}${CURVES.map((c) => `C${c.join(" ")}`).join("")}`;

const samples: { x: number; y: number; length: number }[] = [{ x: START[0], y: START[1], length: 0 }];
for (const [i, [x1, y1, x2, y2, x3, y3]] of CURVES.entries()) {
  const [x0, y0] = i === 0 ? START : CURVES[i - 1].slice(4);
  for (let s = 1; s <= 30; s++) {
    const t = s / 30;
    const q = 1 - t;
    const mix = (a: number, b: number, c: number, d: number) =>
      q ** 3 * a + 3 * q * q * t * b + 3 * q * t * t * c + t ** 3 * d;
    const last = samples[samples.length - 1];
    const x = mix(x0, x1, x2, x3);
    const y = mix(y0, y1, y2, y3);
    samples.push({ x, y, length: last.length + Math.hypot(x - last.x, y - last.y) });
  }
}

/** Height of the road, and distance travelled, at a given x. */
export function roadAt(x: number) {
  const i = Math.max(1, samples.findIndex((s) => s.x >= x));
  const a = samples[i - 1];
  const b = samples[i];
  const t = (x - a.x) / (b.x - a.x);
  return { y: a.y + (b.y - a.y) * t, length: a.length + (b.length - a.length) * t };
}
