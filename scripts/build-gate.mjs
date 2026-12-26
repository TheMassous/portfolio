/**
 * Paints the out-of-focus pictures of the first page: `npm run gate`.
 * They are laid over the sharp ones and fade away, because fading a picture
 * is much lighter for the browser than changing a blur. Small on purpose:
 * nothing in them is sharp.
 */
import sharp from "sharp";

const OUT = "src/components/gate/assets";
const SCALE = 0.4;
const BLUR = 4.2;

/** The light of the computer on the room, as in story.module.css: center and radii in %. */
const light = (w, h, [x, y, rx, ry]) =>
  Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><radialGradient id="g"><stop offset="0" stop-color="#96ebf0" stop-opacity=".5"/><stop offset="1" stop-color="#96ebf0" stop-opacity="0"/></radialGradient></defs><ellipse cx="${(x / 100) * w}" cy="${(y / 100) * h}" rx="${(rx / 100) * w}" ry="${(ry / 100) * h}" fill="url(#g)"/></svg>`,
  );

const pictures = [
  { name: "story-wide", file: "public/story/scene1-age6.webp", glow: [64, 49, 42, 62] },
  { name: "story-tall", file: "public/story/mobile/scene1-age6.webp", glow: [64, 63, 62, 30] },
  { name: "desk-wide", file: "public/desk/desk-full.webp" },
  { name: "desk-tall", file: "public/desk_mobile/desk-full.webp" },
];

for (const { name, file, glow } of pictures) {
  const { width, height } = await sharp(file).metadata();
  const lit = glow ? await sharp(file).composite([{ input: light(width, height, glow), blend: "screen" }]).png().toBuffer() : file;
  const { size } = await sharp(lit)
    .resize(Math.round(width * SCALE))
    .blur(BLUR)
    .webp({ quality: 80 })
    .toFile(`${OUT}/${name}.webp`);
  console.log(name, `${(size / 1024).toFixed(1)} kB`);
}
