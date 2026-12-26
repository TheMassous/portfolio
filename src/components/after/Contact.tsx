import { useReducedMotion, useScroll, useTransform } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { after, profile, ui, type Locale } from "@/content/portfolio";
import styles from "./after.module.css";

/** How long the letter takes to leave, in seconds. */
const FLIGHT = 1.9;

/** The sun rises over the sea at Calais, and a letter leaves for Adem's inbox. */
export function Contact({ locale, onRestart }: { locale: Locale; onRestart: () => void }) {
  const horizon = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: horizon, offset: ["start end", "end end"] });
  const sun = useTransform(scrollYProgress, (t) => `translate(-50%, ${95 * (1 - t)}%)`);
  const ferry = useTransform(scrollYProgress, (t) => `translateX(${-45 * (1 - t)}cqw)`);

  return (
    <section id="contact" tabIndex={-1} aria-labelledby="contact-title" className={`${styles.section} ${styles.dawn}`}>
      <div className={`${styles.inner} relative z-10`}>
        <div className="grid items-start gap-12 md:grid-cols-2 md:gap-14">
          <div>
            <h2 id="contact-title" className={styles.title}>{after.contactTitle[locale]}</h2>
            <p className="mt-5 text-lg">{profile.pitch[locale]}</p>
            <p className="mt-3 text-lg font-bold">{profile.availability[locale]}</p>
            <Address locale={locale} />
            <ul className="mt-4 flex flex-wrap gap-3">
              {[
                { label: "LinkedIn", href: profile.linkedin },
                { label: "GitHub", href: profile.github },
              ].map(({ label, href }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className={styles.button}>
                    {label}
                  </a>
                </li>
              ))}
              <li>
                <a href={profile.cv} download className={styles.button}>
                  {ui.downloadCv[locale]}
                </a>
              </li>
            </ul>
          </div>
          <Letter locale={locale} />
        </div>
      </div>

      <div ref={horizon} className={styles.horizon}>
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-clip">
          <m.div className={styles.sun} style={{ transform: sun }} />
          <Lighthouse />
          <m.div className={styles.ferry} style={{ transform: ferry }}>
            <Ferry />
          </m.div>
          <div className={styles.sea}>
            <span />
            <span />
            <span />
          </div>
        </div>
        <footer className="absolute inset-x-0 bottom-0 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 p-4 sm:px-8">
          <p className="font-bold">
            {profile.name}, {profile.location}
          </p>
          <button type="button" onClick={onRestart} className={styles.button}>
            {after.restart[locale]}
          </button>
        </footer>
      </div>
    </section>
  );
}

function Address({ locale }: { locale: Locale }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2500);
    return () => clearTimeout(timer);
  }, [copied]);
  return (
    <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-1">
      <a
        href={`mailto:${profile.email}`}
        className="inline-flex min-h-11 items-center text-lg font-bold break-all underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-glow"
      >
        {profile.email}
      </a>
      <button
        type="button"
        onClick={() => {
          // Not available on every browser: the address is there to be selected by hand.
          navigator.clipboard?.writeText(profile.email).then(() => setCopied(true), () => {});
        }}
        className="min-h-11 cursor-pointer rounded-lg border-2 border-paper/70 px-3 text-sm font-bold hover:border-paper focus-visible:outline-3 focus-visible:outline-glow"
      >
        <span aria-live="polite">{(copied ? after.copied : after.copy)[locale]}</span>
      </button>
    </div>
  );
}

/** There is no server behind it: it prepares an email in the visitor's own app. */
function Letter({ locale }: { locale: Locale }) {
  const [state, setState] = useState<"writing" | "leaving" | "sent">("writing");
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const still = useReducedMotion();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const note = useRef<HTMLDivElement>(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (state === "sent") note.current?.focus({ preventScroll: true });
  }, [state]);

  function send(event: FormEvent) {
    event.preventDefault();
    if (state !== "writing") return;
    setState("leaving");
    const link = `mailto:${profile.email}?subject=${encodeURIComponent(after.subject[locale])}&body=${encodeURIComponent(`${message.trim()}\n\n${name.trim()}`)}`;
    timer.current = setTimeout(
      () => {
        setState("sent");
        window.location.href = link;
      },
      still ? 0 : FLIGHT * 1000,
    );
  }

  const field =
    "mt-1 block w-full rounded-lg border-2 border-ink bg-white px-3 py-2.5 text-base font-normal text-ink placeholder:text-ink/60 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ember";

  return (
    <div className="relative">
      {state === "sent" ? (
        <div ref={note} tabIndex={-1} role="status" className={`${styles.card} p-6 outline-none`}>
          <h3 className="text-2xl leading-tight font-extrabold">{after.sentTitle[locale]}</h3>
          <p className="mt-3">
            {after.sentNote[locale]}{" "}
            <a href={`mailto:${profile.email}`} className="font-bold break-all underline underline-offset-3">
              {profile.email}
            </a>
            .
          </p>
          <button type="button" onClick={() => setState("writing")} className={`${styles.button} mt-5`}>
            {after.edit[locale]}
          </button>
        </div>
      ) : (
        <m.form
          onSubmit={send}
          initial={{ opacity: 0, y: 70, rotate: 5 }}
          whileInView={state === "writing" ? { opacity: 1, y: 0, rotate: 1 } : undefined}
          animate={state === "leaving" ? { opacity: [1, 1, 0], scale: [1, 0.42, 0.3], y: [0, 10, 50], rotate: 0 } : undefined}
          viewport={{ once: true, amount: 0.2 }}
          transition={state === "leaving" ? { duration: 0.75, times: [0, 0.7, 1], ease: "easeInOut" } : { type: "spring", stiffness: 100, damping: 14 }}
          inert={state === "leaving"}
          className={`${styles.card} ${styles.letter} p-5 sm:p-6`}
        >
          <label className="block font-bold">
            {after.yourName[locale]}
            <input required autoComplete="name" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} className={field} />
          </label>
          <label className="mt-4 block font-bold">
            {after.yourMessage[locale]}
            <textarea
              required
              rows={5}
              maxLength={1200}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={after.messageHint[locale]}
              className={`${field} resize-y`}
            />
          </label>
          <button type="submit" className={`${styles.button} mt-5`}>
            {after.send[locale]}
          </button>
          <p className="mt-3 text-sm text-ink/75">{after.sendNote[locale]}</p>
        </m.form>
      )}
      {state === "leaving" && !still && (
        <m.div
          aria-hidden
          className={styles.envelope}
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{
            opacity: [0, 1, 1, 1, 1],
            scale: [0.7, 1, 1, 0.92, 0.35],
            x: ["0vw", "0vw", "0vw", "-3vw", "55vw"],
            y: ["0vh", "0vh", "0vh", "3vh", "-95vh"],
            rotate: [0, 0, 0, 8, -28],
          }}
          transition={{ duration: FLIGHT, times: [0, 0.18, 0.5, 0.62, 1], ease: ["easeOut", "linear", "easeOut", "easeIn"] }}
        >
          <svg viewBox="0 0 240 160" className="block w-full overflow-visible" stroke="#1e1a24" strokeWidth="5" strokeLinejoin="round">
            <path d="M5 5H235V155H5Z" fill="#e6d6b8" />
            <path d="M5 155L95 78H145L235 155Z" fill="#f7ecd7" />
            <m.path
              d="M5 5L120 95L235 5Z"
              fill="#f7ecd7"
              style={{ transformOrigin: "50% 0%", transformBox: "fill-box" }}
              initial={{ scaleY: -1 }}
              animate={{ scaleY: 1 }}
              transition={{ delay: 0.62, duration: 0.25 }}
            />
            <m.circle cx="120" cy="88" r="15" fill="#d9663f" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.84, type: "spring", stiffness: 500, damping: 16 }} />
          </svg>
        </m.div>
      )}
    </div>
  );
}

function Lighthouse() {
  return (
    <div className={styles.lighthouse}>
      <div className={styles.lightbeam} />
      <svg viewBox="0 0 90 300" className="relative block h-full overflow-visible" stroke="#1e1a24" strokeWidth="4" strokeLinejoin="round">
        <path d="M24 74H66L76 300H14Z" fill="#f7ecd7" />
        <path d="M50 76H66L76 298H54Z" fill="#1e1a24" opacity="0.14" stroke="none" />
        <path d="M39 120h12v18H39zM38 170h14v20H38zM37 222h16v22H37z" fill="#46516b" strokeWidth="3" />
        <path d="M14 62H76V76H14Z" fill="#33302f" />
        <path d="M28 32H62V62H28Z" fill="#ffe6b0" />
        <path d="M45 32V62" strokeWidth="3" />
        <path d="M22 32Q45 -4 68 32Z" fill="#33302f" />
      </svg>
    </div>
  );
}

function Ferry() {
  return (
    <svg viewBox="0 0 260 100" className={`${styles.bob} block w-full overflow-visible`} stroke="#1e1a24" strokeWidth="4" strokeLinejoin="round">
      <path d="M150 34L156 8H182L178 34Z" fill="#d9663f" />
      <path d="M52 56V34H206L222 56Z" fill="#f7ecd7" />
      <path d="M30 76V56H236V76Z" fill="#fffaf0" />
      <path d="M10 76H252L232 104H28Z" fill="#23406b" />
      <path d="M70 41h10v8H70zM90 41h10v8H90zM110 41h10v8h-10zM130 41h10v8h-10zM186 41h12v8h-12z" fill="#8fc3dc" strokeWidth="2.5" />
    </svg>
  );
}
