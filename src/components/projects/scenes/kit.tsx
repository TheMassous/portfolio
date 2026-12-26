import { useTransform, type MotionValue } from "motion/react";
import * as m from "motion/react-m";
import type { CSSProperties, ReactNode } from "react";
import { art, type ObjectId } from "@/components/desk/art";
import type { Locale } from "@/content/portfolio";
import { part } from "../intro";
import type { Region } from "../types";
import styles from "../project.module.css";

export interface SceneProps {
  /** Seconds since the project was opened. */
  time: MotionValue<number>;
  /** 0 to 1 while going back to the desk. */
  leaving: MotionValue<number>;
  locale: Locale;
  /** The object that was tapped. */
  object: ObjectId;
}

/** Seconds into the scene. On the way back to the desk it quickly rewinds to `start`, when the object is alone. */
export function useClock({ time, leaving }: SceneProps, start: number) {
  return useTransform(() => {
    const now = time.get();
    const out = leaving.get();
    return now - Math.max(0, now - start) * part(out, [0, 0.6]);
  });
}

/** Turns the small picture of the desk into the drawing on the way, and back. */
export function Stage({ time, leaving, object, region, children }: SceneProps & { region: Region; children: ReactNode }) {
  const small = useTransform(() => {
    const now = time.get();
    const out = leaving.get();
    return Math.max(1 - part(now, [0.14, 0.34]), part(out, [0.6, 0.85]));
  });
  const drawn = useTransform(() => {
    const now = time.get();
    const out = leaving.get();
    return Math.min(part(now, [0.06, 0.2]), 1 - part(out, [0.7, 0.95]));
  });
  const { wide, tall } = art[object];
  return (
    <div aria-hidden className={styles.stage}>
      <m.div className="absolute inset-0" style={{ opacity: drawn }}>
        {children}
      </m.div>
      <m.div className="absolute" style={{ ...place(region), opacity: small }}>
        <picture>
          <source media="(orientation: portrait)" srcSet={tall.image.src} />
          <img src={wide.image.src} alt="" className="absolute inset-0 size-full max-w-none object-contain" />
        </picture>
      </m.div>
    </div>
  );
}

const place = ([x, y, w, h]: Region): CSSProperties => ({ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` });

export interface Pose {
  /** In % of the width of the scene. */
  x?: number;
  y?: number;
  rotate?: number;
  scale?: number;
  opacity?: number;
}

/** A part of the scene that moves by itself. */
export function Part({ clock, at, pose, origin = "50% 50%", className = "", children }: {
  clock: MotionValue<number>;
  at: Region;
  pose: (t: number) => Pose;
  origin?: string;
  className?: string;
  children?: ReactNode;
}) {
  const transform = useTransform(clock, (t) => {
    const { x = 0, y = 0, rotate = 0, scale = 1 } = pose(t);
    return `translate(${x}cqw, ${y}cqw) rotate(${rotate}deg) scale(${scale})`;
  });
  const opacity = useTransform(clock, (t) => pose(t).opacity ?? 1);
  // Not only transparent: Chromium can show the box of an invisible layer as a dark square.
  const visibility = useTransform(opacity, (o) => (o > 0 ? "inherit" : "hidden"));
  return (
    <m.div className={`absolute ${className}`} style={{ ...place(at), transformOrigin: origin, transform, opacity, visibility }}>
      {children}
    </m.div>
  );
}

/** Goes a little too far, then settles. */
export const spring = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2);
