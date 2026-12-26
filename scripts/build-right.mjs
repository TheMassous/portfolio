/**
 * Makes the pictures of the right side of the room, from artwork/room-right: `npm run room-right`.
 * - room.webp          room.png in the colors of the desk, so that both sides are one room: same blue at the
 *                      edge where they meet, no glow from the left, darker wood, the certificates of Adem in the frames
 * - curtain-*.webp     each curtain, cut out so that it can close
 * - *-lit.webp         the same with the ceiling light on: outside, it is still night
 * - backdrop*.webp     the edges stretched outwards and blurred, to fill screens of any shape
 * - certificate-*.webp the certificates, to read them
 * - cv.webp            the first page of the public CV (needs pdftoppm)
 */
import { execFile } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import sharp from "sharp";

const IN = "artwork/room-right";
const OUT = "src/components/desk/right/assets";
/** The desk: its right edge is where this picture begins. */
const DESK = "src/components/desk/assets/wide/base.webp";
const CV = "public/CV-MassousAdem-alternance.pdf";
/** Drawn larger than room.png, so that the certificates stay sharp. */
const SCALE = 1.35;

/** The frames painted in room.png, with their shadows: [left, top, right, bottom]. */
const GONE = [
  [410, 72, 616, 312],
  [298, 312, 672, 522],
];
/** The frames that replace them: outside of the wood. Same boxes as in RightRoom.tsx. */
const FRAMES = [
  { file: "image copy.png", name: "datacamp", trim: [4, 5, 4, 1], box: [400, 84, 636, 230] },
  { file: "image.png", name: "nvidia", trim: [0, 0, 2, 0], box: [306, 334, 492, 478] },
  { file: "adem.png", name: "coding-moon", trim: [0, 0, 0, 0], box: [522, 300, 648, 472] },
];
const WOOD = 9;
const MAT = 5;

const CURTAINS = {
  left: [[682, 9], [690, 6], [702, 4], [714, 7], [723, 12], [733, 7], [748, 6], [755, 13], [767, 6], [782, 6], [790, 11], [791, 60], [793, 300], [796, 500], [798.5, 643], [770, 646], [735, 648], [717, 643], [705, 642], [690, 646], [675, 642], [678, 300]],
  right: [[1149, 19], [1160, 14.5], [1172, 15], [1182, 20], [1200, 15], [1216, 15], [1226, 20.5], [1245, 15], [1262, 18], [1263, 100], [1270, 300], [1278, 480], [1284, 632], [1241, 633], [1238, 650], [1215, 651], [1185, 645], [1165, 646.5], [1146, 644], [1149, 350]],
};
/** The panes of the window: the night outside does not change with the light. */
const PANES = [[[804, 84], [1139, 86], [1140, 279], [805, 279]], [[808, 303], [1145, 304], [1146, 601], [808, 601]]];

const { data: room, info } = await sharp(`${IN}/room.png`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const [W, H] = [info.width, info.height];

/** Repaints the wall: every point becomes the average of its neighbors, starting from the edges. */
function repaint() {
  const hidden = new Uint8Array(W * H);
  for (const [x0, y0, x1, y1] of GONE) for (let y = y0; y < y1; y++) hidden.fill(1, y * W + x0, y * W + x1);
  const box = [298, 72, 672, 522];
  const wall = Float32Array.from(room);
  // Down the rows and back up, with a push: it settles in a few hundred rounds.
  for (let round = 0; round < 1400; round++) {
    for (let y = box[1]; y < box[3]; y++) {
      for (let x = box[0]; x < box[2]; x++) {
        const i = y * W + x;
        if (!hidden[i]) continue;
        for (let c = 0; c < 3; c++) {
          const k = i * 3 + c;
          const around = (wall[k - 3] + wall[k + 3] + wall[k - W * 3] + wall[k + W * 3]) / 4;
          wall[k] += 1.93 * (around - wall[k]);
        }
      }
    }
  }
  // The grain of the picture.
  let seed = 7;
  const grain = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5) * 2.4;
  const out = Buffer.alloc(room.length);
  for (let i = 0; i < W * H; i++) {
    const g = hidden[i] ? grain() : 0;
    for (let c = 0; c < 3; c++) out[i * 3 + c] = Math.max(0, Math.min(255, Math.round(wall[i * 3 + c] + g)));
  }
  return out;
}

/** Averages over about `radius` px, only counting the points of the mask. Reaches everywhere, even far from the mask. */
function soften(pixels, mask, radius) {
  const size = W * H;
  let sums = new Float64Array(size * 4);
  for (let i = 0; i < size; i++) {
    if (!mask[i]) continue;
    for (let c = 0; c < 3; c++) sums[i * 4 + c] = pixels[i * 3 + c];
    sums[i * 4 + 3] = 1;
  }
  const pass = (from, count, length, step, stride) => {
    const to = new Float64Array(from.length);
    for (let line = 0; line < count; line++) {
      for (let c = 0; c < 4; c++) {
        const at = (k) => (line * stride + Math.min(length - 1, Math.max(0, k)) * step) * 4 + c;
        let sum = 0;
        for (let k = -radius; k <= radius; k++) sum += from[at(k)];
        for (let k = 0; k < length; k++) {
          to[at(k)] = sum / (2 * radius + 1);
          sum += from[at(k + radius + 1)] - from[at(k - radius)];
        }
      }
    }
    return to;
  };
  for (let i = 0; i < 3; i++) sums = pass(pass(sums, H, W, 1, W), W, H, W, 1);
  return sums;
}

/** The bare wall: what can be reached from these points without crossing the outline of an object. */
function findWall(pixels) {
  const mask = new Uint8Array(W * H);
  const seeds = [[20, 300], [380, 30], [385, 420], [660, 560], [1330, 200], [1330, 560], [1500, 20], [280, 560], [560, 600], [1270, 600], [1220, 4], [900, 6], [505, 400]];
  const queue = seeds.map(([x, y]) => y * W + x);
  for (const i of queue) mask[i] = 1;
  const bright = (i) => pixels[i * 3] + pixels[i * 3 + 1] + pixels[i * 3 + 2];
  while (queue.length) {
    const i = queue.pop();
    const x = i % W;
    for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) {
      if (j < 0 || j >= W * H || mask[j] || bright(j) < 62) continue;
      if (Math.max(...[0, 1, 2].map((c) => Math.abs(pixels[i * 3 + c] - pixels[j * 3 + c]))) > 9) continue;
      mask[j] = 1;
      queue.push(j);
    }
  }
  return mask;
}

/** Same wall, same light as at the desk. */
async function matchDesk(pixels) {
  // The corner line and the start of the baseboard, on the left: the wall of the desk has neither.
  for (let y = 0; y < H; y++) for (let x = 0; x < 6; x++) pixels.copy(pixels, (y * W + x) * 3, (y * W + 6) * 3, (y * W + 6) * 3 + 3);
  for (let y = 896; y < H; y++) for (let x = 0; x < 84; x++) pixels.copy(pixels, (y * W + x) * 3, ((1791 - y) * W + x) * 3, ((1791 - y) * W + x) * 3 + 3);

  // Its colors from top to bottom, smoothed without rounding: steps would show as stripes.
  const strip = await sharp(DESK).extract({ left: 1326, top: 0, width: 16, height: 756 }).resize(1, H, { fit: "fill" }).removeAlpha().raw().toBuffer();
  const edge = Float64Array.from({ length: H * 3 }, (_, k) => {
    let [sum, count] = [0, 0];
    for (let d = -48; d <= 48; d += 2) {
      const y = Math.min(H - 1, Math.max(0, Math.floor(k / 3) + d));
      const weight = Math.exp(-((d / 22) ** 2));
      sum += strip[y * 3 + (k % 3)] * weight;
      count += weight;
    }
    return sum / count;
  });
  const mask = findWall(pixels);
  const drapes = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${Object.values(CURTAINS).map((p) => `<polygon points="${p.join(" ")}" fill="#fff"/>`).join("")}</svg>`)).extractChannel(3).raw().toBuffer();
  drapes.forEach((v, i) => v && (mask[i] = 0));
  let seed = 11;
  const dither = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;
  const near = soften(pixels, mask, 14);
  const far = soften(pixels, mask, 45);
  // The bits of wall between the leaves of the plant.
  for (let y = 545; y < 700; y++) {
    for (let x = 95; x < 285; x++) {
      const i = y * W + x;
      const off = Math.max(...[0, 1, 2].map((c) => Math.abs(pixels[i * 3 + c] - far[i * 4 + c] / far[i * 4 + 3])));
      const green = pixels[i * 3 + 1] - Math.max(pixels[i * 3], pixels[i * 3 + 2]);
      if (off < 34 && green < 4) mask[i] = 1;
    }
  }
  const out = Buffer.alloc(pixels.length);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const wide = Math.min(1, Math.max(0, (x - 250) / 300));
      const rgb = [0, 1, 2].map((c) => pixels[i * 3 + c]);
      const clock = Math.hypot(x - 224, y - 182) < 122;
      const cushion = x > 724 && x < 870 && y > 668 && y < 785;
      // Wood, from 0 to 1.
      const wood = clock || cushion ? 0 : Math.min(1, Math.max(0, (rgb[0] / Math.max(1, rgb[2]) - 1.3) / 0.6));
      const grey = 0.3 * rgb[0] + 0.59 * rgb[1] + 0.11 * rgb[2];
      const glow = [0, 1, 2].reduce((sum, c) => sum + Math.min(1, edge[y * 3 + c] / Math.max(1, far[i * 4 + 3] > 1e-6 ? far[i * 4 + c] / far[i * 4 + 3] : 1)), 0) / 3;
      const window = x > 800 && x < 1150 && y > 80 && y < 604;
      for (let c = 0; c < 3; c++) {
        const a = near[i * 4 + 3] > 1e-3 ? near[i * 4 + c] / near[i * 4 + 3] : 0;
        const b = far[i * 4 + 3] > 1e-6 ? far[i * 4 + c] / far[i * 4 + 3] : edge[y * 3 + c];
        const here = a ? a + (b - a) * wide : b;
        const gain = edge[y * 3 + c] / Math.max(1, here);
        let v = rgb[c];
        if (mask[i]) v = Math.min(v * gain, edge[y * 3 + c] * 1.25);
        else if (!window) {
          // Objects lose a part of the glow too, and the wood gets as dark as the desk.
          if (clock) v = grey * [1.04, 0.99, 0.97][c];
          v *= 1 + (glow ** 0.3 - 1) * (1 - wide);
          v *= 1 + ([0.7, 0.74, 0.8][c] - 1) * wood;
        }
        out[i * 3 + c] = Math.max(0, Math.min(255, Math.round(v + (mask[i] ? dither() * 2.4 : 0))));
      }
    }
  }
  return out;
}

const s = (v) => Math.round(v * SCALE);
const points = (polygon) => polygon.map(([x, y]) => `${x * SCALE},${y * SCALE}`).join(" ");
const svg = (content) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${s(W)}" height="${s(H)}">${content}</svg>`);

async function certificate({ file, trim: [l, t, r, b] }) {
  const path = `${IN}/certifications/${file}`;
  const { width, height } = await sharp(path).metadata();
  return sharp(path).extract({ left: l, top: t, width: width - l - r, height: height - t - b }).flatten({ background: "#fff" }).png().toBuffer();
}

const layers = [];
for (const frame of FRAMES) {
  const [x0, y0, x1, y1] = frame.box;
  const [w, h] = [x1 - x0, y1 - y0];
  const picture = await certificate(frame);
  await sharp(picture).resize({ width: 1400, height: 1400, fit: "inside", withoutEnlargement: true }).webp({ quality: 88 }).toFile(`${OUT}/certificate-${frame.name}.webp`);
  const rect = (d, fill, more = "") => `<rect x="${(x0 + d) * SCALE}" y="${(y0 + d) * SCALE}" width="${(w - 2 * d) * SCALE}" height="${(h - 2 * d) * SCALE}" fill="${fill}" ${more}/>`;
  const line = `stroke="#0d0a10" stroke-width="${2.6 * SCALE}" stroke-linejoin="round"`;
  layers.push({
    input: svg(
      `<defs><filter id="b" x="-20%" y="-20%" width="150%" height="150%"><feGaussianBlur stdDeviation="${4 * SCALE}"/></filter><linearGradient id="w" x2="1" y2="1"><stop stop-color="#7a4d35"/><stop offset="1" stop-color="#4a2c20"/></linearGradient></defs>` +
        `<rect x="${(x0 + 5) * SCALE}" y="${(y0 + 7) * SCALE}" width="${w * SCALE}" height="${h * SCALE}" fill="#060d22" opacity=".55" filter="url(#b)"/>` +
        rect(0, "url(#w)", line) +
        `<path d="M${(x0 + 3) * SCALE} ${(y1 - 3) * SCALE}V${(y0 + 3) * SCALE}H${(x1 - 3) * SCALE}" fill="none" stroke="#a06a48" stroke-width="${1.8 * SCALE}"/>` +
        rect(WOOD, "#d8cbbf", line),
    ),
  });
  const inner = WOOD + MAT;
  // Paper in a dark room: a little less white, and warmer.
  layers.push({
    input: await sharp(picture).resize(s(w - 2 * inner), s(h - 2 * inner), { fit: "contain", background: "#d8cbbf" }).linear([0.86, 0.82, 0.8], [0, 0, 2]).png().toBuffer(),
    left: s(x0 + inner),
    top: s(y0 + inner),
  });
}

const wall = await sharp(await matchDesk(repaint()), { raw: { width: W, height: H, channels: 3 } }).resize(s(W), s(H), { kernel: "lanczos3" }).png().toBuffer();
const night = await sharp(wall).composite(layers).removeAlpha().raw().toBuffer();
const raw = { raw: { width: s(W), height: s(H), channels: 3 } };

/** The ceiling light. The same as `.ceiling` in desk.module.css, which lights the desk: "overlay" with this color, which keeps the outlines dark. */
const CEILING = { color: [255, 248, 236], strength: 0.6 };
async function lit() {
  const outside = await sharp(svg(PANES.map((p) => `<polygon points="${points(p)}" fill="#fff"/>`).join(""))).extractChannel(3).raw().toBuffer();
  const out = Buffer.alloc(night.length);
  for (let i = 0; i < outside.length; i++) {
    const inside = 1 - outside[i] / 255;
    for (let c = 0; c < 3; c++) {
      const v = night[i * 3 + c] / 255;
      const light = CEILING.color[c] / 255;
      const lifted = v <= 0.5 ? 2 * v * light : 1 - 2 * (1 - v) * (1 - light);
      out[i * 3 + c] = Math.round(255 * (v + (lifted - v) * CEILING.strength * inside));
    }
  }
  return out;
}

async function backdrop(pixels, name) {
  // Mirrored, then blurred: 60% more on each side, like the backdrop of the desk.
  const [w, h] = [480, 270];
  const pad = { x: Math.round(w * 0.6), y: Math.round(h * 0.6) };
  const small = await sharp(pixels, raw).resize(w, h, { fit: "fill" }).extract({ left: 2, top: 2, width: w - 4, height: h - 4 }).png().toBuffer();
  const wide = await sharp(small).extend({ left: pad.x + 2, right: pad.x + 2, top: pad.y + 2, bottom: pad.y + 2, extendWith: "copy" }).png().toBuffer();
  await sharp(wide).blur(3).webp({ quality: 90 }).toFile(`${OUT}/${name}.webp`);
}

for (const [pixels, suffix] of [[night, ""], [await lit(), "-lit"]]) {
  await sharp(pixels, raw).webp({ quality: 86 }).toFile(`${OUT}/room${suffix}.webp`);
  await backdrop(pixels, `backdrop${suffix}`);
  for (const [side, polygon] of Object.entries(CURTAINS)) {
    const xs = polygon.map(([x]) => x);
    const ys = polygon.map(([, y]) => y);
    const [x0, y0] = [Math.floor(Math.min(...xs)) - 1, Math.floor(Math.min(...ys)) - 1];
    const box = { left: s(x0), top: s(y0), width: s(Math.max(...xs) + 1 - x0), height: s(Math.max(...ys) + 1 - y0) };
    const mask = svg(`<polygon points="${points(polygon)}" fill="#fff"/>`);
    const cut = await sharp(pixels, raw).ensureAlpha().composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
    await sharp(cut).extract(box).webp({ quality: 88, alphaQuality: 95 }).toFile(`${OUT}/curtain-${side}${suffix}.webp`);
    if (!suffix) console.log(side, "in %:", [box.left / s(W), box.top / s(H), box.width / s(W), box.height / s(H)].map((v) => (v * 100).toFixed(3)).join(" "));
  }
}

const dir = await mkdtemp(join(tmpdir(), "cv-"));
try {
  await promisify(execFile)("pdftoppm", ["-r", "110", "-png", "-singlefile", "-f", "1", CV, join(dir, "cv")]);
  await sharp(join(dir, "cv.png")).webp({ quality: 86 }).toFile(`${OUT}/cv.webp`);
} catch (error) {
  console.warn("cv.webp was not updated:", error.message);
} finally {
  await rm(dir, { recursive: true });
}
