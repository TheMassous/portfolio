import { ease, part } from "../intro";
import type { Region, Scene } from "../types";
import { DumbbellArt, PhoneArt } from "./drawings";
import { Part, Stage, spring, useClock, type SceneProps } from "./kit";
import styles from "../project.module.css";

const PHONE: Region = [24, 2, 60, 96];
const DUMBBELL: Region = [0, 66, 58, 27.8];
const BARS = [38, 62, 48, 80, 56, 92, 70];

/** Two reps with the dumbbell, then the phone comes up and the app opens. The app is only sketched. */
function Gymz(props: SceneProps) {
  const clock = useClock(props, 0.5);
  const phoneFirst = props.object === "phone";
  const reps = (t: number) => Math.abs(Math.sin(2 * Math.PI * part(t, [0.5, 1.15])));
  return (
    <Stage {...props} region={gymz.region(props.object) as Region}>
      <Part
        clock={clock}
        at={PHONE}
        pose={(t) => (phoneFirst ? {} : { y: 130 * (1 - spring(part(t, [1, 1.4]))), opacity: part(t, [1, 1.04]) })}
      >
        <PhoneArt />
        <Part clock={clock} at={[5.3, 2.7, 89.4, 94.6]} className={styles.app} pose={(t) => ({ opacity: part(t, [1.3, 1.4]) })}>
          <Part clock={clock} at={[0, 7, 100, 12]} className={styles.appName} pose={(t) => ({ scale: 0.6 + 0.4 * spring(part(t, [1.32, 1.52])) })}>
            GymZ
          </Part>
          <div className={styles.appChart}>
            {BARS.map((height, i) => (
              <Part
                key={i}
                clock={clock}
                at={[i * 14.6, 100 - height, 9.6, height]}
                origin="50% 100%"
                className={i === 5 ? "rounded-t-[1cqw] bg-glow" : "rounded-t-[1cqw] bg-[#ff7a45]"}
                pose={(t) => ({ scale: ease(part(t, [1.4 + i * 0.03, 1.6 + i * 0.03])) })}
              />
            ))}
          </div>
          {[0, 1, 2].map((i) => (
            <Part
              key={i}
              clock={clock}
              at={[9, 54 + i * 13, 82, 10.5]}
              className={styles.appRow}
              pose={(t) => {
                const p = ease(part(t, [1.42 + i * 0.05, 1.62 + i * 0.05]));
                return { y: 8 * (1 - p), opacity: p };
              }}
            >
              <span />
              <span />
            </Part>
          ))}
        </Part>
      </Part>
      <Part
        clock={clock}
        at={DUMBBELL}
        pose={(t) => ({
          y: (phoneFirst ? 60 * (1 - ease(part(t, [0.35, 0.52]))) : 0) - 17 * reps(t),
          rotate: -9 - 7 * reps(t),
          opacity: phoneFirst ? part(t, [0.35, 0.4]) : 1,
        })}
      >
        <DumbbellArt />
      </Part>
    </Stage>
  );
}

export const gymz: Scene = {
  Scene: Gymz,
  aspect: 0.8,
  night: "#170d0b",
  halo: "240 120 70",
  region: (object) => (object === "phone" ? PHONE : DUMBBELL),
  times: { fly: [0, 0.5], light: [0.42, 0.7], settle: [1.7, 2.15], text: [1.85, 2.25], end: 2.25 },
};
