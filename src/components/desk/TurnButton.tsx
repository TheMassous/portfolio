import { useEffect, useRef } from "react";
import { room, ui, type Locale } from "@/content/portfolio";
import styles from "./desk.module.css";

/** From this far away, in px, the button starts to clear up. */
const REACH = 340;

/** Turns to the other side of the room. Faint, so that it does not hide the room, and clearer as the mouse comes closer. */
export function TurnButton({ right, locale, onTurn }: { right: boolean; locale: Locale; onTurn: () => void }) {
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const el = button.current;
    if (!el) return;
    const follow = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      const box = el.getBoundingClientRect();
      const x = Math.max(box.left - event.clientX, 0, event.clientX - box.right);
      const y = Math.max(box.top - event.clientY, 0, event.clientY - box.bottom);
      el.style.setProperty("--near", Math.max(0, 1 - Math.hypot(x, y) / REACH).toFixed(3));
    };
    const leave = () => el.style.setProperty("--near", "0");
    // It has just changed sides, and the mouse has not.
    leave();
    window.addEventListener("pointermove", follow, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", follow);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [right]);

  return (
    <button
      ref={button}
      type="button"
      onClick={onTurn}
      data-turned={right || undefined}
      className={`${styles.turn} flex min-h-12 min-w-12 cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-paper px-3 py-2 font-bold text-paper focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-glow`}
    >
      <span>{(right ? ui.backToDesk : room.look)[locale]}</span>
      <svg viewBox="0 0 24 24" aria-hidden className="size-6 shrink-0 fill-none stroke-current" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 4l8 8-8 8" />
      </svg>
    </button>
  );
}
