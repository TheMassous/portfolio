import { ease, part } from "../intro";
import type { Region, Scene } from "../types";
import { HatArt } from "./drawings";
import { Part, Stage, spring, useClock, type SceneProps } from "./kit";
import styles from "../project.module.css";

const HAT: Region = [22, 57, 56, 43];
const QUIZ = {
  fr: { question: "Quelle est la plus grande planète ?", answers: ["Mars", "Jupiter", "Vénus"] },
  en: { question: "Which planet is the largest?", answers: ["Mars", "Jupiter", "Venus"] },
};
const RIGHT = 1;
const TIP = [0.52, 0.86] as const;
/** Where the sparks end: x and y in % of the width, size, delay. */
const SPARKS = [[-44, -18, 7, 0], [-49, -46, 5, 0.05], [-43, -74, 6, 0.1], [43, -75, 7, 0.08], [49, -44, 5, 0.02], [40, -12, 6, 0.06], [-22, -6, 4, 0.12], [24, -2, 4, 0.1]];

/** The hat tips over, and a quiz comes out of it with a few sparks. */
function Teachini(props: SceneProps) {
  const clock = useClock(props, 0.5);
  const { question, answers } = QUIZ[props.locale];
  const out = (t: number, delay = 0) => part(t, [0.84 + delay, 1.24 + delay]);
  /** From inside the hat to its place. `dx` and `dy` lead back to the hat. */
  const card = (dx: number, dy: number, turn: number, delay: number) => (t: number) => {
    const p = spring(out(t, delay));
    return { x: dx * (1 - p), y: dy * (1 - p), scale: 0.12 + 0.88 * p, rotate: turn * p, opacity: part(out(t, delay), [0, 0.15]) };
  };
  const turn = (t: number) => 180 * ease(part(t, TIP));

  return (
    <Stage {...props} region={HAT}>
      <Part clock={clock} at={[2, 10, 44, 38]} className={styles.card} pose={card(26, 42, -13, 0.08)}>
        <Lines color="#9bd0f0" />
      </Part>
      <Part clock={clock} at={[54, 10, 44, 38]} className={styles.card} pose={card(-26, 42, 12, 0.12)}>
        <Lines color="#f3b28f" />
      </Part>
      <Part clock={clock} at={[17, 5, 66, 49.5]} className={styles.card} pose={card(0, 48, -2, 0)}>
        <p className="text-[4.9cqw] leading-[1.15] font-extrabold">{question}</p>
        {answers.map((answer, i) => (
          <div key={answer} className={styles.answer}>
            {i === RIGHT && <Part clock={clock} at={[0, 0, 100, 100]} className="rounded-[1.6cqw] bg-[#8fdc9b]" pose={(t) => ({ opacity: part(t, [1.45, 1.52]) })} />}
            <span className="relative">{answer}</span>
            {i === RIGHT && (
              <Part clock={clock} at={[84, 15, 11, 70]} pose={(t) => ({ scale: spring(part(t, [1.48, 1.66])), opacity: part(t, [1.48, 1.5]) })}>
                <svg viewBox="0 0 20 20" className="size-full">
                  <path d="M3 11l5 5L17 4" fill="none" stroke="#1e1a24" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Part>
            )}
          </div>
        ))}
      </Part>
      {SPARKS.map(([x, y, size, delay]) => (
        <Part
          key={`${x} ${y}`}
          clock={clock}
          at={[50 - size / 2, 66, size, size * 0.9]}
          pose={(t) => {
            const p = part(t, [0.8 + delay, 1.35 + delay]);
            const e = 1 - (1 - p) ** 3;
            return { x: x * e, y: y * e, rotate: 160 * e, scale: 0.3 + 0.7 * e, opacity: part(p, [0, 0.1]) * (1 - 0.25 * p) };
          }}
        >
          <svg viewBox="0 0 20 20" className="size-full">
            <path d="M10 0Q11 9 20 10Q11 11 10 20Q9 11 0 10Q9 9 10 0Z" fill="#ffc46e" />
          </svg>
        </Part>
      ))}
      <Part clock={clock} at={HAT} pose={(t) => ({ rotate: turn(t), y: -9 * Math.sin(Math.PI * part(t, TIP)) })}>
        <HatArt />
        <Part clock={clock} at={[0, 0, 100, 100]} pose={(t) => ({ opacity: turn(t) > 100 ? 1 : 0 })}>
          <HatArt under />
        </Part>
      </Part>
    </Stage>
  );
}

/** A card with drawn lines instead of text. */
function Lines({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 100 70" className="w-full">
      <circle cx="14" cy="14" r="11" fill={color} stroke="#1e1a24" strokeWidth="3" />
      <path d="M36 14H92M4 40H94M4 58H70" stroke="#1e1a24" strokeOpacity="0.3" strokeWidth="7" strokeLinecap="round" />
    </svg>
  );
}

export const teachini: Scene = {
  Scene: Teachini,
  aspect: 0.9,
  night: "#120c22",
  halo: "150 120 230",
  region: () => HAT,
  times: { fly: [0, 0.5], light: [0.42, 0.7], settle: [1.7, 2.15], text: [1.85, 2.25], end: 2.25 },
};
