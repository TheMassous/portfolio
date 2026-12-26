"use client";

import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, useTransform, type MotionStyle, type MotionValue } from "motion/react";
import * as m from "motion/react-m";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { after, assistant, profile, projects, room, story, text, ui, type ProjectId } from "@/content/portfolio";
import { HomeButton } from "@/components/HomeButton";
import { LanguageSwitch } from "@/components/LanguageSwitch";
import { ProjectPage } from "@/components/projects/ProjectPage";
import { projectInLink } from "@/components/projects/links";
import { useLocale } from "@/lib/locale";
import { usePointerDrift } from "@/lib/pointer";
import { Adem } from "./Adem";
import { Arrival } from "./Arrival";
import { DeskObject, Hole } from "./DeskObject";
import { LampSwitch } from "./LampSwitch";
import { Panel } from "./Panel";
import { PanelContent, viewTitle } from "./PanelContent";
import { Room } from "./Room";
import type { ObjectId } from "./art";
import { useMusic } from "./right/music";
import { RightRoom } from "./right/RightRoom";
import { objects, type Action, type Page, type View } from "./scene";
import { LaptopScreen, PhoneScreen } from "./Screens";
import { SpeechBubble } from "./SpeechBubble";
import { TurnButton } from "./TurnButton";
import styles from "./desk.module.css";

/** On touch screens there is no hover, so the object reacts for this long before its panel opens. */
const TAP_DELAY = 380;
const GREETED = "greeted";

/** The page of a project, from the first of its objects. */
const pageOf = (id: ProjectId): Page => objects.flatMap(({ id: object, opens }) => (opens.kind === "project" && opens.id === id ? [{ id, object }] : []))[0];

interface Props {
  /** Called by the football. */
  onReplayStory?: () => void;
  /** Back to the first page. Without it, no button. */
  onHome?: () => void;
  /** Goes to what is under the desk. Without it, no button. */
  onContinue?: () => void;
  /** False until the story is over: the desk is still being set up, and nobody speaks. */
  active?: boolean;
  /** Until `active`, the objects arrive one by one: how far that is, in screen heights scrolled since the ball landed. */
  arrival?: MotionValue<number>;
  /** What Adem says when the desk becomes active. Without it, the same words, but only once per visit. */
  greeting?: string;
  /** Set to false when the desk is further down the page, to load its images only when it gets close. */
  priority?: boolean;
}

export function Desk({ onReplayStory, onHome, onContinue, active = true, arrival, greeting: customGreeting, priority = true }: Props) {
  const locale = useLocale();
  const [open, setOpen] = useState<{ view: View; origin: { x: number; y: number } } | null>(null);
  /** The project whose page is open. */
  const [page, setPage] = useState<Page | null>(null);
  /** Objects that are off the desk, until their page has closed. */
  const [away, setAway] = useState<ObjectId[]>([]);
  /** The page added a step to the browser history, so closing it goes back. */
  const pushed = useRef(false);
  const [tapped, setTapped] = useState<ObjectId | null>(null);
  const [greeting, setGreeting] = useState(false);
  const [lampOn, setLampOn] = useState(true);
  /** Which way the visitor looks: at the desk, or at the right side of the room. */
  const [right, setRight] = useState(false);
  /** The ceiling light: its switch is on the right side, and it lights both. */
  const [ceiling, setCeiling] = useState(false);
  /** The desk has been reached: the pictures of the other side can come. */
  const [reached, setReached] = useState(false);
  if (active && !reached) setReached(true);
  // The story ends on the desk, not beside it.
  if (!active && right) setRight(false);
  if (!active && ceiling) setCeiling(false);
  const music = useMusic(active);
  /** Something was opened before Adem could speak: he stays quiet. */
  const busy = useRef(false);
  const tapTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const opener = useRef<HTMLButtonElement | null>(null);
  /** The last button was pressed with the keyboard, not with the mouse or a finger. */
  const keyboard = useRef(false);

  const custom = customGreeting !== undefined;
  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(
      () => {
        if (busy.current) return;
        try {
          if (!custom && sessionStorage.getItem(GREETED)) return;
          sessionStorage.setItem(GREETED, "1");
        } catch {
          // Storage can be blocked: greet anyway.
        }
        setGreeting(true);
      },
      custom ? 200 : 700,
    );
    return () => {
      clearTimeout(timer);
      busy.current = false;
      setGreeting(false);
    };
  }, [active, custom]);

  useEffect(() => () => clearTimeout(tapTimer.current), []);

  /** What was closed gives the focus back. Without a keyboard, only the place where Tab continues: no ring, no name. */
  function giveBack() {
    opener.current?.focus({ preventScroll: true });
    if (!keyboard.current) opener.current?.blur();
  }

  const close = useCallback(() => {
    setOpen(null);
    setTapped(null);
  }, []);

  const showPage = useCallback((next: Page) => {
    clearTimeout(tapTimer.current);
    busy.current = true;
    setOpen(null);
    setTapped(null);
    setGreeting(false);
    setRight(false);
    setAway((others) => [...others, next.object]);
    setPage(next);
  }, []);

  const openPage = useCallback(
    (next: Page) => {
      window.history.pushState(window.history.state, "", `#${next.id}`);
      pushed.current = true;
      showPage(next);
    },
    [showPage],
  );

  /** From one page to another: Back still leads to the desk. */
  const switchPage = useCallback(
    (id: ProjectId, way: Page["way"]) => {
      window.history.replaceState(window.history.state, "", `#${id}`);
      showPage({ ...pageOf(id), way });
    },
    [showPage],
  );

  const closePage = useCallback(() => {
    if (pushed.current) {
      // The "popstate" below closes it, exactly like the Back button of the browser.
      pushed.current = false;
      window.history.back();
    } else {
      if (projectInLink()) window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      setPage(null);
    }
  }, []);

  // Back and Forward close and open the page. A shared link opens it once the desk is there.
  // An open page keeps listening, even if turning the phone moves the desk away meanwhile.
  const listening = active || page !== null;
  useEffect(() => {
    if (!listening) return;
    const follow = () => {
      const id = projectInLink();
      if (id) {
        // From a link further down the page: the browser gives it the focus back.
        opener.current = null;
        showPage(pageOf(id));
      } else {
        pushed.current = false;
        setPage(null);
      }
    };
    const timer = setTimeout(() => {
      const id = projectInLink();
      if (id) showPage(pageOf(id));
    }, 150);
    window.addEventListener("popstate", follow);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("popstate", follow);
    };
  }, [listening, showPage]);

  function tap(id: ObjectId, action: Action, button: HTMLButtonElement) {
    clearTimeout(tapTimer.current);
    setTapped(id);
    tapTimer.current = setTimeout(() => select(action, button), TAP_DELAY);
  }

  function select(action: Action, button: HTMLButtonElement, object?: ObjectId) {
    busy.current = true;
    setGreeting(false);
    if (action.kind === "replay") {
      onReplayStory?.();
      return;
    }
    opener.current = button;
    if (action.kind === "project") {
      openPage(object ? { id: action.id, object } : pageOf(action.id));
      return;
    }
    const box = button.getBoundingClientRect();
    setOpen({ view: action, origin: { x: box.x + box.width / 2, y: box.y + box.height / 2 } });
  }

  /** Only without "reduced motion": see the CSS. */
  const arriving = arrival && !active;
  // The room shifts a little against the mouse, and what stands on the desk a little more: see .deep in the CSS.
  const drift = usePointerDrift(active && !page && !open && away.length === 0);
  const roomMove = useTransform(() => {
    const [x, y, on] = [drift.x.get(), drift.y.get(), drift.on.get()];
    // Slightly larger meanwhile, so that its edges stay out of sight.
    return `translate(${-0.7 * x}%, ${-0.7 * y}%) scale(${1 + 0.015 * on})`;
  });
  const project = projects.find(({ id }) => id === page?.id);

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <section
          id="desk"
          tabIndex={-1}
          aria-label={ui.deskLabel[locale]}
          onClickCapture={(event) => {
            keyboard.current = event.detail === 0;
          }}
          className="relative grid min-h-svh place-items-center overflow-clip bg-night text-paper outline-none"
        >
          <div className={styles.side} data-turned={right || undefined} data-still={!active || undefined} inert={right}>
            <m.div className={styles.room} style={{ transform: roomMove, "--drift": drift.x } as MotionStyle} data-lamp={lampOn ? "on" : "off"} data-arriving={arriving || undefined}>
              <Room priority={priority} />
              {objects.map(({ id }) => (
                <Hole key={id} id={id} opacity={away.includes(id) ? 1 : 0} loading={priority ? "eager" : "lazy"} />
              ))}
              <Adem locale={locale} loading={priority ? "eager" : "lazy"} />
              <LampSwitch on={lampOn} locale={locale} onToggle={() => setLampOn((on) => !on)} />
              {objects.map((object) => (
                <DeskObject
                  key={object.id}
                  object={object}
                  name={text(object.name, locale)}
                  missing={away.includes(object.id)}
                  loading={priority ? "eager" : "lazy"}
                  active={tapped === object.id}
                  screen={active && (object.id === "laptop" ? <LaptopScreen text={assistant.screen[locale]} /> : object.id === "phone" && <PhoneScreen />)}
                  onSelect={(button, touch) => {
                    const direct = object.opens.kind === "replay" || object.opens.kind === "project";
                    if (touch && !direct) tap(object.id, object.opens, button);
                    else select(object.opens, button, object.id);
                  }}
                />
              ))}
              {arrival && <Arrival time={arrival} />}
              <div aria-hidden data-on={ceiling || undefined} className={styles.ceiling} />
              <SpeechBubble text={customGreeting ?? story.today[locale]} visible={greeting && !right} />
            </m.div>
          </div>
          {reached && (
            <div role="group" aria-label={room.label[locale]} className={`${styles.side} ${styles.rightSide}`} data-turned={right || undefined} data-still={!active || undefined} inert={!right}>
              <RightRoom locale={locale} music={music} light={ceiling} onLight={() => setCeiling(!ceiling)} move={roomMove} onOpen={(view, button) => select(view, button)} />
            </div>
          )}

          <div className={styles.controls} data-arriving={arriving || undefined}>
            <header data-hidden={right || undefined} className="pointer-events-none absolute top-0 left-0 transition-opacity duration-300 data-hidden:opacity-0 max-w-[min(26rem,calc(100%-9.5rem))] p-4 sm:p-6 short:max-w-[34%] short:p-2">
              <h1 className="text-xl leading-tight font-bold sm:text-2xl short:text-base">
                {profile.name}
              </h1>
              <p className="text-sm leading-snug text-paper/90 short:sr-only">{profile.role[locale]}</p>
            </header>

            <div className="absolute top-3 right-3 z-30 flex gap-2 short:top-auto short:bottom-1">
              {onHome && <HomeButton onClick={onHome} />}
              <LanguageSwitch />
            </div>

            <TurnButton
              right={right}
              locale={locale}
              onTurn={() => {
                setGreeting(false);
                setRight(!right);
              }}
            />

            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center gap-2 p-4 short:p-1">
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={(event) => select({ kind: "all" }, event.currentTarget)}
                className="pointer-events-auto min-h-11 cursor-pointer rounded-lg border-2 border-ink bg-paper px-5 py-2 font-bold text-ink hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-glow"
              >
                {ui.viewAll[locale]}
              </button>
              {onContinue && (
                <button
                  type="button"
                  onClick={onContinue}
                  className="group pointer-events-auto flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border-2 border-paper/60 bg-night/85 px-4 py-2 font-bold text-paper hover:border-paper focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-glow"
                >
                  {after.more[locale]}
                  <svg viewBox="0 0 24 24" aria-hidden className={`size-5 fill-none stroke-current ${styles.nudge}`} strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 4v15M6 13l6 6 6-6" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </section>

        {/* The music goes on when the speaker is out of sight: this stops it from anywhere. */}
        {music.playing &&
          !right &&
          createPortal(
            <button
              type="button"
              onClick={music.toggle}
              className="fixed bottom-4 left-4 z-40 flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border-2 border-ink bg-paper px-3 text-sm font-bold text-ink hover:bg-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-glow portrait:bottom-36"
            >
              <span aria-hidden>♪</span>
              {room.stop[locale]}
            </button>,
            document.body,
          )}

        <AnimatePresence
          onExitComplete={() => {
            setAway(page ? [page.object] : []);
            if (!page) giveBack();
          }}
        >
          {page && project && (
            <ProjectPage
              key={project.id}
              project={project}
              locale={locale}
              object={page.object}
              onClose={closePage}
              onProject={switchPage}
              way={page.way}
            />
          )}
        </AnimatePresence>
        <AnimatePresence
          onExitComplete={() => {
            // Not when the panel made way for the page of a project.
            if (!page) giveBack();
          }}
        >
          {open && (
            <Panel
              key="panel"
              title={viewTitle(open.view, locale)}
              closeLabel={ui.close[locale]}
              origin={open.origin}
              onClose={close}
              wide={open.view.kind === "certificate" || open.view.kind === "cv"}
            >
              <PanelContent view={open.view} locale={locale} onProject={(id) => openPage(pageOf(id))} />
            </Panel>
          )}
        </AnimatePresence>
      </MotionConfig>
    </LazyMotion>
  );
}
