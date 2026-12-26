"use client";

import type { MotionValue } from "motion/react";
import * as m from "motion/react-m";
import { useRef, type CSSProperties, type ReactNode } from "react";
import { art, holes, type ObjectId } from "./art";
import { SPRITE_PAD, objects, type SceneObject } from "./scene";
import styles from "./desk.module.css";

const spring = { type: "spring", stiffness: 380, damping: 24 } as const;

const rise = { rest: { y: "0%" }, active: { y: "-11%" } };
const shrink = { rest: { opacity: 1, scale: 1 }, active: { opacity: 0.7, scale: 0.86 } };
const light = { rest: { opacity: 0 }, active: { opacity: 1 } };
/** The signal makes way for the name. */
const hush = { rest: { opacity: 1 }, active: { opacity: 0 } };
const reveal = { rest: { opacity: 0, y: 6 }, active: { opacity: 1, y: 0 } };

interface Props {
  object: SceneObject;
  name: string;
  /** Shows the hover state, for touch screens. */
  active: boolean;
  /** Not on the desk yet. */
  missing: boolean;
  /** What its screen shows, for the laptop and the phone. */
  screen?: ReactNode;
  loading: "eager" | "lazy";
  onSelect: (button: HTMLButtonElement, touch: boolean) => void;
}

export function DeskObject({ object, name, active, missing, screen, loading, onSelect }: Props) {
  const { id, opens, reaction, signal } = object;
  const { wide, tall } = art[id];
  const touch = useRef(false);
  const lifts = reaction === "lift";
  const blink = signal && (
    <m.span
      aria-hidden
      variants={hush}
      transition={{ duration: 0.16 }}
      className={styles.signal}
      style={{ "--wx": signal.wide[0], "--wy": signal.wide[1], "--tx": signal.tall[0], "--ty": signal.tall[1], "--turn": objects.indexOf(object) } as CSSProperties}
    />
  );

  const effect = (
    <m.span
      aria-hidden
      variants={lifts ? shrink : light}
      transition={lifts ? spring : { duration: 0.25 }}
      className="pointer-events-none absolute"
      style={{ inset: `-${SPRITE_PAD}%` }}
    >
      <Picture wide={wide.effect.src} tall={tall.effect.src} loading={loading} />
    </m.span>
  );

  return (
    <m.button
      type="button"
      data-object={id}
      data-missing={missing || undefined}
      aria-label={name}
      aria-haspopup={opens.kind === "replay" ? undefined : "dialog"}
      onPointerDown={(event) => {
        touch.current = event.pointerType === "touch";
      }}
      onKeyDown={() => {
        touch.current = false;
      }}
      onClick={(event) => onSelect(event.currentTarget, touch.current)}
      initial="rest"
      animate={active ? "active" : "rest"}
      whileHover="active"
      whileFocus="active"
      className={`${styles.object} cursor-pointer rounded-lg outline-offset-4 [-webkit-tap-highlight-color:transparent] hover:z-20 focus-visible:z-20 focus-visible:outline-3 focus-visible:outline-glow`}
      style={{ ...place(id), zIndex: active ? 20 : undefined, opacity: missing ? 0 : 1 }}
    >
      {lifts && effect}
      <m.span variants={lifts ? rise : undefined} transition={spring} className={`absolute inset-0 ${lifts ? styles.deep : ""}`}>
        <Picture wide={wide.image.src} tall={tall.image.src} wideOff={wide.off.src} tallOff={tall.off.src} loading={loading} />
        {lifts && screen}
        {lifts && blink}
      </m.span>
      {!lifts && effect}
      {/* Over the light, so that what it says stays readable. */}
      {!lifts && screen}
      {!lifts && blink}
      <span aria-hidden className={`pointer-events-none absolute bottom-full left-1/2 mb-3 short:mb-1 ${styles.label}`}>
        <m.span
          variants={reveal}
          transition={{ duration: 0.16 }}
          className="block rounded-md border-2 border-ink bg-paper px-2.5 py-1 text-sm font-semibold whitespace-nowrap text-ink"
        >
          {name}
        </m.span>
      </span>
    </m.button>
  );
}

/** The position of an object in both rooms: the CSS picks one. */
export function place(id: ObjectId) {
  const { wide, tall } = art[id];
  return {
    "--wl": wide.box.left,
    "--wt": wide.box.top,
    "--ww": wide.box.width,
    "--wh": wide.box.height,
    "--tl": tall.box.left,
    "--tt": tall.box.top,
    "--tw": tall.box.width,
    "--th": tall.box.height,
  } as CSSProperties;
}

/** The bare wall behind an object, while it is away. */
export function Hole({ id, opacity, loading }: { id: ObjectId; opacity: number | MotionValue<number>; loading: "eager" | "lazy" }) {
  const hole = holes[id];
  if (!hole) return null;
  return (
    <m.div aria-hidden className={`pointer-events-none ${styles.object}`} style={{ ...place(id), opacity }}>
      <div className="absolute" style={{ inset: `-${SPRITE_PAD}%` }}>
        <Picture {...hole} loading={loading} />
      </div>
    </m.div>
  );
}

export interface Sources {
  wide: string;
  tall: string;
  /** The same with the lamp off. */
  wideOff?: string;
  tallOff?: string;
}

/** The layers are small WebPs already, so they are served as they are. */
export function Picture({ wide, tall, wideOff, tallOff, loading }: Sources & { loading: "eager" | "lazy" }) {
  const image = (landscape: string, portrait: string, className: string) => (
    <picture>
      <source media="(orientation: portrait)" srcSet={portrait} />
      <img src={landscape} alt="" loading={loading} draggable={false} className={`absolute inset-0 size-full select-none ${className}`} />
    </picture>
  );
  if (!wideOff || !tallOff) return image(wide, tall, "");
  return (
    <>
      {image(wide, tall, styles.lit)}
      {image(wideOff, tallOff, styles.night)}
    </>
  );
}
