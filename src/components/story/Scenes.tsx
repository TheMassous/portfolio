"use client";

import Image, { getImageProps, type StaticImageData } from "next/image";
import * as m from "motion/react-m";
import type { MotionValue } from "motion/react";
import { useId, type CSSProperties, type ReactNode, type Ref } from "react";
import age6 from "../../../public/story/scene1-age6.webp";
import ballImage from "../../../public/story/ball.webp";
import pitch from "../../../public/story/scene2-pitch.webp";
import website from "../../../public/story/scene3-website.webp";
import age6Tall from "../../../public/story/mobile/scene1-age6.webp";
import pitchTall from "../../../public/story/mobile/scene2-pitch.webp";
import websiteTall from "../../../public/story/mobile/scene3-website.webp";
import { Plane } from "@/components/Plane";
import { LAYOUT } from "./geometry";
import styles from "./story.module.css";

type Opacity = MotionValue<number> | number;

/**
 * An illustration that fills the stage: 16:9, or 9:16 and anchored to the bottom
 * on portrait screens. What is drawn on it is inside the same box, so it cannot drift.
 * `focus` says which part to keep when it is cropped, like object-position.
 */
function Scene({
  image,
  tall,
  focus,
  tallFocus,
  name,
  load,
  first,
  frameRef,
  children,
}: {
  image: StaticImageData;
  /** For portrait screens. */
  tall: StaticImageData;
  focus: [x: number, y: number];
  tallFocus: number;
  /** Only in the animated story, where the scene is measured and its loading is timed. */
  name?: string;
  load: boolean;
  first?: boolean;
  frameRef?: Ref<HTMLDivElement>;
  children?: ReactNode;
}) {
  return (
    <div className={styles.crop}>
      <div
        ref={frameRef}
        data-measure={name}
        className={styles.frame}
        style={{ "--fx": focus[0], "--fy": focus[1], "--tall-fx": tallFocus } as CSSProperties}
      >
        {load && (
          <Picture image={image} tall={tall} first={first} loading={first || name ? "eager" : "lazy"} />
        )}
        {children}
      </div>
    </div>
  );
}

/** The browser downloads only the picture for its orientation. */
function Picture({ image, tall, first, loading }: { image: StaticImageData; tall: StaticImageData; first?: boolean; loading: "eager" | "lazy" }) {
  const common = { alt: "", fill: true, quality: 85, loading, fetchPriority: first ? "high" : "low" } as const;
  const { props } = getImageProps({ ...common, src: image, sizes: "100vw" });
  const { props: portrait } = getImageProps({ ...common, src: tall, sizes: "max(100vw, 56.25vh)" });
  return (
    <picture>
      <source media="(orientation: portrait)" srcSet={portrait.srcSet} sizes={portrait.sizes} />
      <img {...props} alt="" />
    </picture>
  );
}

/** The screen of the computer, in px of the illustrations. */
const SCREEN_TALL = "M489 785Q508 781 538 781.5Q537 845 529 903Q504 900 484 891.5Q475 862 479 830Q482 800 489 785Z";
const SCREEN = "M867 303Q895 298 926 302Q925 370 916 441Q895 440 866 430Q851 402 857 370Q860 332 867 303Z";

export function ComputerScene({ dark, glow, load = true, children }: { dark: Opacity; glow: Opacity; load?: boolean; children?: ReactNode }) {
  const light = useId();
  return (
    <Scene image={age6} tall={age6Tall} focus={[0.64, 0.9]} tallFocus={0.6} load={load} first>
      <m.div className="absolute inset-0 bg-[#050b1c]" style={{ opacity: dark }} />
      <m.div className="absolute inset-0" style={{ opacity: glow }}>
        <div className={styles.roomLight} />
        <svg viewBox="0 0 1344 756" className="absolute inset-0 size-full portrait:hidden" aria-hidden>
          <defs>
            <radialGradient id={light} cx="35%" cy="35%" r="80%">
              <stop offset="0" stopColor="#f4ffff" />
              <stop offset="1" stopColor="#a9ecec" />
            </radialGradient>
          </defs>
          <path d={SCREEN} fill={`url(#${light})`} />
        </svg>
        <svg viewBox="0 0 756 1344" className="absolute inset-0 hidden size-full portrait:block" aria-hidden>
          <path d={SCREEN_TALL} fill="#ccf5f5" />
        </svg>
        <div className={styles.screenHalo} />
      </m.div>
      {children}
    </Scene>
  );
}

/** Where the ball is, for both orientations: the CSS picks one. */
const BALL_BOX = Object.fromEntries(
  Object.entries(LAYOUT).flatMap(([name, { ball }]) =>
    [["left", ball.left], ["top", ball.top], ["width", ball.width]].map(([key, value]) => [`--${name}-${key}`, `${value}%`]),
  ),
) as CSSProperties;

/** The plane of the pitch, `t` going from 0 to 1. The distances depend on the picture: see the CSS. */
export const pitchPlane = (t: number) => `translate(calc(${t.toFixed(4)} * var(--across)), calc(${t.toFixed(4)} * var(--up)))`;

export function PitchScene({ shadow, shadowTransform, plane, still, load = true }: {
  shadow: Opacity;
  shadowTransform?: MotionValue<string>;
  /** From pitchPlane. */
  plane: MotionValue<string> | string;
  /** Draws the ball too. In the animated story, the travelling ball sits there. */
  still?: boolean;
  load?: boolean;
}) {
  return (
    <Scene image={pitch} tall={pitchTall} focus={[1, 0.58]} tallFocus={0.85} name={still ? undefined : "pitch"} load={load}>
      <div className={styles.sky}>
        <m.div className="absolute inset-0" style={{ transform: plane }}>
          <svg viewBox="-560 -80 700 150" className={styles.skyPlane} aria-hidden>
            <Plane />
          </svg>
        </m.div>
      </div>
      <div className={styles.ballBox} style={BALL_BOX}>
        <m.div className={styles.ballShadow} style={{ opacity: shadow, transform: shadowTransform }} />
        {still && <Image src={ballImage} alt="" unoptimized className="absolute inset-0 size-full" />}
      </div>
    </Scene>
  );
}

export function WebsiteScene({ still, load = true, frameRef, children }: {
  still?: boolean;
  load?: boolean;
  frameRef?: Ref<HTMLDivElement>;
  children?: ReactNode;
}) {
  return (
    <Scene
      image={website}
      tall={websiteTall}
      focus={[0.54, 0.78]}
      tallFocus={0.2}
      name={still ? undefined : "website"}
      load={load}
      frameRef={frameRef}
    >
      {children}
    </Scene>
  );
}
