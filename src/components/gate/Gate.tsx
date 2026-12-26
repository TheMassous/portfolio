"use client";

import { LazyMotion, animate, domAnimation, useMotionValue, useReducedMotion, type MotionStyle } from "motion/react";
import * as m from "motion/react-m";
import Image, { getImageProps, type StaticImageData } from "next/image";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { rooms } from "@/components/desk/art";
import deskStyles from "@/components/desk/desk.module.css";
import { ComputerScene } from "@/components/story/Scenes";
import { gate, profile } from "@/content/portfolio";
import { useLocale } from "@/lib/locale";
import { usePointerDrift } from "@/lib/pointer";
import deskWide from "../../../public/desk/desk-full.webp";
import deskTall from "../../../public/desk_mobile/desk-full.webp";
import ballImage from "../../../public/story/ball.webp";
import deskTallSoft from "./assets/desk-tall.webp";
import deskWideSoft from "./assets/desk-wide.webp";
import storyTallSoft from "./assets/story-tall.webp";
import storyWideSoft from "./assets/story-wide.webp";
import styles from "./gate.module.css";

export type Side = "story" | "desk";

/** Where the seam stands, from 0 (the desk fills the screen) to 1 (the story does). A little past the edges, because it leans. */
const SEAM = { story: 1.14, desk: -0.14, rest: 0.5 };
/** How far the seam makes room for the side being looked at. */
const LEAN = 0.09;
/** Dragging the ball this far from the middle chooses a side. */
const DRAGGED = 0.17;

const ARROWS: Record<string, Side | undefined> = { ArrowLeft: "story", ArrowUp: "story", ArrowRight: "desk", ArrowDown: "desk" };

const soft = { type: "spring", stiffness: 90, damping: 20 } as const;
const opening = { duration: 0.95, ease: [0.7, 0, 0.2, 1] } as const;

interface Props {
  /** Where the visitor comes from: that side closes back to the middle. Nothing on arrival. */
  from: Side | null;
  /** A side is chosen: put the page in place underneath. */
  onChoose: (side: Side) => void;
  /** The chosen side fills the screen, and starts to fade into the page. */
  onReveal: () => void;
  /** Nothing is left of the first page. */
  onGone: (side: Side) => void;
}

const focusSide = (root: HTMLElement | null, side: Side) =>
  root?.querySelector<HTMLElement>(`button[data-side="${side}"]`)?.focus({ preventScroll: true });

/** The first page: the same room at six and today, with the ball between the two. */
export function Gate({ from, onChoose, onReveal, onGone }: Props) {
  const locale = useLocale();
  const still = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);

  const seam = useMotionValue(from ? SEAM[from] : SEAM.rest);
  /** How sharp and lit each side is, from 0 to 1. */
  const story = useMotionValue(from === "story" ? 1 : 0);
  const desk = useMotionValue(from === "desk" ? 1 : 0);
  const shown = useMotionValue(1);

  const [side, setSide] = useState<Side | null>(null);
  const [chosen, setChosen] = useState<Side | null>(null);
  /** The visitor has moved: the page stops showing itself around. */
  const touched = useRef(false);
  const leaving = useRef(false);
  const dragging = useRef(false);
  const drift = usePointerDrift(chosen === null);

  const look = useCallback(
    (next: Side | null, lean = LEAN) => {
      if (leaving.current || dragging.current) return;
      setSide(next);
      animate(story, next === "story" ? 1 : 0, { duration: 0.45 });
      animate(desk, next === "desk" ? 1 : 0, { duration: 0.45 });
      const target = SEAM.rest + (next === "story" ? lean : next === "desk" ? -lean : 0);
      if (still) seam.set(target);
      else animate(seam, target, soft);
    },
    [still, seam, story, desk],
  );

  // On arrival, each side comes into focus once, to show that there are two.
  useEffect(() => {
    if (from) focusSide(root.current, from);
    if (still && !from) return;
    const steps: [number, Side | null][] = from ? [[120, null]] : [[700, "story"], [1900, "desk"], [3100, null]];
    const timers = steps.map(([delay, next]) =>
      setTimeout(() => {
        if (!touched.current) look(next, 0.045);
      }, delay),
    );
    return () => timers.forEach(clearTimeout);
  }, [from, still, look]);

  function point(next: Side | null) {
    touched.current = true;
    if (next !== side) look(next);
  }

  async function choose(next: Side) {
    if (leaving.current) return;
    look(next);
    leaving.current = true;
    touched.current = true;
    setChosen(next);
    onChoose(next);
    if (!still) await animate(seam, SEAM[next], opening);
    // The picture of the desk stays until the real one can take over.
    if (next === "desk") await pictures("#desk img", 2500);
    onReveal();
    await animate(shown, 0, { duration: 0.45, ease: "easeInOut" });
    onGone(next);
  }

  function onKeyDown(event: KeyboardEvent) {
    const next = ARROWS[event.key];
    if (!next) return;
    event.preventDefault();
    focusSide(root.current, next);
  }

  function drag(event: PointerEvent<HTMLDivElement>) {
    const box = root.current?.getBoundingClientRect();
    if (!dragging.current || !box) return;
    const portrait = box.height > box.width;
    const at = portrait ? (event.clientY - box.y) / box.height : (event.clientX - box.x) / box.width;
    const next = Math.min(0.9, Math.max(0.1, at));
    seam.set(next);
    story.set(Math.min(1, Math.max(0, (next - SEAM.rest) / DRAGGED)));
    desk.set(Math.min(1, Math.max(0, (SEAM.rest - next) / DRAGGED)));
    setSide(next > SEAM.rest + 0.03 ? "story" : next < SEAM.rest - 0.03 ? "desk" : null);
  }

  function drop(event: PointerEvent<HTMLDivElement>) {
    if (!dragging.current) return;
    dragging.current = false;
    const away = seam.get() - SEAM.rest;
    if (event.type === "pointerup" && Math.abs(away) >= DRAGGED) choose(away > 0 ? "story" : "desk");
    else look(null);
  }

  return (
    <LazyMotion features={domAnimation} strict>
      <m.div
        data-gate={chosen ? "leaving" : "open"}
        className="fixed inset-0 z-50 overflow-hidden bg-night text-paper select-none data-[gate=leaving]:pointer-events-none"
        style={{ opacity: shown }}
        onKeyDown={onKeyDown}
        onPointerLeave={() => point(null)}
      >
        <m.section
          ref={root}
          aria-labelledby="gate-name"
          className={styles.stage}
          style={{ "--seam": seam, "--story": story, "--desk": desk, "--dx": drift.x, "--dy": drift.y } as MotionStyle}
        >
          <div className="absolute inset-0">
            <div aria-hidden className={`${styles.scene} ${styles.storyScene}`}>
              <ComputerScene dark={0} glow={story}>
                <Soft wide={storyWideSoft} tall={storyTallSoft} className={styles.storySoft} />
              </ComputerScene>
            </div>
            <Choice id="story" onLook={() => point("story")} onChoose={() => choose("story")} />
          </div>

          <div className={styles.door}>
            <div aria-hidden className={styles.doorShadow} />
            <div className={styles.doorway}>
              <div className={styles.upright}>
                <div aria-hidden className={`${styles.scene} ${styles.deskScene}`}>
                  <div className={deskStyles.room}>
                    <picture>
                      <source media="(orientation: portrait)" srcSet={rooms.tall.backdrop.src} />
                      <img src={rooms.wide.backdrop.src} alt="" className={deskStyles.backdrop} />
                    </picture>
                    <DeskPicture />
                    <Soft wide={deskWideSoft} tall={deskTallSoft} className={`${styles.deskSoft} ${deskStyles.base}`} />
                  </div>
                </div>
                <Choice id="desk" onLook={() => point("desk")} onChoose={() => choose("desk")} />
              </div>
              <div aria-hidden className={styles.jamb} />
            </div>
          </div>

          {/* The words of the two buttons, outside the leaning door to stay crisp. */}
          <div aria-hidden className={styles.furniture}>
            <Label id="story" active={side === "story"} title={gate.story[locale]} text={gate.storyText[locale]} action={gate.storyAction[locale]} />
            <Label id="desk" active={side === "desk"} title={gate.desk[locale]} text={gate.deskText[locale]} action={gate.deskAction[locale]} />
          </div>

          <div className={styles.furniture}>
            <div className={styles.title}>
              <h1 id="gate-name" aria-label={profile.name} className={styles.name}>
                {profile.name.split(" ").map((word) => (
                  <span key={word} aria-hidden>
                    {word}
                  </span>
                ))}
              </h1>
            </div>
            <p className={styles.role}>{profile.role[locale]}</p>
            <p className={styles.question}>{gate.question[locale]}</p>
            <LanguageSwitch className="absolute top-3 right-3 short:top-1 short:right-2" />
          </div>

          {/* A bonus for the mouse and the finger: the two buttons do the same. */}
          <div
            aria-hidden
            data-ball
            className={styles.handle}
            onPointerDown={(event) => {
              if (leaving.current || event.button !== 0) return;
              touched.current = true;
              dragging.current = true;
              seam.stop();
              story.stop();
              desk.stop();
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={drag}
            onPointerUp={drop}
            onPointerCancel={drop}
          >
            <Chevron className={styles.before} active={side === "story"} />
            <span className={styles.ball}>
              <Image src={ballImage} alt="" unoptimized loading="eager" draggable={false} className="size-full" />
            </span>
            <Chevron className={styles.after} active={side === "desk"} />
          </div>
        </m.section>
      </m.div>
    </LazyMotion>
  );
}

/** One side of the page: all of it is the button. */
function Choice({ id, onLook, onChoose }: { id: Side; onLook: () => void; onChoose: () => void }) {
  return (
    <button
      type="button"
      data-side={id}
      aria-labelledby={`gate-${id}`}
      aria-describedby={`gate-${id}-text`}
      className={styles.choice}
      onClick={onChoose}
      onPointerMove={(event) => event.pointerType === "mouse" && onLook()}
      onFocus={(event) => event.currentTarget.matches(":focus-visible") && onLook()}
    />
  );
}

function Label({ id, active, title, text, action }: { id: Side; active: boolean; title: string; text: string; action: string }) {
  return (
    <div data-label={id} data-active={active || undefined} className={styles.label}>
      <div>
        <p id={`gate-${id}`} className={styles.choiceTitle}>
          {title}
        </p>
        <p id={`gate-${id}-text`} className={styles.choiceText}>
          {text}
        </p>
      </div>
      <p className={styles.action}>
        <Arrow />
        <span>{action}</span>
      </p>
    </div>
  );
}

const Arrow = () => (
  <svg viewBox="0 0 24 24" className={styles.arrow} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12h16M13 5l7 7-7 7" />
  </svg>
);

const Chevron = ({ className, active }: { className: string; active: boolean }) => (
  <svg viewBox="0 0 24 24" data-active={active || undefined} className={`${styles.chevron} ${className}`} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 4l8 8-8 8" />
  </svg>
);

/** The same picture out of focus, on top of the sharp one. */
function Soft({ wide, tall, className }: { wide: StaticImageData; tall: StaticImageData; className: string }) {
  return (
    <picture>
      <source media="(orientation: portrait)" srcSet={tall.src} />
      <img src={wide.src} alt="" draggable={false} className={`absolute inset-0 size-full ${className}`} />
    </picture>
  );
}

function DeskPicture() {
  const common = { alt: "", sizes: "100vw", quality: 85, loading: "eager", fetchPriority: "high" } as const;
  const { props } = getImageProps({ ...common, src: deskWide });
  const { props: tall } = getImageProps({ ...common, src: deskTall });
  return (
    <picture>
      <source media="(orientation: portrait)" srcSet={tall.srcSet} sizes="100vw" />
      <img {...props} alt="" draggable={false} className={`absolute inset-0 size-full ${deskStyles.base}`} />
    </picture>
  );
}

/** Waits for pictures that are on their way, but not forever. */
async function pictures(selector: string, limit: number) {
  const end = performance.now() + limit;
  const waiting = () => [...document.querySelectorAll<HTMLImageElement>(selector)].some((img) => !img.complete && img.offsetWidth > 0);
  while (waiting() && performance.now() < end) await new Promise((done) => setTimeout(done, 60));
}
