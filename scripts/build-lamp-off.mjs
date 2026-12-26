/**
 * Paints the room with the lamp switched off, from the pictures made by
 * build-scene.mjs. `npm run scene` runs both.
 * - base-off.webp      base.webp by night: dimmer, bluer, most of all where the lamp was shining
 * - backdrop-off.webp  the same for backdrop.webp
 * - off-*.webp         the same for each object
 * - hole-*-off.webp    the same for the wall behind the objects that leave the desk
 * - hand*-off.webp    the same for the waving hand
 */
import { readFile } from "node:fs/promises";
import sharp from "sharp";

const ASSETS = "src/components/desk/assets";
/** Same values as in build-scene.mjs. */
const PAD = 0.3;
const LEAVES = ["xray", "laptop", "blocks", "frame"];
const HAND = { wide: [856, 262], tall: [482, 512] };

/** All in px of base.webp. */
const scenes = [
  {
    name: "wide",
    dir: "public/desk",
    // Where the light falls: [center x, center y, radius x, radius y].
    light: [330, 480, 560, 400],
    // The lit inside of the lampshade: center, radii, angle in degrees.
    shade: { x: 350.5, y: 379, rx: 50, ry: 22, angle: -27 },
    bulb: { x: 342.5, y: 366, r: 17 },
    // The switch on the foot of the lamp: it goes down when the lamp is off.
    knob: { x: 303, y: 527, w: 12, h: 11 },
  },
  {
    name: "tall",
    dir: "public/desk_mobile",
    light: [215, 760, 480, 470],
    shade: { x: 209.5, y: 610, rx: 51, ry: 24, angle: -29 },
    bulb: { x: 203, y: 599, r: 18 },
    knob: { x: 165, y: 814, w: 13, h: 12 },
  },
];

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** What is left of a color once the lamp is off. `lit`: how much of the lamp it was getting, 0 to 1. */
function night(rgb, lit) {
  const grey = 0.3 * rgb[0] + 0.59 * rgb[1] + 0.11 * rgb[2];
  const gain = mix(0.72, 0.46, lit);
  // Orange metal and wood keep some of their color. Walls are blue: what looks brown there is only light.
  const own = smooth(0.42, 0.75, 1 - Math.min(...rgb) / Math.max(1, ...rgb));
  const fade = mix(0.3, mix(0.8, 0.42, own), lit);
  const tint = mix(1, own, lit);
  return [mix(0.65, 0.72, tint), 0.79, mix(1.1, 1.06, tint)].map((t, c) => mix(rgb[c], grey, fade) * t * gain);
}

async function pixels(file) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}

/** Relights a picture with transparency, whose top left corner is at (left, top) in the room. */
async function saveSprite(from, left, top, lit, file) {
  const { data, info } = await sharp(from).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < info.width * info.height; i++) {
    const color = night([...data.subarray(i * 4, i * 4 + 3)], lit(left + (i % info.width), top + Math.floor(i / info.width)));
    for (let c = 0; c < 3; c++) data[i * 4 + c] = Math.round(clamp(color[c], 0, 255));
  }
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).webp({ quality: 85, alphaQuality: 95 }).toFile(file);
}

async function save(data, width, height, file, quality) {
  await sharp(data, { raw: { width, height, channels: 3 } }).webp({ quality, smartSubsample: true }).toFile(file);
}

for (const { name, dir: source, light, shade, bulb, knob } of scenes) {
  const dir = `${ASSETS}/${name}`;
  const { data, w, h } = await pixels(`${dir}/base.webp`);
  const lit = (x, y) => 1 - smooth(0.1, 1, Math.hypot((x - light[0]) / light[2], (y - light[1]) / light[3]));

  const cos = Math.cos((shade.angle * Math.PI) / 180);
  const sin = Math.sin((shade.angle * Math.PI) / 180);
  const out = Buffer.alloc(data.length);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3;
      const rgb = [data[i], data[i + 1], data[i + 2]];
      let color = night(rgb, lit(x, y));

      // The bulb and the inside of the shade are pure light: paint them again, keeping the ink lines.
      const dx = x - shade.x;
      const dy = y - shade.y;
      const u = (dx * cos + dy * sin) / shade.rx;
      const v = (-dx * sin + dy * cos) / shade.ry;
      const inside = 1 - smooth(0.93, 1.03, Math.hypot(u, v));
      if (inside > 0) {
        const ink = smooth(70, 190, rgb[1]);
        const fromBulb = Math.hypot(x - bulb.x, y - bulb.y);
        const glass = (1 - smooth(bulb.r - 1, bulb.r + 0.5, fromBulb)) * smooth(-0.02, 0.05, v + 1 - 0.12);
        const shine = 1 - smooth(1, 6, Math.hypot(x - bulb.x + bulb.r * 0.3, y - bulb.y + bulb.r * 0.05));
        const depth = mix(0.62, 1.1, smooth(-1, 1, v));
        const lining = [58, 60, 78].map((c) => c * depth);
        const bulbColor = [92, 104, 132].map((c) => c * mix(1.08, 0.82, fromBulb / bulb.r) + 70 * shine);
        const rim = 1 - smooth(0, 1.6, Math.abs(fromBulb - bulb.r));
        const paint = lining.map((c, k) => mix(c, bulbColor[k], glass) * (1 - 0.5 * rim * smooth(-0.9, -0.7, v)) * mix(0.35, 1, ink));
        color = color.map((c, k) => mix(c, paint[k], inside));
      }
      for (let c = 0; c < 3; c++) out[i + c] = Math.round(clamp(color[c], 0, 255));
    }

  // Push the switch down: move its top half, over its own bottom half.
  const down = 3;
  const before = Buffer.from(out);
  for (let y = 0; y < knob.h - down; y++)
    for (let x = 0; x < knob.w; x++) {
      const from = ((knob.y + y) * w + knob.x + x) * 3;
      before.copy(out, from + down * w * 3, from, from + 3);
      // The foot of the lamp shows where the switch was.
      if (y < down) {
        const beside = ((knob.y + y) * w + knob.x - 2) * 3;
        before.copy(out, from, beside, beside + 3);
      }
    }
  await save(out, w, h, `${dir}/base-off.webp`, 88);

  // The backdrop is the same picture, much smaller, with 60% more on each side.
  const back = await pixels(`${dir}/backdrop.webp`);
  const backOut = Buffer.alloc(back.data.length);
  for (let i = 0; i < back.w * back.h; i++) {
    const x = clamp(((i % back.w) / back.w) * 2.2 - 0.6) * w;
    const y = clamp((Math.floor(i / back.w) / back.h) * 2.2 - 0.6) * h;
    const color = night([...back.data.subarray(i * 3, i * 3 + 3)], lit(x, y));
    for (let c = 0; c < 3; c++) backOut[i * 3 + c] = Math.round(clamp(color[c], 0, 255));
  }
  await save(backOut, back.w, back.h, `${dir}/backdrop-off.webp`, 92);

  const { layers } = JSON.parse(await readFile(`${source}/positions.json`, "utf8"));
  for (const [id, pos] of Object.entries(layers)) {
    const file = `${source}/layers/${id}.webp`;
    const { width, height } = await sharp(file).metadata();
    const left = Math.round((pos.left * w) / 100);
    const top = Math.round((pos.top * h) / 100);
    await saveSprite(file, left, top, lit, `${dir}/off-${id}.webp`);
    if (id === "frame" && name === "wide")
      for (const part of ["whole", "head"]) await saveSprite(`${dir}/frame-${part}.webp`, left, top, lit, `${dir}/frame-${part}-off.webp`);
    if (LEAVES.includes(id))
      await saveSprite(`${dir}/hole-${id}.webp`, left - Math.round(width * PAD), top - Math.round(height * PAD), lit, `${dir}/hole-${id}-off.webp`);
  }
  for (const part of ["hand-behind", "hand", "hand-sleeve"]) await saveSprite(`${dir}/${part}.webp`, ...HAND[name], lit, `${dir}/${part}-off.webp`);
  console.log(`${name}, lamp off: done`);
}
