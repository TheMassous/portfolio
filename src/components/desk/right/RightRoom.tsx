"use client";

import type { MotionStyle } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { room, wall, type Locale } from "@/content/portfolio";
import deskStyles from "../desk.module.css";
import type { View } from "../scene";
import backdrop from "./assets/backdrop.webp";
import backdropLit from "./assets/backdrop-lit.webp";
import curtainLeft from "./assets/curtain-left.webp";
import curtainLeftLit from "./assets/curtain-left-lit.webp";
import curtainRight from "./assets/curtain-right.webp";
import curtainRightLit from "./assets/curtain-right-lit.webp";
import cv from "./assets/cv.webp";
import night from "./assets/room.webp";
import lit from "./assets/room-lit.webp";
import { Clock } from "./Clock";
import type { Music } from "./music";
import styles from "./right.module.css";

/** Size of room.png: every position below is in its pixels. */
const W = 1670;
const H = 941;
type Box = [left: number, top: number, right: number, bottom: number];

/** Same boxes as in scripts/build-right.mjs. */
const FRAMES: Record<(typeof wall)[number]["id"], Box> = {
  datacamp: [400, 84, 636, 230],
  nvidia: [306, 334, 492, 478],
  "coding-moon": [522, 300, 648, 472],
};
/** How long the printer works before the page is handed over. Same as in the CSS. */
const PRINTING = 2600;

interface Props {
  locale: Locale;
  music: Music;
  /** The ceiling light, which lights the desk too. */
  light: boolean;
  onLight: () => void;
  move: MotionStyle["transform"];
  onOpen: (view: View, button: HTMLButtonElement) => void;
}

/** The other half of the room: clock, certificates, printer, curtains, light and music. */
export function RightRoom({ locale, music, light, onLight, move, onOpen }: Props) {
  const [closed, setClosed] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [explored, setExplored] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const speaker = useRef<SVGGElement>(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  useBeat(speaker, music);

  function print(button: HTMLButtonElement) {
    if (printing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return onOpen({ kind: "cv" }, button);
    setPrinting(true);
    timer.current = setTimeout(() => {
      setPrinting(false);
      // Not if the visitor has turned away or opened something else meanwhile.
      if (!button.closest("[inert]") && !document.querySelector("dialog[open]")) onOpen({ kind: "cv" }, button);
    }, PRINTING);
  }

  return (
    <>
      <div
        className={styles.scroller}
        onScroll={(event) => {
          if (event.currentTarget.scrollLeft > 60) setExplored(true);
        }}
      >
        <m.div className={styles.room} style={{ transform: move }} data-light={light ? "on" : "off"}>
          {/* Each with its own surroundings, so that the dark one never shows through the edges of the lit one. */}
          <Whole room={night.src} around={backdrop.src} />
          <div className={`absolute inset-0 ${styles.lit}`}>
            <Whole room={lit.src} around={backdropLit.src} />
          </div>

          {/* Three thicknesses of the same curtain, one behind the other: closing pulls them apart. */}
          <div aria-hidden data-closed={closed || undefined} className={styles.curtains}>
            {[2, 1, 0].map((fold) => (
              <div key={fold} style={{ "--fold": fold } as CSSProperties} className={styles.fold}>
                <Both night={curtainLeft.src} lit={curtainLeftLit.src} className={styles.left} />
                <Both night={curtainRight.src} lit={curtainRightLit.src} className={styles.right} />
              </div>
            ))}
          </div>

          <svg viewBox={`0 0 ${W} ${H}`} aria-hidden className="pointer-events-none absolute inset-0 size-full">
            <Printing on={printing} />
            <radialGradient id="halo">
              <stop offset="0.6" stopColor="#4fb2ff" />
              <stop offset="1" stopColor="#2f9dff" stopOpacity="0" />
            </radialGradient>
            <g ref={speaker} data-on={music.playing || undefined} className={styles.speaker}>
              {[697, 761].map((y) => (
                <g key={y} className={styles.cone} style={{ transformOrigin: `1296px ${y}px` }}>
                  <circle cx="1296" cy={y} r="42" fill="url(#halo)" className={styles.halo} />
                  <circle cx="1296" cy={y} r="23.5" fill="#15151d" stroke="#5cc0ff" strokeWidth="5" />
                  <circle cx="1296" cy={y} r="9" fill="#2b2b36" />
                </g>
              ))}
              {[0, 1, 2].map((i) => (
                <path key={i} d={NOTE} className={styles.note} style={{ "--i": i } as CSSProperties} />
              ))}
            </g>
            <path d={light ? "M1348 485h10v10.5h-10z" : "M1348 474.5h10v10.5h-10z"} fill="#1e1a24" opacity="0.28" />
            <circle cx="1353" cy="468.5" r="1.6" fill={light ? "#ffd27a" : "#e8623a"} />
          </svg>

          <Clock locale={locale} />

          {wall.map((certificate) => (
            <Spot
              key={certificate.id}
              box={FRAMES[certificate.id]}
              label={certificate.name}
              name={`${room.certificate[locale]} : ${certificate.name}, ${certificate.issuer}`}
              signal={[91, 88]}
              dialog
              onPress={(button) => onOpen({ kind: "certificate", id: certificate.id }, button)}
            />
          ))}
          <Spot
            box={[282, 536, 524, 700]}
            label={(printing ? room.printing : room.print)[locale]}
            shown={printing}
            signal={[84, 78]}
            dialog
            onPress={print}
          />
          <Spot
            box={closed ? [676, 14, 1286, 648] : [1146, 14, 1286, 648]}
            label={(closed ? room.open : room.close)[locale]}
            place="inside"
            signal={closed ? [88, 52] : [50, 52]}
            onPress={() => setClosed(!closed)}
          />
          <Spot
            box={[1338, 462, 1371, 508]}
            label={(light ? room.lightOff : room.lightOn)[locale]}
            signal={[50, -34]}
            onPress={onLight}
          />
          <Spot
            box={[1240, 634, 1336, 884]}
            label={music.playing ? `♪ ${room.credit}` : room.play[locale]}
            name={(music.playing ? room.stop : room.play)[locale]}
            shown={music.playing}
            place="end"
            signal={[59, 85.5]}
            onPress={music.toggle}
          />
        </m.div>
      </div>
      <p aria-hidden data-gone={explored || undefined} className={`${styles.hint} rounded-lg bg-night/85 px-3 py-2 text-sm font-semibold`}>
        {room.swipe[locale]}
      </p>
    </>
  );
}

const NOTE = "M0 0V-24L15 -28V-5A5.5 4.5 -15 1 1 11 -9.5V-20L4 -18V1A5.5 4.5 -15 1 1 0 -4.5Z";

function Whole({ room, around }: { room: string; around: string }) {
  return (
    <>
      <Sprite src={around} className={`${deskStyles.backdrop} ${styles.backdrop}`} />
      <Sprite src={room} className={`absolute inset-0 size-full ${styles.base}`} />
    </>
  );
}

/** The same picture by night, and with the light on. */
function Both({ night, lit, className }: { night: string; lit: string; className: string }) {
  return (
    <>
      <Sprite src={night} className={className} />
      <Sprite src={lit} className={`${className} ${styles.lit}`} />
    </>
  );
}

/** Already a small WebP, served as it is. */
function Sprite({ src, className }: { src: string; className: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" draggable={false} fetchPriority="low" className={`${className} select-none`} />;
}

/** Something to press in the picture. */
function Spot({ box: [x0, y0, x1, y1], label, name = label, shown, place, signal, dialog, onPress }: {
  box: Box;
  /** Shows on hover. */
  label: ReactNode;
  /** For screen readers, when the label is not enough. */
  name?: ReactNode;
  /** The label stays. */
  shown?: boolean;
  /** The label goes in the middle when there is no room above, or grows to the left near the edge of the screen. */
  place?: "inside" | "end";
  signal: [x: number, y: number];
  dialog?: boolean;
  onPress: (button: HTMLButtonElement) => void;
}) {
  const [wx, wy] = signal;
  return (
    <button
      type="button"
      aria-label={String(name)}
      aria-haspopup={dialog ? "dialog" : undefined}
      onClick={(event) => onPress(event.currentTarget)}
      data-shown={shown || undefined}
      className={`${styles.spot} cursor-pointer rounded-md outline-offset-4 [-webkit-tap-highlight-color:transparent] hover:z-20 focus-visible:z-20 focus-visible:outline-3 focus-visible:outline-glow`}
      style={{ left: `${(x0 / W) * 100}%`, top: `${(y0 / H) * 100}%`, width: `${((x1 - x0) / W) * 100}%`, height: `${((y1 - y0) / H) * 100}%` }}
    >
      <span aria-hidden className={styles.dot}>
        <span className={deskStyles.signal} style={{ "--wx": wx, "--wy": wy, "--tx": wx, "--ty": wy, "--turn": (x0 % 7) + 1 } as CSSProperties} />
      </span>
      <span
        aria-hidden
        className={`${styles.label} ${place ? styles[place] : ""} rounded-md border-2 border-ink bg-paper px-2.5 py-1 text-sm font-semibold whitespace-nowrap text-ink`}
      >
        {label}
      </span>
    </button>
  );
}

/** A sheet goes down at the back, and the CV comes out at the front. */
function Printing({ on }: { on: boolean }) {
  return (
    <g data-on={on || undefined} className={styles.printing}>
      <linearGradient id="wall">
        <stop className={styles.wallLeft} />
        <stop offset="1" className={styles.wallRight} />
      </linearGradient>
      <clipPath id="feed">
        <path d="M318 533H414L421 559H326Z" />
      </clipPath>
      <g clipPath="url(#feed)">
        <g className={styles.feed}>
          <path d="M312 508H426V537H312Z" fill="url(#wall)" />
          <path d="M312 537H426" stroke="#0d0a10" strokeWidth="2.5" />
        </g>
      </g>
      <rect x="489" y="615" width="19" height="12" rx="1.5" className={styles.led} />
      <clipPath id="slot">
        <path d="M380 672H500V900H380Z" />
      </clipPath>
      <g clipPath="url(#slot)">
        <g className={styles.sheet}>
          <rect x="392" y="672" width="88" height="124.5" fill="#fff" stroke="#0d0a10" strokeWidth="2.5" />
          <image href={cv.src} x="393" y="673" width="86" height="122" />
        </g>
      </g>
    </g>
  );
}

/** The speaker moves with the music itself: `--beat` follows its low notes. */
function useBeat(target: RefObject<SVGGElement | null>, { playing, level }: Music) {
  useEffect(() => {
    if (!playing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = target.current;
    let frame = requestAnimationFrame(function follow() {
      el?.style.setProperty("--beat", level().toFixed(3));
      frame = requestAnimationFrame(follow);
    });
    return () => {
      cancelAnimationFrame(frame);
      el?.style.removeProperty("--beat");
    };
  }, [target, playing, level]);
}
