"use client";

import {
  animate,
  useIsPresent,
  useMotionValue,
  usePresence,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";
import * as m from "motion/react-m";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { projects, text as say, ui, type Locale, type Project, type ProjectId } from "@/content/portfolio";
import { usePointerDrift } from "@/lib/pointer";
import type { ObjectId } from "@/components/desk/art";
import { type Box, boxOf, centreBox, clamp, ease, mix, part, startBox } from "./intro";
import { ProjectDetails } from "./ProjectDetails";
import { scenes } from "./scenes";
import styles from "./project.module.css";

interface Props {
  project: Project;
  locale: Locale;
  /** The object on the desk that the page grows out of, and goes back into. */
  object: ObjectId;
  onClose: () => void;
  /** Goes straight to another project. */
  onProject: (id: ProjectId, way: Way) => void;
  /** The button that led here from another project: it keeps the focus. */
  way?: Way;
}

export type Way = "previous" | "next";

/**
 * The details of a project, on the whole screen. Its object leaves the desk,
 * plays its scene, then takes its place beside the text. Everything is a
 * function of `time` (seconds) and `leaving` (0 to 1), so a tap can fast-forward.
 */
export function ProjectPage({ project, locale, object: objectId, onClose, onProject, way }: Props) {
  const { Scene, aspect, night: nightColor, halo: haloColor, region, times } = scenes[project.id];
  const dialog = useRef<HTMLDialogElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const time = useMotionValue(0);
  const leaving = useMotionValue(0);
  const boxes = useMotionValue<{ object: Box; centre: Box; slot: Box } | null>(null);
  const [settled, setSettled] = useState(false);
  const [present, remove] = usePresence();

  const measure = useCallback(() => {
    const at = slot.current?.getBoundingClientRect();
    if (!at) return;
    const object = document.querySelector(`#desk [data-object="${objectId}"]`)?.getBoundingClientRect();
    boxes.set({
      object: object ? startBox(boxOf(object), region(objectId), aspect) : boxOf(at),
      centre: centreBox(aspect),
      slot: boxOf(at),
    });
  }, [aspect, boxes, objectId, region]);

  // The browser may force-close a dialog (second Escape): keep React in step.
  // Before the effect that closes the dialog, so that it stops listening first:
  // otherwise a page that makes way for another one would close that one too.
  useLayoutEffect(() => {
    const el = dialog.current;
    if (!el || !present) return;
    const sync = () => {
      if (!el.open) onClose();
    };
    el.addEventListener("close", sync);
    return () => el.removeEventListener("close", sync);
  }, [onClose, present]);

  useLayoutEffect(() => {
    const el = dialog.current;
    if (!el) return;
    el.showModal();
    if (way) el.querySelector<HTMLElement>(`[data-way="${way}"]`)?.focus();
    measure();
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("resize", measure);
      el.close();
    };
  }, [measure, way]);

  // In: play the scene.
  useEffect(() => {
    const controls = animate(time, times.end, {
      duration: still ? 0 : times.end,
      ease: "linear",
      onComplete: () => setSettled(true),
    });
    return () => controls.stop();
  }, [still, time, times]);

  // Out: back to the desk.
  useEffect(() => {
    if (present) {
      // Opened again before it was gone.
      leaving.set(0);
      return;
    }
    measure();
    const controls = animate(leaving, 1, { duration: still ? 0.15 : 0.45, ease: "linear", onComplete: remove });
    return () => controls.stop();
  }, [present, leaving, measure, remove, still]);

  const skip = () => {
    if (settled || !present) return;
    animate(time, times.end, { duration: 0.25, ease: "easeOut", onComplete: () => setSettled(true) });
  };

  /** Where the film is on the screen. */
  const film = useTransform(() => {
    const now = time.get();
    const out = leaving.get();
    const b = boxes.get();
    if (!b || still) return b?.slot ?? null;
    const middle = mix(b.object, b.centre, ease(part(now, times.fly)));
    return mix(mix(middle, b.slot, ease(part(now, times.settle))), b.object, ease(out));
  });
  const transform = useTransform(() => {
    const box = film.get();
    const b = boxes.get();
    if (!b || !box) return "none";
    const { x, y, w, h } = b.slot;
    return `translate(${box.x - x}px, ${box.y - y}px) scale(${box.w / w}, ${box.h / h})`;
  });
  // Once in its place, the scene leans towards the mouse, and its light follows a little.
  const drift = usePointerDrift(settled && present);
  const lean = useTransform(() => {
    const strength = clamp(1 - leaving.get() * 3);
    const [x, y] = [drift.x.get() * strength, drift.y.get() * strength];
    return x || y ? `perspective(1100px) rotateX(${-3.5 * y}deg) rotateY(${5 * x}deg)` : "none";
  });
  const halo = useTransform(() => {
    const box = film.get();
    const [x, y] = [drift.x.get() * 26, drift.y.get() * 18];
    return box ? `translate(${box.x + box.w / 2 - 50 + x}px, ${box.y + box.h / 2 - 50 + y}px) scale(${(box.h * 1.7) / 100})` : "none";
  });
  const light = useTransform(() => {
    const now = time.get();
    const out = leaving.get();
    return part(now, times.light) * clamp(1 - out * 2);
  });
  const night = useTransform(() => {
    const now = time.get();
    const out = leaving.get();
    return part(now, [0, 0.35]) * (1 - out);
  });
  const text = useTransform(() => {
    const now = time.get();
    const out = leaving.get();
    return part(now, times.text) * clamp(1 - out * 3);
  });
  const textMove = useTransform(time, (now) => `translateY(${still ? 0 : 24 * (1 - ease(part(now, times.text)))}px)`);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="project-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onPointerDown={skip}
      style={{ "--night": nightColor, "--halo": haloColor, "--aspect": aspect } as CSSProperties}
      className="fixed inset-0 m-0 size-full max-h-none max-w-none overflow-hidden bg-transparent text-paper backdrop:bg-transparent"
    >
      <m.div className={styles.night} style={{ opacity: night }} />
      <m.div className={styles.halo} style={{ opacity: light, transform: halo }} />
      {/* First, so that the dialog gives it the focus. */}
      <CloseButton label={ui.backToDesk[locale]} onClose={onClose} opacity={night} />
      <Neighbours project={project} locale={locale} onProject={onProject} opacity={night} />
      <div className={styles.page} data-settled={settled && present}>
        <div className={styles.viewer}>
          <div ref={slot} className={styles.slot}>
            <m.div className="absolute inset-0" style={{ transform: lean }}>
              <m.div className="absolute inset-0 origin-top-left" style={{ transform }}>
                <Scene time={time} leaving={leaving} locale={locale} object={objectId} />
              </m.div>
            </m.div>
          </div>
        </div>
        <m.div className={styles.text} style={{ opacity: text, transform: textMove }}>
          <ProjectDetails project={project} locale={locale} />
        </m.div>
      </div>
    </dialog>
  );
}

function CloseButton({ label, onClose, opacity }: { label: string; onClose: () => void; opacity: MotionValue<number> }) {
  const present = useIsPresent();
  return (
    <m.button
      type="button"
      onClick={onClose}
      disabled={!present}
      style={{ opacity }}
      className="absolute top-3 left-3 z-10 flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border-2 border-ink bg-paper pr-4 pl-3 font-bold text-ink hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-glow sm:top-5 sm:left-5 short:top-2 short:left-2"
    >
      <svg viewBox="0 0 24 24" aria-hidden className="size-5 fill-none stroke-current" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 12H5M11 5l-7 7 7 7" />
      </svg>
      {label}
    </m.button>
  );
}

/** To the projects before and after this one: arrows only on small screens. */
function Neighbours({ project, locale, onProject, opacity }: Pick<Props, "project" | "locale" | "onProject"> & { opacity: MotionValue<number> }) {
  const present = useIsPresent();
  const i = projects.indexOf(project);
  const ways = [
    { way: "previous", to: projects[(i + projects.length - 1) % projects.length], arrow: "M15 5l-7 7 7 7" },
    { way: "next", to: projects[(i + 1) % projects.length], arrow: "M9 5l7 7-7 7" },
  ] as const;
  return (
    <m.nav
      aria-label={ui.otherProjects[locale]}
      style={{ opacity }}
      className="absolute top-3 right-3 z-10 flex gap-2 sm:top-5 sm:right-7 short:top-2 short:right-5"
    >
      {ways.map(({ way, to, arrow }) => (
        <button
          key={way}
          type="button"
          data-way={way}
          disabled={!present}
          onClick={() => onProject(to.id, way)}
          aria-label={`${ui[way][locale]}${locale === "fr" ? " " : ""}: ${say(to.name, locale)}`}
          title={say(to.name, locale)}
          className={`flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-paper/50 bg-ink/80 font-bold text-paper hover:border-paper hover:bg-ink focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-glow ${way === "next" ? "flex-row-reverse sm:pr-3 sm:pl-4" : "sm:pr-4 sm:pl-3"}`}
        >
          <svg viewBox="0 0 24 24" aria-hidden className="size-5 fill-none stroke-current" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round">
            <path d={arrow} />
          </svg>
          <span className="max-sm:hidden">{ui[way][locale]}</span>
        </button>
      ))}
    </m.nav>
  );
}
