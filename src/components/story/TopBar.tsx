"use client";

import type { Ref } from "react";
import { HomeButton } from "@/components/HomeButton";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { profile, ui } from "@/content/portfolio";
import { useLocale } from "@/lib/locale";

/** Lines up with the header of the desk, so one turns into the other. */
export function TopBar({ onSkip, onHome, skipRef }: { onSkip: () => void; onHome: () => void; skipRef?: Ref<HTMLButtonElement> }) {
  const locale = useLocale();
  return (
    <div className="absolute inset-x-3 top-3 flex items-center gap-2 short:inset-x-2 short:top-1">
      <p className="mr-auto hidden rounded-lg bg-night/80 px-3 py-1.5 text-xl font-bold min-[30rem]:block">{profile.name}</p>
      <button
        ref={skipRef}
        type="button"
        onClick={onSkip}
        className="mr-auto min-h-11 cursor-pointer rounded-lg border-2 border-ink bg-paper px-4 font-bold text-ink hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-glow min-[30rem]:mr-0"
      >
        {ui.skipStory[locale]}
      </button>
      <HomeButton onClick={onHome} />
      <LanguageSwitch />
    </div>
  );
}
