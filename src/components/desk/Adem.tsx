import type { Variants } from "motion/react";
import * as m from "motion/react-m";
import { profile, ui, type Locale } from "@/content/portfolio";
import { hand } from "./art";
import { Picture } from "./DeskObject";
import styles from "./desk.module.css";

/** The hand of the room picture is covered while this one waves, and shows again once it is back in place. */
const swap = {
  rest: { opacity: 0, transition: { delay: 0.3, duration: 0 } },
  active: { opacity: 1, transition: { duration: 0 } },
};
const wave: Variants = {
  rest: { rotate: 0, transition: { duration: 0.25, ease: "easeOut" } },
  active: { rotate: [0, 16, -13, 16, -13, 0], transition: { duration: 1.7, ease: "easeInOut", repeat: Infinity, repeatDelay: 0.35 } },
};
const reveal = { rest: { opacity: 0, y: 6 }, active: { opacity: 1, y: 0 } };

/** Adem, painted in the room: he waves on hover, and leads to his LinkedIn page. */
export function Adem({ locale, loading }: { locale: Locale; loading: "eager" | "lazy" }) {
  return (
    <m.a
      href={profile.linkedin}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ui.linkedin[locale]}
      initial="rest"
      animate="rest"
      whileHover="active"
      whileFocus="active"
      whileTap="active"
      className={`${styles.adem} group outline-none [-webkit-tap-highlight-color:transparent]`}
    >
      <m.span aria-hidden variants={swap} className={styles.hand}>
        <Picture {...hand.behind} loading={loading} />
        <m.span variants={wave} className={`absolute inset-0 ${styles.palm}`}>
          <Picture {...hand.palm} loading={loading} />
        </m.span>
        <Picture {...hand.sleeve} loading={loading} />
      </m.span>
      <span aria-hidden className={styles.silhouette} />
      <span aria-hidden className={`${styles.ademRing} rounded-lg group-focus-visible:outline-3 group-focus-visible:outline-glow`} />
      <span aria-hidden className={`${styles.ademLabel} z-20`}>
        <m.span
          variants={reveal}
          transition={{ duration: 0.16 }}
          className="block rounded-md border-2 border-ink bg-paper px-2.5 py-1 text-sm font-semibold whitespace-nowrap text-ink"
        >
          LinkedIn
        </m.span>
      </span>
    </m.a>
  );
}
