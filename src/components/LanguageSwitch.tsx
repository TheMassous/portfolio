"use client";

import { locales, ui } from "@/content/portfolio";
import { setLocale, useLocale } from "@/lib/locale";

export function LanguageSwitch({ className = "" }: { className?: string }) {
  const locale = useLocale();
  return (
    <div role="group" aria-label={ui.language[locale]} className={`flex rounded-lg bg-night/80 ${className}`}>
      {locales.map((code) => (
        <button
          key={code}
          type="button"
          lang={code}
          aria-label={code === "fr" ? "Français" : "English"}
          aria-pressed={locale === code}
          onClick={() => setLocale(code)}
          className="size-11 cursor-pointer rounded-lg text-sm font-bold text-paper/80 uppercase hover:text-paper focus-visible:outline-3 focus-visible:outline-glow aria-pressed:bg-paper aria-pressed:text-ink"
        >
          {code}
        </button>
      ))}
    </div>
  );
}
