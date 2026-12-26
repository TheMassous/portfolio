"use client";

import {
  LazyMotion,
  domAnimation,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import * as m from "motion/react-m";
import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type Ref } from "react";
import { story, ui } from "@/content/portfolio";
import { Plane } from "@/components/Plane";
import { useLocale } from "@/lib/locale";
import ballImage from "../../../public/story/ball.webp";
import { BallArt } from "./BallArt";
import { ballAt, measure, perspective, planeAt, roadCamera, zoomAt, type Geometry } from "./geometry";
import { MatchPage } from "./MatchPage";
import { CITIES, CitySign, RoadArt } from "./RoadArt";
import { ComputerScene, PitchScene, WebsiteScene, pitchPlane } from "./Scenes";
import { CaptionText, Stills } from "./Stills";
import { CAPTIONS, T, clamp, part } from "./timeline";
import { TopBar } from "./TopBar";
import styles from "./story.module.css";

const SPRITE = 96;
/** Seconds on the clock when the page fills the screen, and when it leaves. */
const CLOCK = [87 * 60 + 5, 88 * 60 + 25];

interface Props {
  onSkip: () => void;
  /** Back to the first page. */
  onHome: () => void;
  skipRef: Ref<HTMLButtonElement>;
  /** Finds the football of the desk, where the ball lands. */
  landingTarget: () => Element | null;
  /** The desk is ready: the story is over and lets it through. */
  over: boolean;
  /** Told how far the story is, in screen heights. */
  progress: MotionValue<number>;
}

export function Story({ onSkip, onHome, skipRef, landingTarget, over, progress }: Props) {
  const locale = useLocale();
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const geometry = useMotionValue<Geometry | null>(null);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const u = useTransform(scrollYProgress, (p) => p * T.end);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const observer = new ResizeObserver(() => geometry.set(measure(el, landingTarget())));
    observer.observe(el);
    return () => observer.disconnect();
  }, [geometry, landingTarget]);

  // Each scene's picture is requested during the scene before it. The desk's
  // pictures are lazy, so the browser fetches them during the road.
  const [loaded, setLoaded] = useState(0);
  const [onMatch, setOnMatch] = useState(false);
  const [barGone, setBarGone] = useState(false);
  const follow = (value: number) => {
    progress.set(value);
    setLoaded((n) => Math.max(n, value >= T.toPitch[0] ? 2 : 1));
    setBarGone(value >= T.barOut[1]);
    setOnMatch(value > T.swap && value < T.toRoad[1]);
  };
  useMotionValueEvent(u, "change", follow);
  useEffect(() => {
    // Let the first picture go first.
    const timer = setTimeout(() => setLoaded((n) => Math.max(n, 1)), 300);
    return () => clearTimeout(timer);
  }, []);

  /** A CSS value computed from the scroll and the measurements. */
  const useStage = (compute: (u: number, g: Geometry) => string) =>
    useTransform(() => {
      const g = geometry.get();
      const now = u.get();
      return g ? compute(now, g) : "none";
    });
  const useShown = (compute: (u: number) => number) => useTransform(u, compute);

  const night = useShown((v) => 1 - part(v, T.roadOut));
  const dark = useShown((v) => 0.5 * (1 - part(v, T.glow)));
  const glow = useShown((v) => part(v, T.glow));
  const computer = useShown((v) => (v < T.toPitch[1] ? 1 : 0));
  const pitch = useShown((v) => (v < T.swap ? part(v, T.toPitch) : 0));
  const website = useShown((v) => (v < T.swap ? 0 : 1 - part(v, [T.zoom[1] - 0.05, T.zoom[1]])));
  const page = useShown((v) => (v < T.swap || v >= T.toRoad[1] ? 0 : 1));
  const road = useShown((v) => part(v, T.toRoad) * (1 - part(v, T.roadOut)));
  const bar = useShown((v) => 1 - part(v, T.barOut));
  // Again once the ball has landed: there is more to come.
  const hint = useShown((v) =>
    v < T.fall[0] ? 1 - part(v, [0.05, 0.3]) : part(v, [T.fall[1] - 0.1, T.fall[1]]) * (1 - part(v, [T.ready - 0.6, T.ready - 0.4])),
  );

  const shadow = useShown((v) => 1 - part(v, [T.kick[0], T.kick[0] + 0.35]));
  const shadowTransform = useTransform(u, (v) => `scale(${1 - 0.5 * part(v, [T.kick[0], T.kick[0] + 0.35])})`);

  const pitchPlaneTransform = useTransform(u, (v) => pitchPlane(part(v, T.pitchPlane)));

  const zoom = useStage((v, g) => {
    const { x, y, scale } = zoomAt(v, g);
    return `translate(${x}px, ${y}px) scale(${scale})`;
  });
  const pageTransform = useStage((v, g) => perspective(g.w, g.h, zoomAt(v, g).corners));
  const glass = useTransform(geometry, (g) => g?.glass ?? "none");
  const scored = useShown((v) => (v >= T.goal ? 1 : 0));
  const notScored = useShown((v) => (v >= T.goal ? 0 : 1));
  const flash = useShown((v) => part(v, [T.goal - 0.04, T.goal]) * (1 - part(v, [T.goal + 0.3, T.goal + 0.45])));
  const flashTransform = useTransform(u, (v) => `scale(${0.6 + 0.4 * part(v, [T.goal - 0.04, T.goal + 0.12])}) rotate(-6deg)`);
  const clock = useClock(u, onMatch);

  const camera = useStage((v, g) => `translateX(${-roadCamera(v, g).pan}px)`);

  const plane = useStage((v, g) => {
    const { x, y, tilt, scale } = planeAt(v, g);
    return `translate(${x}px, ${y}px) rotate(${tilt}deg) scale(${scale})`;
  });
  const planeShown = useShown((v) => (v > T.plane[0] && v < T.plane[1] ? 1 : 0));

  const sprite = useStage((v, g) => {
    const b = ballAt(v, g);
    return `translate(${b.x - SPRITE / 2}px, ${b.y - SPRITE / 2}px) rotate(${b.turn}turn) scale(${b.d / SPRITE})`;
  });
  const spriteOpacity = useTransform(() => {
    const g = geometry.get();
    const now = u.get();
    return g ? ballAt(now, g).opacity : 0;
  });
  // ball.webp is small: a drawn ball takes over when it comes close.
  const big = useStage((v, g) => {
    const b = ballAt(v, g);
    const size = 0.6 * Math.max(g.w, g.h);
    return `translate(${b.x - size / 2}px, ${b.y - size / 2}px) rotate(${b.turn}turn) scale(${b.d / size})`;
  });
  const bigOpacity = useTransform(() => {
    const g = geometry.get();
    const now = u.get();
    if (!g || now > T.shrink[1] + 0.1) return 0;
    const b = ballAt(now, g);
    return part(b.d, g.w < g.h ? [100, 120] : [110, 190]) * b.opacity;
  });

  return (
    <LazyMotion features={domAnimation} strict>
      <section aria-label={ui.storyLabel[locale]} className="contents text-paper">
        <div ref={track} className={`text-paper ${styles.track}`} inert={over}>
          <div ref={stage} className={styles.stage}>
            <m.div className="absolute inset-0 bg-night" style={{ opacity: night }} />

            <m.div className="absolute inset-0" style={{ opacity: computer }}>
              <ComputerScene dark={dark} glow={glow} />
            </m.div>
            <m.div className="absolute inset-0" style={{ opacity: pitch }}>
              <PitchScene shadow={shadow} shadowTransform={shadowTransform} plane={pitchPlaneTransform} load={loaded >= 1} />
            </m.div>
            <m.div className="absolute inset-0 origin-top-left" style={{ opacity: website, transform: zoom }}>
              <WebsiteScene load={loaded >= 2} />
            </m.div>
            {/* The same zoom as the scene, cut along the glass of the computer. */}
            <m.div aria-hidden className="absolute inset-0 origin-top-left" style={{ opacity: page, transform: zoom, clipPath: glass }}>
              <m.div className="absolute inset-0 origin-top-left" style={{ transform: pageTransform }}>
                <MatchPage clock={clock} scored={scored} notScored={notScored} flash={flash} flashTransform={flashTransform} />
              </m.div>
            </m.div>
            <m.div className="absolute inset-0 bg-night" style={{ opacity: road }}>
              <div className={styles.crop}>
                <m.div className={styles.road} style={{ transform: camera }}>
                  <RoadArt className="block size-full">
                    {CITIES.map((city) => (
                      <CitySign key={city.name} {...city} />
                    ))}
                  </RoadArt>
                </m.div>
                <m.div className="absolute top-0 left-0 size-px" style={{ opacity: planeShown, transform: plane }}>
                  <svg width="1" height="1" className="block overflow-visible" aria-hidden>
                    <Plane />
                  </svg>
                </m.div>
              </div>
            </m.div>

            <m.div className="absolute top-0 left-0" style={{ width: SPRITE, height: SPRITE, opacity: spriteOpacity, transform: sprite }}>
              <Image src={ballImage} alt="" unoptimized loading="eager" className="size-full" />
            </m.div>
            <m.div className="absolute top-0 left-0 size-[60vmax]" style={{ opacity: bigOpacity, transform: big }}>
              <BallArt />
            </m.div>

            <Caption u={u} times={CAPTIONS.computer} text={story.computer[locale]} />
            <Caption u={u} times={CAPTIONS.ball} text={story.ball[locale]} />
            <Caption u={u} times={CAPTIONS.website} text={story.website[locale]} />
            <Caption u={u} times={CAPTIONS.road} text={story.road[locale]} />

            <m.div style={{ opacity: hint }} className="absolute inset-x-0 bottom-4 flex justify-center short:bottom-1">
              <p className={`flex items-center gap-2 rounded-lg bg-night/80 px-3 py-1.5 font-semibold ${styles.scrollHint}`}>
                {ui.scroll[locale]}
                <svg viewBox="0 0 24 24" aria-hidden className="size-5 fill-none stroke-current" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 4v16M5 13l7 7 7-7" />
                </svg>
              </p>
            </m.div>

            <m.div style={{ opacity: bar }} inert={barGone} className={barGone ? undefined : "pointer-events-auto"}>
              <TopBar onSkip={onSkip} onHome={onHome} skipRef={skipRef} />
            </m.div>
          </div>
        </div>
        <Stills onSkip={onSkip} onHome={onHome} />
      </section>
    </LazyMotion>
  );
}

function Caption({ u, times, text }: { u: MotionValue<number>; times: readonly [number, number, number, number]; text: string }) {
  const opacity = useTransform(u, [...times], [0, 1, 1, 0]);
  const transform = useTransform(u, (v) => {
    const away = part(v, [times[2], times[3]]) - (1 - part(v, [times[0], times[1]]));
    return `translateY(${-16 * away}px)`;
  });
  return (
    <m.div className={styles.caption} style={{ opacity, transform }}>
      <CaptionText>{text}</CaptionText>
    </m.div>
  );
}

/** The match clock follows the scroll, and also runs by itself while the page is on screen. */
function useClock(u: MotionValue<number>, running: boolean) {
  const extra = useMotionValue(0);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => extra.set(extra.get() + 1), 1000);
    return () => {
      clearInterval(timer);
      extra.set(0);
    };
  }, [running, extra]);
  return useTransform(() => {
    const t = clamp((u.get() - T.swap) / (T.toRoad[1] - T.swap));
    const seconds = Math.floor(CLOCK[0] + (CLOCK[1] - CLOCK[0]) * t + extra.get());
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  });
}

/** Sizes shared with the wrapper of the desk. */
export const storyVars = { "--end": T.end, "--desk": T.desk } as CSSProperties;
