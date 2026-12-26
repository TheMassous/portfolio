import Image from "next/image";
import { useTransform } from "motion/react";
import * as m from "motion/react-m";
import { art } from "@/components/desk/art";
import { clamp, part } from "../intro";
import type { Scene } from "../types";
import styles from "../project.module.css";
import type { SceneProps } from "./kit";
import film from "./xray-film.webp";

const LIGHT = [0.42, 0.72] as const;
const SCAN = [0.68, 1.4] as const;
/** The lungs are framed once the line has passed them. */
const FRAME = [1.2, 1.45] as const;

/** The X-ray of the wall goes on a light box and is scanned. An illustration, not a real result. */
function ChestXpert({ time, leaving }: SceneProps) {
  // The picture from the desk, tape included, turns into the flat film on the way, and back.
  const taped = useTransform(() => {
    const now = time.get();
    const out = leaving.get();
    return Math.max(1 - part(now, [0.12, 0.38]), part(out, [0.45, 0.9]));
  });
  const flat = useTransform(() => {
    const now = time.get();
    const out = leaving.get();
    return Math.min(part(now, [0.05, 0.25]), 1 - part(out, [0.7, 1]));
  });
  const light = useTransform(() => {
    const now = time.get();
    const out = leaving.get();
    return flicker(part(now, LIGHT)) * clamp(1 - out * 2);
  });
  const dark = useTransform(() => {
    const now = time.get();
    const out = leaving.get();
    // Same light as the room on the way, dimmer while the box is off.
    return 0.72 * part(now, [0.1, 0.4]) * (1 - flicker(part(now, LIGHT))) * (1 - out);
  });
  const line = useTransform(time, (now) => `translateY(${-100 + 125 * part(now, SCAN)}%)`);
  const lineOpacity = useTransform(time, (now) => part(now, [SCAN[0], SCAN[0] + 0.08]) * (1 - part(now, [SCAN[1] - 0.1, SCAN[1]])));
  const frame = useTransform(() => {
    const now = time.get();
    const out = leaving.get();
    return part(now, FRAME) * clamp(1 - out * 4);
  });
  const frameScale = useTransform(time, (now) => 1.08 - 0.08 * part(now, FRAME));

  const { wide, tall } = art.xray;
  return (
    <div aria-hidden className="absolute inset-0">
      <m.div className="absolute inset-0" style={{ opacity: taped }}>
        <picture>
          <source media="(orientation: portrait)" srcSet={tall.image.src} />
          <img src={wide.image.src} alt="" className="absolute inset-0 size-full max-w-none" />
        </picture>
      </m.div>
      <m.div className={styles.film} style={{ opacity: flat }}>
        <Image src={film} alt="" fill unoptimized loading="eager" />
        <m.div className="absolute inset-0 bg-[#04070c]" style={{ opacity: dark }} />
        <m.div className={styles.backlight} style={{ opacity: light }} />
        <m.div className={styles.scan} style={{ opacity: lineOpacity, transform: line }} />
        <m.svg viewBox="0 0 80 100" className="absolute inset-0 size-full" style={{ opacity: frame, scale: frameScale }}>
          <g fill="none" stroke="#9fe8f5" strokeWidth="0.7" strokeLinecap="round" strokeLinejoin="round">
            <path d={corners(9, 10, 27, 68)} />
            <path d={corners(44, 10, 27, 68)} />
          </g>
        </m.svg>
      </m.div>
    </div>
  );
}

/** A tube light: two false starts, then on. */
function flicker(t: number) {
  if (t < 0.2) return t * 3.5;
  if (t < 0.35) return 0.15;
  if (t < 0.55) return 0.8;
  if (t < 0.65) return 0.35;
  return 0.35 + (0.65 * (t - 0.65)) / 0.35;
}

/** The four corners of a box, like the frame of a viewfinder. */
function corners(x: number, y: number, w: number, h: number) {
  const s = 5;
  const [r, b] = [x + w, y + h];
  return `M${x} ${y + s}V${y}H${x + s}M${r - s} ${y}H${r}V${y + s}M${r} ${b - s}V${b}H${r - s}M${x + s} ${b}H${x}V${b - s}`;
}

export const chestxpert: Scene = {
  Scene: ChestXpert,
  aspect: 0.8,
  night: "#060a12",
  halo: "150 205 235",
  region: () => "stretch",
  times: { fly: [0, 0.5], light: LIGHT, settle: [1.4, 1.85], text: [1.55, 1.95], end: 1.95 },
};
