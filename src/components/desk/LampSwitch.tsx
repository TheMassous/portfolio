import { ui, type Locale } from "@/content/portfolio";
import styles from "./desk.module.css";

/** The lamp painted in the room: its foot, with the switch, and its shade can be pressed. */
export function LampSwitch({ on, locale, onToggle }: { on: boolean; locale: Locale; onToggle: () => void }) {
  const label = (on ? ui.lampOff : ui.lampOn)[locale];
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onToggle}
      className={`${styles.lamp} cursor-pointer rounded-lg outline-offset-4 [-webkit-tap-highlight-color:transparent] hover:z-20 focus-visible:z-20 focus-visible:outline-3 focus-visible:outline-glow`}
    >
      <span aria-hidden className={styles.knob} />
      <span
        aria-hidden
        className={`${styles.lampLabel} pointer-events-none absolute left-0 rounded-md border-2 border-ink bg-paper px-2.5 py-1 text-sm font-semibold whitespace-nowrap text-ink`}
      >
        {label}
      </span>
    </button>
  );
}
