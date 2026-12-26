import { ease, part } from "../intro";
import type { Region, Scene } from "../types";
import { BlockArt, CatArt } from "./drawings";
import { Part, Stage, spring, useClock, type SceneProps } from "./kit";
import styles from "../project.module.css";

const TRIO: Region = [8, 52, 84, 47];
/** Each block starts where it is on the desk, relative to its place in the word: x and y in % of the width. */
const BLOCKS = [
  { letter: "C", color: "#c8442f", x: 6, y: -9, turn: -360 },
  { letter: "A", color: "#2c6fb0", x: 0, y: 1, turn: 360 },
  { letter: "T", color: "#2f8a4c", x: -6, y: -9, turn: 360 },
];
const SIZE = 31;

/** The blocks tumble, show their letters and spell a word. Then the word comes to life. */
function English(props: SceneProps) {
  const clock = useClock(props, 0.45);
  return (
    <Stage {...props} region={TRIO}>
      {BLOCKS.map(({ letter, color, x, y, turn }, i) => {
        const hop = (t: number) => part(t, [0.48 + i * 0.16, 0.92 + i * 0.16]);
        return (
          <Part
            key={letter}
            clock={clock}
            at={[1 + i * (SIZE + 1.5), 58, SIZE, SIZE * 1.1]}
            pose={(t) => {
              const p = hop(t);
              const e = ease(p);
              // A second, small bounce once it is down.
              const bounce = Math.sin(Math.PI * part(t, [0.92 + i * 0.16, 1.08 + i * 0.16]));
              return { x: x * (1 - e), y: y * (1 - e) - 30 * Math.sin(Math.PI * p) - 3 * bounce, rotate: turn * e, scale: 0.86 + 0.14 * e };
            }}
          >
            <BlockArt />
            <Part clock={clock} at={[3.5, 20, 78, 76.5]} className={styles.letter} pose={(t) => ({ opacity: part(hop(t), [0.35, 0.6]) })}>
              <span style={{ color }}>{letter}</span>
            </Part>
          </Part>
        );
      })}
      <Part
        clock={clock}
        at={[27, 13.5, 44, 48.4]}
        origin="50% 100%"
        pose={(t) => ({ scale: spring(part(t, [1.28, 1.58])), y: -6 * Math.sin(Math.PI * part(t, [1.28, 1.58])), opacity: part(t, [1.28, 1.31]) })}
      >
        <CatArt />
      </Part>
    </Stage>
  );
}

export const english: Scene = {
  Scene: English,
  aspect: 1.1,
  night: "#1a110a",
  halo: "255 180 95",
  region: () => TRIO,
  times: { fly: [0, 0.45], light: [0.4, 0.7], settle: [1.65, 2.1], text: [1.8, 2.2], end: 2.2 },
};
