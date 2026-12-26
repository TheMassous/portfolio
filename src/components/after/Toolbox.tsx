import { animate, useInView, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { after, projects, skills, text, type Locale } from "@/content/portfolio";
import { projectsUsing } from "@/lib/ask";
import styles from "./after.module.css";

const COLORS = ["#ffc46e", "#a9d3e6", "#f4a582", "#b7d8b0"];

/** The projects each tool was used in, for those that were. */
const uses = new Map(skills.flatMap(({ items }) => items.map((skill) => [skill, projectsUsing(skill)] as const)));

/** The skills jump out of the toolbox, each to its place. A tap on the box plays it again. */
export function Toolbox({ locale }: { locale: Locale }) {
  const section = useRef<HTMLElement>(null);
  const box = useRef<HTMLButtonElement>(null);
  const seen = useInView(box, { once: true, amount: 0.6 });
  const still = useReducedMotion();
  const [packed, setPacked] = useState(true);
  /** The tool being looked at, with the mouse or the keyboard, or after a tap. */
  const [chosen, setChosen] = useState<string>();
  const used = (chosen && uses.get(chosen)) || [];
  const running = useRef<ReturnType<typeof animate>[]>([]);

  const unpack = useCallback(() => {
    const from = box.current?.getBoundingClientRect();
    const tools = section.current?.querySelectorAll<HTMLElement>("[data-tool]");
    if (!from || !tools) return;
    setPacked(false);
    if (still) return;
    running.current.forEach((controls) => controls.complete());
    const mouth = { x: from.x + from.width / 2, y: from.y + from.height * 0.45 };
    running.current = [...tools].map((tool, i) => {
      const to = tool.getBoundingClientRect();
      const x = mouth.x - to.x - to.width / 2;
      const y = mouth.y - to.y - to.height / 2;
      // Up out of the box first, then down to its place.
      const top = Math.min(y, 0) - 90 - (i % 4) * 25;
      return animate(
        tool,
        { x: [x, x * 0.55, 0], y: [y, top, 0], scale: [0.2, 1.1, 1], rotate: [i % 2 ? 160 : -160, i % 2 ? 20 : -20, 0], opacity: [0, 1, 1] },
        { duration: 0.95, delay: 0.25 + i * 0.035, times: [0, 0.45, 1], ease: ["easeOut", "easeIn"] },
      );
    });
  }, [still]);

  useEffect(() => {
    if (!seen) return;
    const frame = requestAnimationFrame(unpack);
    return () => cancelAnimationFrame(frame);
  }, [seen, unpack]);
  useEffect(() => () => running.current.forEach((controls) => controls.stop()), []);

  return (
    <section
      ref={section}
      id="skills"
      tabIndex={-1}
      aria-labelledby="skills-title"
      data-packed={packed || undefined}
      className={`${styles.section} ${styles.workshop}`}
    >
      <div className={styles.inner}>
        <h2 id="skills-title" className={styles.title}>{after.skillsTitle[locale]}</h2>
        <p className={styles.intro}>{after.skillsIntro[locale]}</p>
        <div className="mt-10 grid items-center gap-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-14">
          <button
            ref={box}
            type="button"
            onClick={unpack}
            aria-label={after.shake[locale]}
            className={`${styles.toolbox} mx-auto w-full max-w-64 cursor-pointer rounded-xl focus-visible:outline-3 focus-visible:outline-offset-8 focus-visible:outline-ember md:max-w-none`}
          >
            <ToolboxArt />
          </button>
          <dl className="space-y-6">
            {skills.map(({ name, items }, group) => (
              <div key={name.en}>
                <dt className="text-lg font-bold">{name[locale]}</dt>
                <dd className="mt-2">
                  <ul className="flex flex-wrap gap-2">
                    {items.map((skill) => {
                      const background = COLORS[group % COLORS.length];
                      return (
                        <li key={skill} data-tool>
                          {uses.get(skill)?.length ? (
                            <button
                              type="button"
                              aria-pressed={chosen === skill}
                              aria-controls="used-in"
                              onClick={() => setChosen(skill)}
                              onPointerEnter={(event) => event.pointerType === "mouse" && setChosen(skill)}
                              onFocus={() => setChosen(skill)}
                              className={`${styles.tool} ${styles.useful}`}
                              style={{ background }}
                            >
                              {skill}
                            </button>
                          ) : (
                            <span className={styles.tool} style={{ background }}>
                              {skill}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div id="used-in" className="mt-12 border-t-2 border-ink/20 pt-6">
          <h3 className="text-lg font-bold">
            {after.usedIn[locale]}
            {chosen && <span className="text-ember"> · {chosen}</span>}
          </h3>
          <p className="mt-1">{after.toolHint[locale]}</p>
          <ul className="mt-4 flex flex-wrap gap-3">
            {projects.map(({ id, name }) => (
              <li key={id}>
                <a href={`#${id}`} data-lit={used.includes(id) || undefined} data-dim={(chosen && !used.includes(id)) || undefined} className={styles.usedIn}>
                  {text(name, locale)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function ToolboxArt() {
  const line = { stroke: "#1e1a24", strokeWidth: 5, strokeLinejoin: "round", strokeLinecap: "round" } as const;
  return (
    <svg viewBox="0 0 360 290" aria-hidden className="block w-full overflow-visible">
      <ellipse cx="180" cy="278" rx="165" ry="11" fill="#1e1a24" opacity="0.16" />
      {/* The lid, seen from inside once open */}
      <g className={styles.lid} {...line}>
        <path d="M34 128L58 62H302L326 128Z" fill="#c4532d" />
        <path d="M140 62V44q0 -12 12 -12h56q12 0 12 12v18" fill="none" strokeWidth="14" />
        <path d="M140 62V44q0 -12 12 -12h56q12 0 12 12v18" fill="none" stroke="#5a6377" strokeWidth="6" />
      </g>
      <g {...line}>
        <path d="M30 126H330V160H30Z" fill="#33241f" />
        {/* What stays inside: a spanner, a screwdriver, a pencil */}
        <g className={styles.peek}>
          <path d="M92 158V108q-16 -6 -14 -24l13 9 13 -9q3 18 -12 24" fill="#a9b3c4" transform="rotate(-9 92 130)" />
          <path d="M236 158V122h20v36M242 122V96h8v26" fill="#ffc46e" transform="rotate(7 246 130)" />
          <path d="M276 158V106l8 -15 8 15v52" fill="#8fc3dc" transform="rotate(-5 284 130)" />
        </g>
        <path d="M22 150H338V262q0 10 -10 10H32q-10 0 -10 -10Z" fill="#d9663f" />
        <path d="M22 190H338" fill="none" />
        <path d="M30 158H330V168H30Z" fill="#fff" opacity="0.22" stroke="none" />
        <path d="M76 176h34v34H76zM250 176h34v34h-34z" fill="#c9cfda" />
        <path d="M88 188h10v10H88zM262 188h10v10h-10z" fill="#5a6377" strokeWidth="3" />
        <path d="M138 214h84v34h-84z" fill="#f7ecd7" />
      </g>
      <text x="180" y="238" textAnchor="middle" fontSize="21" fontWeight="800" fill="#1e1a24">
        ADEM
      </text>
    </svg>
  );
}
