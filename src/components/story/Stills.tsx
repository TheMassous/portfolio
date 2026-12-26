"use client";

import Image from "next/image";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { story } from "@/content/portfolio";
import { Plane } from "@/components/Plane";
import { useLocale } from "@/lib/locale";
import ballImage from "../../../public/story/ball.webp";
import { LAYOUT, isPortrait, perspective, polygon } from "./geometry";
import { MatchPage } from "./MatchPage";
import { CITIES, CitySign, RoadArt } from "./RoadArt";
import { PORTRAIT_ROAD, ROAD_END, ROAD_HEIGHT, ROAD_WIDTH, roadAt } from "./road";
import { ComputerScene, PitchScene, WebsiteScene, pitchPlane } from "./Scenes";
import { TopBar } from "./TopBar";
import styles from "./story.module.css";

const PAGE = { w: 480, h: 720 };
/** The glass of the computer in both pictures: the CSS picks one. */
const cut = (points: [number, number][]) => polygon(points.map(([x, y]) => `${x.toFixed(3)}% ${y.toFixed(3)}%`));
const GLASS = { "--glass": cut(LAYOUT.landscape.glass), "--tall-glass": cut(LAYOUT.portrait.glass) } as CSSProperties;

/** The story without movement, for people who ask for less of it. */
export function Stills({ onSkip, onHome }: { onSkip: () => void; onHome: () => void }) {
  const locale = useLocale();
  const frame = useRef<HTMLDivElement>(null);
  const page = useRef<HTMLDivElement>(null);

  // Put the match page on the computer screen.
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const observer = new ResizeObserver(() => {
      const corners = (isPortrait() ? LAYOUT.portrait : LAYOUT.landscape).screen.map(([x, y]) => ({
        x: (x / 100) * el.offsetWidth,
        y: (y / 100) * el.offsetHeight,
      }));
      if (page.current && el.offsetWidth) page.current.style.transform = perspective(PAGE.w, PAGE.h, corners);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const end = roadAt(ROAD_END);
  return (
    <div className={`bg-night ${styles.stills}`}>
      <Still text={story.computer[locale]}>
        <ComputerScene dark={0} glow={1} />
        <TopBar onSkip={onSkip} onHome={onHome} />
      </Still>
      <Still text={story.ball[locale]}>
        <PitchScene shadow={1} plane={pitchPlane(0.22)} still />
      </Still>
      <Still text={story.website[locale]}>
        <WebsiteScene still frameRef={frame}>
          <div className={styles.glass} style={GLASS}>
            <div ref={page} className="absolute top-0 left-0 origin-top-left" style={{ width: PAGE.w, height: PAGE.h }}>
              <MatchPage clock="88:04" scored={1} notScored={0} />
            </div>
          </div>
        </WebsiteScene>
      </Still>
      <div className={`px-4 py-16 sm:px-6 ${styles.stillRoad}`}>
        <div className={styles.stillRoadCaption}>
          <CaptionText>{story.road[locale]}</CaptionText>
        </div>
        <div className={`relative mt-6 ${styles.stillRoadArt}`} style={{ "--end": ROAD_END, "--units": PORTRAIT_ROAD.height } as CSSProperties}>
          <RoadArt className="w-full rounded-xl portrait:rounded-none">
            {CITIES.map((city) => (
              <CitySign key={city.name} {...city} />
            ))}
            <g transform="translate(2200 250) rotate(-7)">
              <Plane />
            </g>
          </RoadArt>
          <Image
            src={ballImage}
            alt=""
            unoptimized
            className="absolute"
            style={{
              width: `${(92 / ROAD_WIDTH) * 100}%`,
              left: `${((ROAD_END - 46) / ROAD_WIDTH) * 100}%`,
              top: `${((end.y - 100) / ROAD_HEIGHT) * 100}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
}

function Still({ text, children }: { text: string; children: ReactNode }) {
  return (
    <div className={styles.still}>
      {children}
      <div className={styles.caption}>
        <CaptionText>{text}</CaptionText>
      </div>
    </div>
  );
}

export function CaptionText({ children }: { children: string }) {
  return (
    <p className="w-fit rounded-xl border-2 border-ink bg-paper px-4 py-2.5 text-[clamp(1.125rem,2.1vw,1.875rem)] leading-snug font-bold text-pretty text-ink">
      {children}
    </p>
  );
}
