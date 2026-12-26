"use client";

import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import { useLocale } from "@/lib/locale";
import { Background } from "./Background";
import { Contact } from "./Contact";
import { NavBar } from "./NavBar";
import { Pitch } from "./Pitch";
import { Toolbox } from "./Toolbox";

/** Everything under the desk: the night ends on the pitch, and the sun is up by the time of the contact. */
export function After({ onDesk, onHome, onRestart }: { onDesk: () => void; onHome: () => void; onRestart: () => void }) {
  const locale = useLocale();
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div className="relative">
          <NavBar locale={locale} onDesk={onDesk} onHome={onHome} />
          <Pitch locale={locale} />
          <Toolbox locale={locale} />
          <Background locale={locale} />
          <Contact locale={locale} onRestart={onRestart} />
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}
