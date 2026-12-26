import * as m from "motion/react-m";
import styles from "./desk.module.css";

/** What Adem says, next to his head. */
export function SpeechBubble({ text, visible }: { text: string; visible: boolean }) {
  return (
    <m.p
      aria-hidden={!visible}
      initial={false}
      animate={visible ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.8 }}
      transition={{ type: "spring", stiffness: 320, damping: 22, opacity: { duration: 0.15 } }}
      className={`pointer-events-none absolute z-10 w-max rounded-xl border-2 border-ink bg-paper px-3 py-2 text-[clamp(0.8125rem,1.15vw,1.0625rem)] leading-snug font-semibold whitespace-pre-line text-ink ${styles.bubble}`}
    >
      {text}
    </m.p>
  );
}
