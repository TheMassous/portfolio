import { ease, part } from "../intro";
import type { Region, Scene } from "../types";
import { BirdArt, WingArt } from "./drawings";
import { Part, Stage, spring, useClock, type SceneProps } from "./kit";
import styles from "../project.module.css";

const BIRD: Region = [31, 0, 38, 30];
/** Example messages, not real ones. */
const MOODS = [
  { color: "#8fdc9b", mouth: "M9 14Q14 20 19 14", name: { fr: "Positif", en: "Positive" }, posts: { fr: ["J’adore !", "Quelle belle journée"], en: ["Love it!", "What a great day"] } },
  { color: "#cdd6e0", mouth: "M9 16H19", name: { fr: "Neutre", en: "Neutral" }, posts: { fr: ["Il est midi", "Réunion à 15 h"], en: ["It’s noon", "Meeting at 3 pm"] } },
  { color: "#f79a8b", mouth: "M9 18Q14 12 19 18", name: { fr: "Négatif", en: "Negative" }, posts: { fr: ["Encore en retard…", "Très déçu"], en: ["Late again…", "Not happy"] } },
];

/** The bird flies in and lets its messages go: each one lands with the others of the same mood. */
function Twitter(props: SceneProps) {
  const clock = useClock(props, 0.55);
  const beat = (t: number) => Math.sin(t * 34) * (1 - part(t, [0.75, 1])) * part(t, [0, 0.1]);
  return (
    <Stage {...props} region={BIRD}>
      {MOODS.map(({ color, mouth, name, posts }, column) => (
        <div key={name.en}>
          <Part
            clock={clock}
            at={[column * 34.5, 38, 31, 14]}
            className="text-center font-bold"
            pose={(t) => ({ scale: spring(part(t, [0.65 + column * 0.05, 0.85 + column * 0.05])) })}
          >
            <svg viewBox="0 0 28 28" className="mx-auto size-[8cqw]">
              <circle cx="14" cy="14" r="12.5" fill={color} stroke="#1e1a24" strokeWidth="2" />
              <path d={`M10 9v2M18 9v2${mouth}`} fill="none" stroke="#1e1a24" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            <span className="text-[4.2cqw] leading-tight">{name[props.locale]}</span>
          </Part>
          {posts[props.locale].map((post, i) => {
            const from = 0.8 + ((column * 2 + i * 3) % 6) * 0.1;
            const y = 57 + i * 21;
            return (
              <Part
                key={post}
                clock={clock}
                at={[column * 34.5, y, 31, 18]}
                className={styles.post}
                pose={(t) => {
                  const p = part(t, [from, from + 0.32]);
                  const e = ease(p);
                  return {
                    // From the bird, up a little, then down into its column.
                    x: (34.5 - column * 34.5) * (1 - e),
                    y: ((15 - y) / 0.9) * (1 - e) - 9 * Math.sin(Math.PI * p),
                    scale: 0.15 + 0.85 * e,
                    rotate: (column - 1) * -25 * (1 - e),
                    opacity: part(p, [0, 0.12]),
                  };
                }}
              >
                <span style={{ background: color }} />
                {post}
              </Part>
            );
          })}
        </div>
      ))}
      <Part
        clock={clock}
        at={BIRD}
        pose={(t) => {
          const fly = Math.sin(Math.PI * part(t, [0, 0.8]));
          return { y: -8 * fly + 1.5 * beat(t), rotate: 7 * fly };
        }}
      >
        <BirdArt />
        <Part clock={clock} at={[38, 46, 43, 39]} origin="10% 25%" pose={(t) => ({ rotate: -38 * Math.abs(beat(t)) - 30 * beat(t) })}>
          <WingArt />
        </Part>
      </Part>
    </Stage>
  );
}

export const twitter: Scene = {
  Scene: Twitter,
  aspect: 0.9,
  night: "#0a1a2b",
  halo: "100 180 235",
  region: () => BIRD,
  times: { fly: [0, 0.6], light: [0.35, 0.7], settle: [1.7, 2.15], text: [1.85, 2.25], end: 2.25 },
};
