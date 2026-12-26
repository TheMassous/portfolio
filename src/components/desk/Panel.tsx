"use client";

import * as m from "motion/react-m";
import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";

interface Props {
  title: string;
  closeLabel: string;
  /** Centre of the object it grows out of, in viewport pixels. */
  origin: { x: number; y: number };
  onClose: () => void;
  /** For pictures, which need more room than text. */
  wide?: boolean;
  children: ReactNode;
}

/**
 * A native modal <dialog>: the browser keeps focus inside and the page behind
 * inert. It fills the screen; the visible sheet is the panel inside it.
 */
export function Panel({ title, closeLabel, origin, onClose, wide, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const sheet = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = dialog.current;
    if (!el) return;
    el.showModal();
    // Close before the node goes away, or the page would stay inert in some browsers.
    return () => el.close();
  }, []);

  // Scaling around the object's centre makes the panel grow out of it, and
  // shrink back into it. offsetLeft/Top ignore transforms, so this is exact.
  useLayoutEffect(() => {
    const el = sheet.current;
    if (!el) return;
    el.style.setProperty("--ox", `${origin.x - el.offsetLeft}px`);
    el.style.setProperty("--oy", `${origin.y - el.offsetTop}px`);
  }, [origin]);

  // The browser may force-close a dialog (second Escape): keep React in step.
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const sync = () => {
      if (!el.open) onClose();
    };
    el.addEventListener("close", sync);
    return () => el.removeEventListener("close", sync);
  }, [onClose]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="panel-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="fixed inset-0 m-0 flex size-full max-h-none max-w-none items-end justify-center overflow-hidden bg-transparent text-ink backdrop:bg-transparent sm:items-center sm:p-4"
    >
      <m.div
        data-backdrop
        className="absolute inset-0 bg-night/75"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.22 }}
      />
      <m.div
        ref={sheet}
        style={{ transformOrigin: "var(--ox, 50%) var(--oy, 50%)" }}
        initial={{ opacity: 0, scale: 0.06 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.06, transition: { duration: 0.22, ease: [0.5, 0, 0.8, 0.4] } }}
        transition={{ type: "spring", stiffness: 260, damping: 27, opacity: { duration: 0.15 } }}
        className={`relative flex max-h-[86svh] w-full flex-col rounded-t-2xl border-2 border-ink bg-paper sm:max-h-full sm:rounded-2xl ${wide ? "sm:max-w-3xl" : "sm:max-w-xl"}`}
      >
        <header className="flex items-start gap-3 border-b-2 border-ink/15 py-3 pr-3 pl-5 sm:pl-7">
          <h2 id="panel-title" className="grow py-1.5 text-xl leading-tight font-bold text-balance sm:text-2xl">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full hover:bg-ink/10 focus-visible:outline-3 focus-visible:outline-ember"
          >
            <svg viewBox="0 0 24 24" aria-hidden className="size-6 stroke-current" strokeWidth="2.5" strokeLinecap="round">
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
        </header>
        <div
          role="region"
          aria-labelledby="panel-title"
          tabIndex={0}
          className="overflow-y-auto overscroll-contain rounded-b-2xl px-5 pt-4 pb-[max(1.75rem,env(safe-area-inset-bottom))] -outline-offset-3 focus-visible:outline-3 focus-visible:outline-ember sm:px-7"
        >
          {children}
        </div>
      </m.div>
    </dialog>
  );
}
