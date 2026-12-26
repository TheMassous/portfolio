import { useEffect, useState } from "react";
import { HomeButton } from "@/components/HomeButton";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { after, type Locale } from "@/content/portfolio";
import { goToSection, sections, type SectionId } from "./sections";

const item =
  "min-h-11 cursor-pointer rounded-lg px-3 text-sm font-bold text-paper/80 hover:text-paper focus-visible:outline-3 focus-visible:outline-glow aria-[current]:bg-paper aria-[current]:text-ink";

/** Follows the page from the end of the desk to the end. Small screens keep the essentials. */
export function NavBar({ locale, onDesk, onHome }: { locale: Locale; onDesk: () => void; onHome: () => void }) {
  const [current, setCurrent] = useState<SectionId>();

  useEffect(() => {
    // The section in the middle of the screen.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) if (isIntersecting) setCurrent(target.id as SectionId);
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    for (const id of sections) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, []);

  return (
    <div className="pointer-events-none sticky top-0 z-30 h-0">
      <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2 short:top-1 *:pointer-events-auto">
        <nav aria-label={after.nav[locale]} className="flex rounded-lg bg-night/90">
          <button type="button" onClick={onDesk} className={`${item} flex items-center gap-1.5`}>
            <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-none stroke-current" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 20V5M6 11l6-6 6 6" />
            </svg>
            {after.desk[locale]}
          </button>
          {sections.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => goToSection(id)}
              aria-current={current === id ? "true" : undefined}
              className={`${item} ${id === "contact" ? "" : "max-md:hidden"}`}
            >
              {after[id][locale]}
            </button>
          ))}
        </nav>
        <div className="flex gap-2">
          <HomeButton onClick={onHome} />
          <LanguageSwitch />
        </div>
      </div>
    </div>
  );
}
