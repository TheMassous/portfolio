"use client";

import { useReducedMotion, useSpring } from "motion/react";
import { useEffect } from "react";

const soft = { stiffness: 70, damping: 20, mass: 0.8 };

/**
 * Where the mouse is, following it softly: `x` and `y` go from -1 to 1 across
 * the window, and `on` from 0 to 1. All go back to 0 when the mouse leaves or
 * `enabled` is false. Nothing moves on touch screens or with "reduced motion".
 */
export function usePointerDrift(enabled: boolean) {
  const x = useSpring(0, soft);
  const y = useSpring(0, soft);
  const on = useSpring(0, soft);
  const still = useReducedMotion();

  useEffect(() => {
    if (!enabled || still) return;
    const rest = () => {
      x.set(0);
      y.set(0);
      on.set(0);
    };
    const follow = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      x.set((event.clientX / window.innerWidth) * 2 - 1);
      y.set((event.clientY / window.innerHeight) * 2 - 1);
      on.set(1);
    };
    window.addEventListener("pointermove", follow, { passive: true });
    document.documentElement.addEventListener("pointerleave", rest);
    return () => {
      window.removeEventListener("pointermove", follow);
      document.documentElement.removeEventListener("pointerleave", rest);
      rest();
    };
  }, [enabled, still, x, y, on]);

  return { x, y, on };
}
