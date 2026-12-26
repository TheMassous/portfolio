"use client";

import { useTransform, type MotionValue } from "motion/react";
import * as m from "motion/react-m";
import { useId, type CSSProperties, type ReactNode } from "react";
import { Plane } from "@/components/Plane";
import * as go from "./arrivals";
import { ARRIVALS, part } from "./arrivals";
import { art, frameParts, holes, type ObjectId } from "./art";
import { Hole, Picture, place, type Sources } from "./DeskObject";
import { SPRITE_PAD } from "./scene";
import styles from "./desk.module.css";

/** Of frame-whole.webp, in % of the width of the frame. See FRAME_EXTRA in scripts/build-scene.mjs. */
const FRAME_WIDTH = (109 / 97) * 100;

type Arriving = keyof typeof ARRIVALS;
/** Those that throw a shadow of their own. The others have it painted in the room. */
type Lifting = "phone" | "envelope" | "wizard-hat" | "bird" | "dumbbell";

/**
 * The objects on their way to the desk, once the ball is there. `time` is in
 * screen heights scrolled since then. The real objects take over at the end.
 */
export function Arrival({ time }: { time: MotionValue<number> }) {
  return (
    <div aria-hidden className={styles.arrival}>
      {(Object.keys(holes) as ObjectId[]).map((id) => (
        <EmptyPlace key={id} id={id as Arriving} time={time} />
      ))}

      <PassingPlane time={time} />
      <Xray time={time} />
      <Frame time={time} />
      <Football time={time} />
      <Laptop time={time} />
      <Blocks time={time} />
      <Lifted id="dumbbell" time={time} by={go.dumbbell} />
      <Jumping time={time}>
        <Lifted id="phone" time={time} by={go.phone} />
        <Lifted id="envelope" time={time} by={go.envelope} />
      </Jumping>
      <Hat time={time} />
      <Lifted id="bird" time={time} by={go.bird} />
    </div>
  );
}

/** The progress of one object, from 0 to 1. */
const useProgress = (time: MotionValue<number>, id: Arriving) => useTransform(time, (v) => part(v, ARRIVALS[id]));

const sources = (id: ObjectId): Sources => {
  const { wide, tall } = art[id];
  return { wide: wide.image.src, tall: tall.image.src, wideOff: wide.off.src, tallOff: tall.off.src };
};

/** A box where the object `id` is on the desk, there from the moment it sets off. */
function Place({ id, time, children, className = "" }: { id: ObjectId; time: MotionValue<number>; children: ReactNode; className?: string }) {
  const start = id in ARRIVALS ? ARRIVALS[id as Arriving][0] : 0;
  const visibility = useTransform(time, (v) => (v >= start ? "visible" : "hidden"));
  return (
    <m.div className={`${styles.object} ${className}`} style={{ ...place(id), visibility }}>
      {children}
    </m.div>
  );
}

/** Something that follows the progress `t`. */
function Moving({ t, by, shown, className = "", style, children }: {
  t: MotionValue<number>;
  by?: (t: number) => string;
  shown?: (t: number) => number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  const transform = useTransform(t, by ?? (() => "none"));
  const opacity = useTransform(t, shown ?? (() => 1));
  return (
    <m.div className={`absolute inset-0 ${className}`} style={{ ...style, transform, opacity }}>
      {children}
    </m.div>
  );
}

/** Hides what the room has painted in, until the object is exactly on it. */
function EmptyPlace({ id, time }: { id: Arriving; time: MotionValue<number> }) {
  const end = ARRIVALS[id][1];
  const opacity = useTransform(time, (v) => 1 - part(v, [end, end + 0.1]));
  return <Hole id={id} opacity={opacity} loading="lazy" />;
}

function Lifted({ id, time, by }: { id: Lifting; time: MotionValue<number>; by: (t: number) => string }) {
  const t = useProgress(time, id);
  return (
    <Place id={id} time={time}>
      <Shadow id={id} t={t} />
      <Moving t={t} by={by}>
        <Picture {...sources(id)} loading="lazy" />
      </Moving>
    </Place>
  );
}

/** Seen through the two panes of the window only. */
function PassingPlane({ time }: { time: MotionValue<number> }) {
  const t = useTransform(time, (v) => part(v, go.PLANE));
  const transform = useTransform(t, go.plane);
  return (
    <div className={styles.window}>
      <m.svg viewBox="-560 -80 700 150" className={styles.plane} style={{ transform }}>
        <Plane />
      </m.svg>
    </div>
  );
}

/** Appears as the object comes close. */
function Shadow({ id, t }: { id: Lifting; t: MotionValue<number> }) {
  const { wide, tall } = art[id];
  // The dumbbell is down before the end: it still has to rock.
  const range = id === "dumbbell" ? ([0.25, 0.45] as const) : id === "phone" ? ([0, 0.7] as const) : ([0.7, 1] as const);
  const close = useTransform(t, (v) => part(v, range) ** 2);
  return (
    <m.div className="absolute" style={{ inset: `-${SPRITE_PAD}%`, opacity: close }}>
      <Picture wide={wide.effect.src} tall={tall.effect.src} loading="lazy" />
    </m.div>
  );
}

/** Everything in it hops when the dumbbell lands. */
function Jumping({ time, children }: { time: MotionValue<number>; children: ReactNode }) {
  return (
    <Moving t={time} by={go.jump}>
      {children}
    </Moving>
  );
}

/** The ball of the story ends its fall here. */
function Football({ time }: { time: MotionValue<number> }) {
  const { wide, tall } = art.football;
  return (
    <Place id="football" time={time}>
      <div className="absolute" style={{ inset: `-${SPRITE_PAD}%` }}>
        <Picture wide={wide.effect.src} tall={tall.effect.src} loading="lazy" />
      </div>
      <Moving t={time} by={go.jump}>
        <Picture {...sources("football")} loading="lazy" />
      </Moving>
    </Place>
  );
}

/** The two pictures of the laptop fold in different ways. `shape`: the lid, in % of the picture. */
const LIDS = [
  { only: "portrait:hidden", by: go.lidWide, back: go.lidBackWide, shape: "11.5,1.2 13,0 87,0 88.5,1.2 87.6,63.4 12.4,63.4" },
  { only: "landscape:hidden", by: go.lidTall, back: go.lidBackTall, shape: "1,14.5 2.2,12.6 59,1 61,2.4 68.5,53.4 11.5,72" },
];
function LidBack({ shape, className }: { shape: string; className: string }) {
  // One each: a gradient inside a hidden picture does not work in the others.
  const id = useId();
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={`absolute inset-0 size-full overflow-visible ${className}`}>
      <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0.25" stopColor="#b4bac4" />
        <stop offset="0.5" stopColor="#dde1e7" />
        <stop offset="0.75" stopColor="#bcc2cb" />
      </linearGradient>
      <polygon points={shape} fill={`url(#${id})`} stroke="#1e1a24" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Laptop({ time }: { time: MotionValue<number> }) {
  const t = useProgress(time, "laptop");
  const { wide, tall } = art.laptop;
  return (
    <Place id="laptop" time={time}>
      <Moving t={t} by={go.laptop}>
        <div className={`absolute inset-0 ${styles.keyboard}`}>
          <Picture {...sources("laptop")} loading="lazy" />
        </div>
        {LIDS.map(({ only, by, back, shape }) => (
          <Moving key={only} t={t} by={by} className={`${styles.lid} ${only}`}>
            <div className={`absolute inset-0 ${styles.lidShape}`}>
              <Picture {...sources("laptop")} loading="lazy" />
            </div>
            <Moving t={t} shown={back}>
              <LidBack shape={shape} className={styles.lit} />
              <LidBack shape={shape} className={`brightness-50 ${styles.night}`} />
            </Moving>
          </Moving>
        ))}
      </Moving>
      <Moving t={t} shown={go.screenLight}>
        <div className="absolute" style={{ inset: `-${SPRITE_PAD}%` }}>
          <Picture wide={wide.effect.src} tall={tall.effect.src} loading="lazy" />
        </div>
      </Moving>
    </Place>
  );
}

const CUBES = [
  { shape: styles.cubeLeft, by: go.cube(0) },
  { shape: styles.cubeRight, by: go.cube(1) },
  { shape: styles.cubeMiddle, by: go.cube(2) },
];
function Blocks({ time }: { time: MotionValue<number> }) {
  const t = useProgress(time, "blocks");
  return (
    <Place id="blocks" time={time}>
      {CUBES.map(({ shape, by }) => (
        <Moving key={shape} t={t} by={by} className={shape}>
          <Picture {...sources("blocks")} loading="lazy" />
        </Moving>
      ))}
    </Place>
  );
}

const TAPES = go.TAPES.map((_, i) => ({ by: go.tape(i), shown: go.tapeShown(i) }));
function Xray({ time }: { time: MotionValue<number> }) {
  const t = useProgress(time, "xray");
  return (
    <Place id="xray" time={time} className={styles.xray}>
      <Moving t={t} by={go.sheet} className={styles.sheet}>
        <Picture {...sources("xray")} loading="lazy" />
      </Moving>
      {TAPES.map((tape, i) => (
        <Moving key={i} t={t} {...tape} className={styles[`tape${i + 1}`]}>
          <Picture {...sources("xray")} loading="lazy" />
        </Moving>
      ))}
    </Place>
  );
}

function Frame({ time }: { time: MotionValue<number> }) {
  const t = useProgress(time, "frame");
  const { whole, head } = frameParts;
  return (
    <Place id="frame" time={time}>
      <Moving t={t} by={go.frame} className={styles.frame}>
        <div className={styles.frameWhole} style={{ "--whole": `${FRAME_WIDTH}%` } as CSSProperties}>
          <Picture {...whole} loading="lazy" />
        </div>
      </Moving>
      {/* It falls behind the head. */}
      <div className={`landscape:block hidden ${styles.frameWhole}`} style={{ "--whole": `${FRAME_WIDTH}%` } as CSSProperties}>
        <Picture wide={head.image} tall={head.image} wideOff={head.off} tallOff={head.off} loading="lazy" />
      </div>
    </Place>
  );
}

const TRAIL = Array.from({ length: go.TRAIL }, (_, i) => ({ by: go.trail(i), shown: go.trailShown(i) }));
const POOF = Array.from({ length: go.POOF }, (_, i) => go.poof(i));
function Hat({ time }: { time: MotionValue<number> }) {
  const t = useProgress(time, "wizard-hat");
  return (
    <Place id="wizard-hat" time={time}>
      <Shadow id="wizard-hat" t={t} />
      {TRAIL.map((star, i) => (
        <Moving key={i} t={t} {...star}>
          <Spark color={i % 3} />
        </Moving>
      ))}
      <Moving t={t} by={go.hat}>
        <Picture {...sources("wizard-hat")} loading="lazy" />
      </Moving>
      {POOF.map((by, i) => (
        <Moving key={i} t={t} by={by} shown={go.poofShown}>
          <Spark color={i % 3} />
        </Moving>
      ))}
    </Place>
  );
}

function Spark({ color }: { color: number }) {
  return (
    <svg viewBox="-10 -10 20 20" className={styles.spark} fill={["#ffe08a", "#fff6da", "#b9a4ff"][color]}>
      <path d="M0 -10Q1.3 -1.3 10 0Q1.3 1.3 0 10Q-1.3 1.3 -10 0Q-1.3 -1.3 0 -10Z" />
    </svg>
  );
}
