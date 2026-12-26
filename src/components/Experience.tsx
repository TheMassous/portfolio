"use client";

import { useMotionValue, useTransform } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { After, goToSection } from "@/components/after";
import { Desk } from "@/components/desk";
import { Gate, type Side } from "@/components/gate";
import { Story, storyVars } from "@/components/story/Story";
import { T } from "@/components/story/timeline";
import storyStyles from "@/components/story/story.module.css";
import { projectInLink } from "@/components/projects/links";
import { story } from "@/content/portfolio";
import { useLocale } from "@/lib/locale";

const findFootball = () => document.querySelector('#desk [data-object="football"]');

/** The first page, then the story, the desk it lands on, and everything else. */
export function Experience() {
  const locale = useLocale();
  const landing = useRef<HTMLDivElement>(null);
  const skipButton = useRef<HTMLButtonElement>(null);
  const progress = useMotionValue(0);
  const arrival = useTransform(progress, (v) => v - T.fall[1]);
  const [arrived, setArrived] = useState(false);
  const [skipped, setSkipped] = useState(false);
  /** The first page, on top of the rest. "revealing": it is fading, and the page underneath comes alive. */
  const [gate, setGate] = useState<{ from: Side | null; revealing?: boolean } | null>({ from: null });
  const covered = gate !== null && !gate.revealing;

  // The desk takes over once every object is in place, just before the end of the page.
  useEffect(() => {
    const check = () => {
      const el = landing.current;
      if (!el) return;
      const left = el.getBoundingClientRect().bottom - window.innerHeight;
      setArrived(left <= (T.end - T.ready) * window.innerHeight + 1);
      if (left > window.innerHeight * 2) setSkipped(false);
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  const goToDesk = useCallback(() => {
    const el = landing.current;
    if (!el) return;
    const bottom = el.getBoundingClientRect().bottom + window.scrollY;
    window.scrollTo({ top: bottom - window.innerHeight, behavior: "instant" });
  }, []);

  const skip = useCallback(() => {
    setSkipped(true);
    goToDesk();
    document.getElementById("desk")?.focus({ preventScroll: true });
  }, [goToDesk]);

  // A link to a project goes straight to the desk, which opens it.
  useEffect(() => {
    if (!projectInLink()) return;
    const frame = requestAnimationFrame(() => {
      setGate(null);
      skip();
    });
    return () => cancelAnimationFrame(frame);
  }, [skip]);

  // So does the Forward button of the browser, from the first page.
  const gateOpen = gate !== null;
  useEffect(() => {
    if (!gateOpen) return;
    const follow = () => {
      if (!projectInLink()) return;
      setGate(null);
      skip();
    };
    window.addEventListener("popstate", follow);
    return () => window.removeEventListener("popstate", follow);
  }, [gateOpen, skip]);

  const replay = useCallback(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
    // Once the story is no longer inert.
    requestAnimationFrame(() => requestAnimationFrame(() => skipButton.current?.focus({ preventScroll: true })));
  }, []);

  const homeFromStory = useCallback(() => setGate({ from: "story" }), []);
  const homeFromDesk = useCallback(() => setGate({ from: "desk" }), []);

  /** Under the first page, which still covers everything. */
  const prepare = useCallback(
    (side: Side) => {
      if (side === "desk") {
        setSkipped(true);
        goToDesk();
      } else window.scrollTo({ top: 0, behavior: "instant" });
    },
    [goToDesk],
  );

  const enter = useCallback(
    (side: Side) => {
      setGate(null);
      if (side === "story") replay();
      else requestAnimationFrame(() => document.getElementById("desk")?.focus({ preventScroll: true }));
    },
    [replay],
  );

  return (
    <>
      <div style={storyVars} inert={covered}>
        <Story onSkip={skip} onHome={homeFromStory} skipRef={skipButton} landingTarget={findFootball} over={arrived} progress={progress} />
        <div
          ref={landing}
          className={storyStyles.landing}
          // Tabbing into the desk while the story still covers it: go there.
          // Not when the desk itself gets the focus, from a click on the story.
          onFocus={(event) => {
            if (!arrived && event.target.id !== "desk") goToDesk();
          }}
        >
          <div>
            <Desk
              active={arrived && !covered}
              arrival={arrival}
              greeting={skipped ? undefined : story.today[locale]}
              onReplayStory={replay}
              onHome={homeFromDesk}
              onContinue={() => goToSection("experience")}
              priority={false}
            />
          </div>
        </div>
        <After onDesk={skip} onHome={homeFromDesk} onRestart={replay} />
      </div>
      {gate && (
        <Gate
          from={gate.from}
          onChoose={prepare}
          onReveal={() => setGate((now) => now && { ...now, revealing: true })}
          onGone={enter}
        />
      )}
    </>
  );
}
