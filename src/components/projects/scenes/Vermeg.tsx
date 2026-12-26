import { useTransform } from "motion/react";
import * as m from "motion/react-m";
import { part } from "../intro";
import type { Region, Scene } from "../types";
import { LaptopArt } from "./drawings";
import { Part, Stage, spring, useClock, type SceneProps } from "./kit";
import styles from "../project.module.css";

const FULL: Region = [0, 0, 100, 100];
/** A made-up file: the month in the fourth line does not exist. */
const FILE = {
  fr: ["<simulation>", "  <nom>Test A</nom>", "  <devise>EUR</devise>", "  <date>2026-13-01</date>", "  <pas>1 jour</pas>", "</simulation>"],
  en: ["<simulation>", "  <name>Test A</name>", "  <unit>EUR</unit>", "  <date>2026-13-01</date>", "  <step>1 day</step>", "</simulation>"],
};
const FOUND = { fr: "Le mois 13 n’existe pas", en: "There is no month 13" };
const ERROR = 3;
const SCAN = [0.85, 1.35] as const;

/** The laptop wakes up, a configuration file is read line by line, and the mistake is found. */
function Vermeg(props: SceneProps) {
  const clock = useClock(props, 0.5);
  const screen = useTransform(clock, (t) => part(t, [0.48, 0.66]));
  const row = (t: number) => Math.min(ERROR, Math.floor(part(t, SCAN) * (ERROR + 1)));
  const reader = useTransform(clock, (t) => `translateY(${100 * row(t)}%)`);
  const reading = useTransform(clock, (t) => (t > SCAN[0] && t < SCAN[1] ? 1 : 0));
  const error = useTransform(clock, (t) => (t >= SCAN[1] ? 1 : 0));

  return (
    <Stage {...props} region={FULL}>
      <LaptopArt />
      <m.div className={styles.code} style={{ opacity: screen }}>
        <m.span className={styles.codeRow} style={{ opacity: reading, transform: reader }} />
        <m.span className={styles.codeError} style={{ opacity: error, top: `${ERROR * 5.2 + 2.4}cqw` }} />
        {FILE[props.locale].map((text, i) => (
          <CodeLine key={text} text={text} clock={clock} from={0.6 + i * 0.03} />
        ))}
      </m.div>
      <Part clock={clock} at={[17, 49.2, 66, 9]} origin="50% 0%" pose={(t) => ({ scale: spring(part(t, [1.42, 1.62])), opacity: part(t, [1.42, 1.48]) })}>
        <p className={styles.codeNote}>{FOUND[props.locale]}</p>
      </Part>
    </Stage>
  );
}

function CodeLine({ text, clock, from }: { text: string; clock: ReturnType<typeof useClock>; from: number }) {
  const opacity = useTransform(clock, (t) => part(t, [from, from + 0.08]));
  return (
    <m.span className={styles.codeLine} style={{ opacity }}>
      {text.split(/(<[^>]+>)/).map((piece, i) => (
        <span key={i} className={piece.startsWith("<") ? "text-[#7fc4ff]" : undefined}>
          {piece}
        </span>
      ))}
    </m.span>
  );
}

export const vermeg: Scene = {
  Scene: Vermeg,
  aspect: 600 / 480,
  night: "#07101d",
  halo: "90 150 230",
  region: () => FULL,
  times: { fly: [0, 0.5], light: [0.45, 0.7], settle: [1.7, 2.15], text: [1.85, 2.25], end: 2.25 },
};
