import { useScroll, useTransform } from "motion/react";
import * as m from "motion/react-m";
import { useRef, type CSSProperties } from "react";
import { Plane } from "@/components/Plane";
import { after, certifications, education, languages, ui, type Locale } from "@/content/portfolio";
import styles from "./after.module.css";

/** From the first school to the current one. */
const flights = [...education].reverse();
/** Flat until the plane is past the title. */
const climb = (t: number) => Math.max(0, t - 0.55) ** 2;

/** Schools as boarding passes, certificates being stamped, and languages that say hello, in the sky before dawn. */
export function Background({ locale }: { locale: Locale }) {
  const lane = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: lane, offset: ["start 1.05", "end 0.05"] });
  // Between the title and the passes, then up and away on the right.
  const plane = useTransform(scrollYProgress, (t) => `translate(${-55 + 165 * t}cqw, ${12 - 650 * climb(t)}%) rotate(${1 - 60 * climb(t)}deg)`);

  return (
    <section id="background" tabIndex={-1} aria-labelledby="background-title" className={`${styles.section} ${styles.sky}`}>
      <div aria-hidden className={styles.air}>
        <Cloud className={styles.cloud1} />
        <Cloud className={styles.cloud2} />
        <Cloud className={styles.cloud3} />
      </div>
      <div className={styles.inner}>
        <h2 id="background-title" className={styles.title}>{after.backgroundTitle[locale]}</h2>
        <p className={styles.intro}>{after.backgroundIntro[locale]}</p>

        <div ref={lane} aria-hidden className={styles.lane}>
          <m.svg viewBox="-540 -90 690 190" className={styles.plane} style={{ transform: plane }}>
            <Plane />
          </m.svg>
        </div>

        <ol className="relative space-y-6">
          {flights.map(({ title, city, school, period, notes }, i) => (
            <m.li
              key={title.en}
              initial={{ opacity: 0, x: -140, y: 40, rotate: -9 }}
              whileInView={{ opacity: 1, x: 0, y: 0, rotate: [-0.8, 0.6, -0.5][i % 3] }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ type: "spring", stiffness: 90, damping: 14 }}
              className={`${styles.pass} md:w-[84%]`}
              style={{ "--step": i } as CSSProperties}
            >
              <div className="p-5 sm:p-6">
                <p className="flex items-center gap-2 text-sm font-bold text-ember">
                  <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-current">
                    <path d="M2 13l20-9-6 18-4-7-6 4 1-6z" />
                  </svg>
                  {after.boarding[locale]}
                </p>
                <p className="text-[clamp(2.25rem,6vw,3.5rem)] leading-none font-extrabold">{city}</p>
                <h3 className="mt-3 text-lg leading-snug font-bold">{title[locale]}</h3>
                <p>{school}</p>
                {notes.map((note) => (
                  <p key={note.en} className="mt-1 text-sm text-ink/75">
                    {note[locale]}
                  </p>
                ))}
              </div>
              <div className={styles.stub}>
                <p className="font-bold">{period[locale]}</p>
                <div aria-hidden className={styles.barcode} />
              </div>
            </m.li>
          ))}
        </ol>

        <div className="mt-20 grid gap-16 lg:grid-cols-[3fr_2fr] lg:gap-14">
          <div>
            <h3 className={styles.subtitle}>{ui.certifications[locale]}</h3>
            <ul className="mt-5 grid gap-4 sm:grid-cols-2">
              {certifications.map(({ name, issuer, url }, i) => {
                const content = (
                  <>
                    <span className="block pr-14 leading-snug font-bold">{name}</span>
                    <span className="mt-1 block text-sm text-ink/75">{issuer}</span>
                    {url && <span className="mt-3 block text-sm font-bold text-ember underline underline-offset-3">{after.certificate[locale]}</span>}
                    <m.span
                      aria-hidden
                      className="absolute top-3 right-3 block size-12"
                      variants={{ out: { opacity: 0, scale: 2.6, rotate: 50 }, in: { opacity: 1, scale: 1, rotate: -12 } }}
                      transition={{ type: "spring", stiffness: 420, damping: 19, delay: 0.25 + i * 0.16 }}
                    >
                      <Seal />
                    </m.span>
                  </>
                );
                return (
                  <m.li key={name} initial="out" whileInView="in" viewport={{ once: true, amount: 0.6 }} className={styles.certificate}>
                    {url ? (
                      <a href={url} target="_blank" rel="noopener noreferrer" className="relative block h-full rounded-lg p-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-glow">
                        {content}
                      </a>
                    ) : (
                      <p className="relative p-4">{content}</p>
                    )}
                  </m.li>
                );
              })}
            </ul>
          </div>
          <div>
            <h3 className={styles.subtitle}>{ui.languages[locale]}</h3>
            <ul className="mt-5 space-y-5">
              {languages.map(({ name, level, hello, code }, i) => (
                <m.li
                  key={code}
                  initial={{ opacity: 0, scale: 0.4 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 0.6 }}
                  transition={{ type: "spring", stiffness: 300, damping: 15, delay: i * 0.18 }}
                  className={styles.hello}
                >
                  <span aria-hidden lang={code} dir="auto" className="text-2xl font-extrabold">{hello}</span>
                  <span>
                    <strong className="block">{name[locale]}</strong>
                    <span className="block text-sm text-ink/75">{level[locale]}</span>
                  </span>
                </m.li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Cloud({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 220 90" className={`${styles.cloud} ${className}`}>
      <path d="M30 80q-26 0 -26 -22t28 -22q6 -30 40 -30t42 24q14 -10 32 -2t16 20q48 -4 48 16t-26 16z" fill="#f7ecd7" />
    </svg>
  );
}

function Seal() {
  const points = Array.from({ length: 24 }, (_, i) => {
    const [angle, radius] = [(i * Math.PI) / 12, i % 2 ? 20 : 23.5];
    return `${(25 + radius * Math.cos(angle)).toFixed(1)},${(25 + radius * Math.sin(angle)).toFixed(1)}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 50 50" className="size-full">
      <polygon points={points} fill="#d9663f" stroke="#1e1a24" strokeWidth="2" strokeLinejoin="round" />
      <circle cx="25" cy="25" r="14.5" fill="none" stroke="#f7ecd7" strokeWidth="1.5" />
      <path d="M18 25.5l5 5 9.5 -10.5" fill="none" stroke="#f7ecd7" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
