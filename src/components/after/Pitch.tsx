import { useMotionValueEvent, useScroll, useTransform } from "motion/react";
import * as m from "motion/react-m";
import { useRef, useState } from "react";
import { after, experiences, match, projects, text, type Locale } from "@/content/portfolio";
import { clamp } from "@/components/story/timeline";
import styles from "./after.module.css";

/** Where the ball turns: [how far along, how far to the right], both from 0 to 1. The last one is the goal. */
const TURNS = [[0, 0.6], [0.2, 0.78], [0.66, 0.22], [1, 0.5]];

function across(t: number) {
  const i = Math.max(1, TURNS.findIndex(([at]) => at >= t));
  const [[from, a], [to, b]] = [TURNS[i - 1], TURNS[i]];
  return a + ((b - a) * (1 - Math.cos((Math.PI * (t - from)) / (to - from)))) / 2;
}

const route = Array.from({ length: 81 }, (_, i) => `${i ? "L" : "M"}${(across(i / 80) * 100).toFixed(2)} ${(i / 80) * 100}`).join("");

/** The internships, on a football pitch by night: the ball follows the scroll, from one to the next, into the goal. */
export function Pitch({ locale }: { locale: Locale }) {
  const play = useRef<HTMLDivElement>(null);
  const [scored, setScored] = useState(false);
  const { scrollYProgress } = useScroll({ target: play, offset: ["start 0.6", "end 0.8"] });
  const ball = useTransform(scrollYProgress, (value) => {
    const t = clamp(value);
    return `translate(${across(t) * 100}cqw, ${t * 100}cqh) translate(-50%, -50%) rotate(${t * 1440}deg)`;
  });
  useMotionValueEvent(scrollYProgress, "change", (t) => setScored((before) => t > (before ? 0.9 : 0.98)));

  return (
    <section id="experience" tabIndex={-1} aria-labelledby="experience-title" className={`${styles.section} ${styles.pitch}`}>
      <Floodlights />
      <div className={styles.inner}>
        <h2 id="experience-title" className={styles.title}>{after.experienceTitle[locale]}</h2>
        <p className={styles.intro}>{after.experienceIntro[locale]}</p>

        <div ref={play} className="relative mt-12 md:mt-16">
          <div aria-hidden className={styles.route}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
              <path d={route} fill="none" stroke="#f7ecd7" strokeOpacity="0.55" strokeWidth="4" strokeDasharray="14 12" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </svg>
          </div>
          <ol className="relative space-y-14 max-md:pl-16 md:space-y-10">
            {experiences.map(({ project: id, company, role, place, period }, i) => {
              const project = projects.find((p) => p.id === id);
              const side = i % 2 ? 1 : -1;
              return (
                <m.li
                  key={id}
                  initial={{ opacity: 0, x: side * 90, rotate: side * 7 }}
                  whileInView={{ opacity: 1, x: 0, rotate: side * 0.8 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ type: "spring", stiffness: 110, damping: 14 }}
                  className={`${styles.card} p-5 sm:p-6 md:w-[47%] ${i % 2 ? "md:ml-auto" : ""}`}
                >
                  <h3 className="text-2xl leading-tight font-extrabold">{company}</h3>
                  <p className="mt-1 font-bold text-ember">{role[locale]}</p>
                  <p className="text-sm text-ink/75">
                    {period[locale]}, {place[locale]}
                  </p>
                  <ul className="mt-4 list-disc space-y-2 pl-5 marker:text-ember">
                    {project?.points.map((point) => <li key={point.en}>{point[locale]}</li>)}
                  </ul>
                  <a href={`#${id}`} className={`${styles.button} mt-5`}>
                    {after.seeProject[locale]}
                    <span className="sr-only">, {project && text(project.name, locale)}</span>
                  </a>
                </m.li>
              );
            })}
          </ol>
          <div aria-hidden className="relative mt-16 h-40 sm:h-48">
            <div className={styles.goal} data-scored={scored}>
              <Goal />
              <p className={styles.shout}>{match.goal[locale]}</p>
            </div>
          </div>
          <div aria-hidden className={styles.route}>
            <m.div className={styles.ball} style={{ transform: ball }}>
              {/* eslint-disable-next-line @next/next/no-img-element -- 5 KB, the same file as in the story */}
              <img src="/story/ball.webp" alt="" loading="lazy" className="size-full" />
            </m.div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** They come on when the pitch comes into view. */
function Floodlights() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <svg viewBox="0 0 100 10" preserveAspectRatio="none" className={styles.hill}>
        <path d="M0 0H100V7C75 -1 30 -1 0 8Z" fill="#0b1730" />
        <path d="M0 8C30 -1 75 -1 100 7" fill="none" stroke="#1e1a24" strokeWidth="4" vectorEffect="non-scaling-stroke" />
      </svg>
      {["left", "right"].map((side) => (
        <div key={side} className={styles.floodlight} data-side={side}>
          <m.div
            className={styles.beam}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: [0, 0.9, 0.2, 0.5, 0.2, 1] }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.9, delay: side === "left" ? 0.15 : 0.45 }}
          />
          <svg viewBox="0 0 90 260" className="relative w-full overflow-visible">
            <path d="M42 60h8l4 200H38z" fill="#46516b" stroke="#1e1a24" strokeWidth="3" />
            <rect x="6" y="6" width="80" height="56" rx="7" fill="#2a3450" stroke="#1e1a24" strokeWidth="3.5" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <circle key={i} cx={21 + (i % 3) * 25} cy={21 + Math.floor(i / 3) * 26} r="9.5" fill="#ffe6b0" stroke="#1e1a24" strokeWidth="3" />
            ))}
          </svg>
        </div>
      ))}
    </div>
  );
}

function Goal() {
  return (
    <svg viewBox="0 0 300 180" className="absolute inset-0 size-full overflow-visible">
      <g className={styles.net} fill="none" stroke="#f7ecd7" strokeOpacity="0.45" strokeWidth="2">
        {Array.from({ length: 11 }, (_, i) => <path key={i} d={`M${12 + i * 27.6} 10L${40 + i * 22} 150`} />)}
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${12 + i * 5} ${10 + i * 28}H${288 - i * 5}`} />)}
      </g>
      <path d="M8 172V8H292V172" fill="none" stroke="#1e1a24" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 172V8H292V172" fill="none" stroke="#f7ecd7" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
