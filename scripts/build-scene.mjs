/**
 * Prepares the desk artwork. Run `npm run scene` after changing anything in
 * public/desk or public/desk_mobile. The source files are never modified.
 *
 * desk-background + layers is not quite desk-full: the painted shadows are only
 * in desk-full, and so are a few retouches. For each scene this writes:
 * - base.webp      the background, matching desk-full everywhere except around
 *                  the objects that lift, which stay clean underneath
 * - shadow-*.webp  the painted shadow of each object that lifts, on its own
 * - glow-*.webp    the light of each object that glows
 * - hole-*.webp    the wall behind an object that arrives after the ball, or leaves when its project opens
 * - frame-whole.webp, frame-head.webp  the frame without the bite of the head in front of it, and
 *                  that part of the head (landscape only: elsewhere the frame is whole)
 * - hand-behind.webp, hand.webp, hand-sleeve.webp  the raised hand of Adem, cut out so that it can wave:
 *                  the wall behind it, the hand itself, and the cuff that covers its wrist
 * - backdrop.webp  the background with its edges stretched outwards and blurred,
 *                  to fill screens of any shape
 */
import { mkdir, readFile } from "node:fs/promises";
import sharp from "sharp";

const OUT = "src/components/desk/assets";
const LIFTS = ["bird", "wizard-hat", "football", "phone", "envelope", "dumbbell"];
/** Sprites reach this far past their object on each side (share of its size). Same value as SPRITE_PAD in scene.ts. */
const PAD = 0.3;
/** Objects that glow, but are not always there: the base picture has them painted in. */
const LEAVES = ["xray", "laptop", "blocks", "frame"];
/** How far around these to repaint the wall or the desk, to take their shadow away too: [fully, not at all], in px. */
const HOLE = { laptop: [44, 64], blocks: [22, 30], xray: [16, 26] };
/** The whole frame is a little wider than its layer, in px. Same value as FRAME_WIDTH in Arrival.tsx. */
const FRAME_EXTRA = 12;
const SHADOW = [38, 14, 6];
const WARM = [255, 205, 130];
const COOL = [170, 210, 255];

const scenes = [
  {
    name: "wide",
    dir: "public/desk",
    // Glows must not spill over the head: [center x, center y, radius x, radius y] in px.
    head: [1027, 208, 50, 60],
    // Corners of the laptop screen, in % of the laptop layer.
    screen: [[15.4, 6.4], [84, 6.4], [84, 58.7], [15.4, 58.7]],
    // A dark spot on the clean desk, in px: center x, center y, radius. The wood next to it covers it.
    smudge: [818, 545, 26],
    // Corners of the frame, in px of its layer, as if the head was not there: tl, tr, br, bl.
    frame: [[9, 3], [89, 2.4], [100, 97.6], [19, 97.5]],
    // The raised hand, in px: its picture (same box as in Adem.tsx), and what is right of it and not part of it.
    hand: { x: 856, y: 262, w: 80, h: 96, end: 922 },
  },
  {
    name: "tall",
    dir: "public/desk_mobile",
    // Behind the X-ray, the clean background has another shelf from here down: repeat the wall above it.
    wallEnds: 402,
    head: [637, 486, 46, 60],
    screen: [[4.2, 16.9], [58.7, 5.3], [65.3, 49.9], [11.7, 67]],
    hand: { x: 482, y: 512, w: 80, h: 96, end: 553 },
  },
];

const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

async function pixels(file, channels) {
  let image = sharp(file);
  image = channels === 4 ? image.ensureAlpha() : image.removeAlpha();
  const { data, info } = await image.raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height };
}

/** Three box blurs, close to a Gaussian. */
function blur(src, w, h, sigma) {
  const r = Math.max(1, Math.round(sigma));
  let a = Float32Array.from(src);
  const pass = (input, n, lines, step, lineStep) => {
    const out = new Float32Array(input.length);
    for (let l = 0; l < lines; l++) {
      const o = l * lineStep;
      const at = (i) => input[o + clamp(i, 0, n - 1) * step];
      let sum = 0;
      for (let i = -r; i <= r; i++) sum += at(i);
      for (let i = 0; i < n; i++) {
        out[o + i * step] = sum / (2 * r + 1);
        sum += at(i + r + 1) - at(i - r);
      }
    }
    return out;
  };
  for (let k = 0; k < 3; k++) a = pass(pass(a, w, h, 1, w), h, w, w, 1);
  return a;
}

async function writeSprite(file, alpha, colorAt, w, h) {
  const out = Buffer.alloc(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    out.set(colorAt(i), i * 4);
    out[i * 4 + 3] = Math.round(clamp(alpha[i]) * 255);
  }
  await sharp(out, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 85, alphaQuality: 95 }).toFile(file);
}

function inPolygon(x, y, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i];
    const [xj, yj] = points[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

for (const scene of scenes) {
  const out = `${OUT}/${scene.name}`;
  await mkdir(out, { recursive: true });
  const { layers } = JSON.parse(await readFile(`${scene.dir}/positions.json`, "utf8"));
  const bg = await pixels(`${scene.dir}/desk-background.webp`, 3);
  const full = await pixels(`${scene.dir}/desk-full.webp`, 3);
  const { w: W, h: H } = bg;

  const objects = [];
  for (const [id, pos] of Object.entries(layers)) {
    const layer = await pixels(`${scene.dir}/layers/${id}.webp`, 4);
    objects.push({ id, ...layer, x: Math.round((pos.left * W) / 100), y: Math.round((pos.top * H) / 100) });
  }

  // Which object is nearest to each pixel, and how far (flood fill from the objects).
  const owner = new Int16Array(W * H).fill(-1);
  const dist = new Uint16Array(W * H).fill(9999);
  let front = [];
  objects.forEach((o, n) => {
    for (let y = 0; y < o.h; y++)
      for (let x = 0; x < o.w; x++) {
        if (o.data[(y * o.w + x) * 4 + 3] < 128) continue;
        const i = (y + o.y) * W + x + o.x;
        owner[i] = n;
        dist[i] = 0;
        front.push(i);
      }
  });
  for (let d = 1; d < 80; d++) {
    const next = [];
    for (const i of front) {
      const x = i % W;
      for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) {
        if (j < 0 || j >= W * H || dist[j] <= d) continue;
        dist[j] = d;
        owner[j] = owner[i];
        next.push(j);
      }
    }
    front = next;
  }

  // 1 where the clean background shows (under and around lifting objects), 0 where desk-full does.
  const clean = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    const o = objects[owner[i]];
    if (!o || !LIFTS.includes(o.id)) continue;
    const reach = PAD * Math.min(o.w, o.h);
    const low = smooth(0.15, 0.45, (Math.floor(i / W) - o.y) / o.h);
    const zone = (1 - smooth(0.7 * reach, reach, dist[i])) * low;
    clean[i] = Math.max(zone, 1 - smooth(3, 6, dist[i]));
  }
  const base = Buffer.alloc(W * H * 3);
  for (let i = 0; i < W * H * 3; i++) {
    const c = clean[Math.floor(i / 3)];
    base[i] = Math.round(full.data[i] * (1 - c) + bg.data[i] * c);
  }
  const rawBase = { raw: { width: W, height: H, channels: 3 } };
  await sharp(base, rawBase).webp({ quality: 92, smartSubsample: true }).toFile(`${out}/base.webp`);

  for (const o of objects) {
    const px = Math.round(o.w * PAD);
    const py = Math.round(o.h * PAD);
    const w = o.w + 2 * px;
    const h = o.h + 2 * py;
    const solid = new Float32Array(w * h);
    for (let y = 0; y < o.h; y++)
      for (let x = 0; x < o.w; x++) solid[(y + py) * w + x + px] = o.data[(y * o.w + x) * 4 + 3] / 255;

    if (LIFTS.includes(o.id)) {
      // Read the shadow where it is visible...
      const alpha = new Float32Array(w * h);
      const known = new Uint8Array(w * h).fill(1);
      for (let y = 0; y < h; y++)
        for (let x = 0; x < w; x++) {
          const X = x + o.x - px;
          const Y = y + o.y - py;
          if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
          const i = Y * W + X;
          if (objects[owner[i]] !== o) continue;
          if (dist[i] <= 2) {
            known[y * w + x] = 0;
            continue;
          }
          let a = 0;
          for (let c = 0; c < 3; c++) {
            const b = bg.data[i * 3 + c];
            a += (b - full.data[i * 3 + c]) / Math.max(20, b - SHADOW[c]) / 3;
          }
          alpha[y * w + x] = clamp(a - 0.015) * clean[i];
        }
      // (smoothed to hide compression noise, without mixing in the hidden part)
      const soft = blur(alpha, w, h, 1);
      const weight = blur(known, w, h, 1);
      for (let i = 0; i < w * h; i++) if (known[i]) alpha[i] = soft[i] / Math.max(weight[i], 0.01);
      // ...then fill in the part hidden by the object, so lifting it reveals no hole.
      for (let k = 0; k < 600; k++)
        for (let y = 1; y < h - 1; y++)
          for (let x = 1; x < w - 1; x++) {
            const i = y * w + x;
            if (!known[i]) alpha[i] = (alpha[i - 1] + alpha[i + 1] + alpha[i - w] + alpha[i + w]) / 4;
          }
      const body = blur(solid, w, h, Math.max(2, 0.04 * o.h));
      for (let i = 0; i < w * h; i++) {
        const low = smooth(0.35, 0.8, (Math.floor(i / w) - py) / o.h);
        const hidden = 0.6 * low * smooth(0.5, 1, body[i]);
        if (!known[i]) alpha[i] = Math.max(alpha[i], hidden);
      }
      await writeSprite(`${out}/shadow-${o.id}.webp`, alpha, () => SHADOW, w, h);
      continue;
    }

    if (LEAVES.includes(o.id)) {
      const place = (i) => [clamp((i % w) + o.x - px, 0, W - 1), clamp(Math.floor(i / w) + o.y - py, 0, H - 1)];
      const alpha = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) {
        const [x, y] = place(i);
        if (objects[owner[y * W + x]] === o) alpha[i] = 1 - smooth(...(HOLE[o.id] ?? [6, 10]), dist[y * W + x]);
      }
      const wall = (i) => {
        let [x, y] = place(i);
        const [sx, sy, reach] = scene.smudge ?? [0, 0, 0];
        if (Math.hypot(x - sx, (y - sy) * 1.6) < reach) x += 2 * reach;
        const at = ((o.id === "xray" ? Math.min(y, scene.wallEnds ?? H) : y) * W + x) * 3;
        return [bg.data[at], bg.data[at + 1], bg.data[at + 2]];
      };
      await writeSprite(`${out}/hole-${o.id}.webp`, alpha, wall, w, h);
    }

    const isLaptop = o.id === "laptop";
    if (isLaptop) {
      const corners = scene.screen.map(([x, y]) => [(x / 100) * o.w + px, (y / 100) * o.h + py]);
      for (let i = 0; i < w * h; i++) solid[i] = inPolygon((i % w) + 0.5, Math.floor(i / w) + 0.5, corners) ? 1 : 0;
    }
    const sigma = 0.075 * Math.min(o.w, o.h);
    const near = blur(solid, w, h, sigma / 2);
    const far = blur(solid, w, h, sigma * 1.3);
    const edge = blur(solid, w, h, 1);
    const [hx, hy, rx, ry] = scene.head;
    const alpha = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const x = i % w;
      const y = Math.floor(i / w);
      const halo = isLaptop ? 0.55 * far[i] : clamp(0.6 * near[i] + 0.95 * far[i]);
      const inside = isLaptop ? 0.8 - 0.25 * ((y - py) / o.h) : 0.2;
      // Fade out before the border of the sprite, and around the head.
      const border = smooth(0, 0.25, Math.min(x / px, (w - 1 - x) / px, y / py, (h - 1 - y) / py));
      const head = smooth(0.96, 1.12, Math.hypot((x + o.x - px - hx) / rx, (y + o.y - py - hy) / ry));
      alpha[i] = (halo * (1 - edge[i]) + inside * edge[i]) * border * head;
    }
    const color = isLaptop || o.id === "xray" ? COOL : WARM;
    await writeSprite(`${out}/glow-${o.id}.webp`, alpha, () => color, w, h);
  }

  if (scene.frame) {
    const o = objects.find(({ id }) => id === "frame");
    const [tl, tr, br, bl] = scene.frame;
    const w = o.w + FRAME_EXTRA;
    const at = (u, v) => [0, 1].map((k) => (tl[k] * (1 - u) + tr[k] * u) * (1 - v) + (bl[k] * (1 - u) + br[k] * u) * v);
    const layer = (x, y) => (x < 0 || y < 0 || x >= o.w || y >= o.h ? 0 : o.data[(y * o.w + x) * 4 + 3] / 255);
    const whole = new Float32Array(w * o.h);
    const head = new Float32Array(w * o.h);
    const colors = new Uint8Array(w * o.h * 3);
    for (let i = 0; i < w * o.h; i++) {
      const x = i % w;
      const y = Math.floor(i / w);
      const v = (y - tl[1]) / (bl[1] - tl[1]);
      const [left] = at(0, v);
      const [right] = at(1, v);
      const u = (x - left) / (right - left);
      const bite = u > 0.4 && v > 0.42;
      let from = [x, y];
      whole[i] = layer(x, y);
      if (bite) {
        // Right of the frame, the hair starts lower.
        head[i] = u > 0.95 && v < 0.5 ? 0 : 1 - layer(x, y);
        if (layer(x, y) < 0.99 && u <= 1 && v <= 1) {
          // The missing side, bottom and glass look like the parts that show.
          if (v > 0.89) from = at(clamp(1 - u, 0.2, 0.42), v);
          else if (u > 0.83) from = at(u, clamp(0.88 - v, 0.2, 0.4));
          else from = at(0.32, v);
          whole[i] = 1;
        }
      }
      const [fx, fy] = from.map(Math.round);
      const f = (clamp(fy, 0, o.h - 1) * o.w + clamp(fx, 0, o.w - 1)) * 4;
      colors.set(o.data.subarray(f, f + 3), i * 3);
    }
    await writeSprite(`${out}/frame-whole.webp`, whole, (i) => colors.subarray(i * 3, i * 3 + 3), w, o.h);
    const face = (i) => {
      const f = ((Math.floor(i / w) + o.y) * W + (i % w) + o.x) * 3;
      return full.data.subarray(f, f + 3);
    };
    await writeSprite(`${out}/frame-head.webp`, head, face, w, o.h);
  }

  {
    const { x: left, y: top, w, h, end } = scene.hand;
    const at = (x, y) => {
      const i = ((clamp(Math.round(y), 0, h - 1) + top) * W + clamp(Math.round(x), 0, w - 1) + left) * 3;
      return base.subarray(i, i + 3);
    };
    const isCloth = (x, y) => y > 63 && at(x, y)[0] > 165 && at(x, y)[0] - at(x, y)[2] <= 68;
    const around = [-1, 0, 1];
    const skin = [];
    const cloth = [];
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const [r, , b] = at(x, y);
        // Not a lone pale pixel on the edge of the hand.
        if (isCloth(x, y) && around.every((dy) => around.filter((dx) => isCloth(x + dx, y + dy)).length > 1 || dy < 0)) cloth.push([x, y]);
        else if (x + left < end && r > 140 && r - b > (y > 63 ? 68 : 40)) skin.push([x, y]);
      }
    /** Distance to the nearest of these pixels. */
    const from = (points) => Float32Array.from({ length: w * h }, (_, i) => Math.min(...points.map(([x, y]) => Math.hypot(x - (i % w), y - Math.floor(i / w)))));
    const toSkin = from(skin);
    const toCloth = from(cloth);
    // The ink lines around them are about 2 px wide.
    const sleeve = toCloth.map((d, i) => (1 - smooth(1.6, 2.8, d)) * smooth(0.5, 1.5, toSkin[i]));
    // The wrist goes on under the cuff, or turning it would open a gap.
    const hand = toSkin.map((d, i) => (toCloth[i] < 1 ? 1 - smooth(6, 7, d) : 1 - smooth(1.9, 2.9, d)));
    const handColor = (i) => {
      const [x, y] = [i % w, Math.floor(i / w)];
      return toCloth[i] < 1 && toSkin[i] > 0.5 ? at(x - 4, y - 8) : at(x, y);
    };
    // The wall and the curtain are vertical stripes: each column goes on from above to below the hand.
    const gone = toSkin.map((d, i) => ((i % w) + left < end && sleeve[i] < 0.5 ? 1 - smooth(4, 6, d) : 0));
    const behind = (i) => {
      const x = i % w;
      const y = Math.floor(i / w);
      const free = (k) => toSkin[k * w + x] > 5;
      let up = y;
      let down = y;
      while (up > 0 && !free(up)) up--;
      while (down < h - 1 && !free(down)) down++;
      const bare = free(down) && toCloth[down * w + x] > 6;
      const t = bare && down > up ? (y - up) / (down - up) : 0;
      return [0, 1, 2].map((c) => Math.round(at(x, up)[c] * (1 - t) + at(x, down)[c] * t));
    };
    await writeSprite(`${out}/hand-behind.webp`, gone, behind, w, h);
    await writeSprite(`${out}/hand.webp`, hand, handColor, w, h);
    await writeSprite(`${out}/hand-sleeve.webp`, sleeve, (i) => at(i % w, Math.floor(i / w)), w, h);
  }

  // Stretch the outermost pixels outwards, then blur: 60% more on each side.
  // Small on purpose, it is only ever seen blurred.
  const s = 4;
  const small = { width: Math.round(W / s), height: Math.round(H / s) };
  const extend = { x: Math.round(small.width * 0.6), y: Math.round(small.height * 0.6) };
  const shrunk = await sharp(`${scene.dir}/desk-background.webp`).removeAlpha().blur(4).resize({ ...small, kernel: "cubic" }).png().toBuffer();
  const stretched = await sharp(shrunk)
    .extend({ left: extend.x, right: extend.x, top: extend.y, bottom: extend.y, extendWith: "copy" })
    .png()
    .toBuffer();
  await sharp(stretched).blur(3).webp({ quality: 95, smartSubsample: true }).toFile(`${out}/backdrop.webp`);
  console.log(`${scene.name}: done`);
}
