"use client";

import * as m from "motion/react-m";
import type { MotionValue } from "motion/react";
import { match } from "@/content/portfolio";
import { useLocale } from "@/lib/locale";

interface Props {
  /** Text of the clock, e.g. 87:12. */
  clock: MotionValue<string> | string;
  /** 0 before the goal, 1 after. */
  scored: MotionValue<number> | number;
  notScored: MotionValue<number> | number;
  flash?: MotionValue<number>;
  flashTransform?: MotionValue<string>;
}

/** The website of the story: a live match between two fictional teams. Fills its parent. */
export function MatchPage({ clock, scored, notScored, flash, flashTransform }: Props) {
  const locale = useLocale();
  return (
    <div className="absolute inset-0 flex flex-col overflow-hidden bg-[#0f3d2a] text-white">
      <div className="flex h-[9%] min-h-14 shrink-0 items-center justify-center gap-4 border-b-4 border-ink bg-[#0b2a4a] px-4 short:min-h-13 short:justify-start short:pl-48 portrait:h-auto portrait:pt-17 portrait:pb-3">
        <span className="text-xl font-bold sm:text-2xl short:text-base">{match.title[locale]}</span>
        <span className="flex items-center gap-2 rounded bg-[#c8281e] px-2 py-0.5 text-sm font-bold uppercase">
          <span className="size-2 rounded-full bg-white" />
          {match.live[locale]}
        </span>
      </div>

      <div className="relative grow overflow-hidden">
        <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full portrait:hidden" aria-hidden>
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x={i * 100} width="100" height="800" fill={i % 2 ? "#2c8a4b" : "#33984f"} />
          ))}
          <g fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="6">
            <rect x="40" y="40" width="1120" height="720" />
            <path d="M600 40V760M40 220H210V580H40M1160 220H990V580H1160" />
            <circle cx="600" cy="400" r="110" />
          </g>
          {HOME.map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="17" fill="#f6c945" stroke="#1e1a24" strokeWidth="4" />
          ))}
          {AWAY.map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="17" fill="#e9eef7" stroke="#1e1a24" strokeWidth="4" />
          ))}
        </svg>
        <TallPitch />

        <div className="absolute inset-x-0 top-[24%] flex justify-center px-3 portrait:inset-y-0 portrait:items-center">
          <div className="grid w-full max-w-3xl grid-cols-[1fr_auto_1fr] items-center gap-x-3 rounded-xl border-4 border-ink bg-[#0b2a4a] px-3 py-4 text-center sm:gap-x-6 sm:px-6">
            <span className="text-lg leading-tight font-bold sm:text-3xl">{match.home}</span>
            <span className="flex items-center gap-2 text-5xl font-extrabold tabular-nums sm:text-7xl">
              <span className="grid">
                <m.span className="col-start-1 row-start-1" style={{ opacity: notScored }}>
                  1
                </m.span>
                <m.span className="col-start-1 row-start-1" style={{ opacity: scored }}>
                  2
                </m.span>
              </span>
              <span className="text-3xl sm:text-5xl">-</span>
              <span>1</span>
            </span>
            <span className="text-lg leading-tight font-bold sm:text-3xl">{match.away}</span>
            <m.span className="col-span-3 mt-2 text-2xl font-bold text-[#f6c945] tabular-nums sm:text-3xl">{clock}</m.span>
          </div>
        </div>

        <ul className="absolute inset-x-0 bottom-[6%] mx-auto portrait:bottom-[11%] w-fit space-y-1 rounded-lg bg-[#0b2a4a]/90 px-5 py-3 text-base font-medium sm:text-lg short:hidden">
          {match.events.map((event) => (
            <li key={event.en}>{event[locale]}</li>
          ))}
          <m.li style={{ opacity: scored }}>{match.winner[locale]}</m.li>
        </ul>
      </div>

      {flash && (
        <m.div className="absolute inset-0 grid place-items-center bg-[#f6c945]" style={{ opacity: flash }}>
          <m.span
            className="text-[clamp(4.5rem,19vw,17rem)] portrait:text-[27vw] leading-none font-extrabold whitespace-nowrap text-ink"
            style={{ transform: flashTransform }}
          >
            {match.goal[locale]}
          </m.span>
        </m.div>
      )}
    </div>
  );
}

const HOME = [[90, 400], [260, 180], [240, 640], [430, 320], [450, 560], [700, 130], [850, 470]];
const AWAY = [[1110, 410], [960, 200], [980, 620], [780, 340], [760, 600], [560, 660], [330, 420]];

/** From goal to goal, top to bottom. In %, so the lines always follow the edges of the screen. */
function TallPitch() {
  return (
    <svg className="absolute inset-0 hidden size-full portrait:block" aria-hidden>
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={i} y={`${(i * 100) / 12}%`} width="100%" height="8.5%" fill={i % 2 ? "#2c8a4b" : "#33984f"} />
      ))}
      <g fill="none" stroke="#fff" strokeOpacity="0.75" strokeWidth="4">
        <rect x="4%" y="2.5%" width="92%" height="95%" />
        <line x1="4%" y1="50%" x2="96%" y2="50%" />
        <rect x="24%" y="2.5%" width="52%" height="14%" />
        <rect x="24%" y="83.5%" width="52%" height="14%" />
        <circle cx="50%" cy="50%" r="17%" />
      </g>
      {TALL_HOME.map(([x, y]) => (
        <circle key={y} cx={`${x}%`} cy={`${y}%`} r="1.4%" fill="#f6c945" stroke="#1e1a24" strokeWidth="3" />
      ))}
      {TALL_AWAY.map(([x, y]) => (
        <circle key={y} cx={`${x}%`} cy={`${y}%`} r="1.4%" fill="#e9eef7" stroke="#1e1a24" strokeWidth="3" />
      ))}
    </svg>
  );
}
const TALL_HOME = [[50, 6], [22, 21], [76, 20], [36, 33], [64, 32], [14, 66], [58, 71]];
const TALL_AWAY = [[50, 94], [13, 79], [87, 81], [84, 67], [38, 69], [80, 36], [20, 30]];
