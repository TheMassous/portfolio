"use client";

import { gate } from "@/content/portfolio";
import { useLocale } from "@/lib/locale";

/** Back to the first page. The word shows when there is room for it. */
export function HomeButton({ onClick, className = "" }: { onClick: () => void; className?: string }) {
  const locale = useLocale();
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={gate.home[locale]}
      className={`flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-night/80 text-sm font-bold text-paper/80 hover:text-paper focus-visible:outline-3 focus-visible:outline-glow md:px-3 ${className}`}
    >
      <svg viewBox="0 0 24 24" aria-hidden className="size-5 fill-none stroke-current" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 11.5L12 4l9 7.5M5.5 9.5V20h13V9.5M10 20v-6h4v6" />
      </svg>
      <span className="max-md:hidden">{gate.home[locale]}</span>
    </button>
  );
}
