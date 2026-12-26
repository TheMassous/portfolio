import { useEffect, useState } from "react";
import { room, type Locale } from "@/content/portfolio";
import styles from "./right.module.css";

/** The hands of the painted clock, at the time of the visitor's device. */
export function Clock({ locale }: { locale: Locale }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    // Right after each second starts, so that it never drifts.
    const wait = () => {
      timer = setTimeout(() => {
        setNow(new Date());
        wait();
      }, 1005 - (Date.now() % 1000));
    };
    wait();
    return () => clearTimeout(timer);
  }, []);

  const seconds = now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds();
  const time = now.toLocaleTimeString(locale === "fr" ? "fr-FR" : "en-US", { hour: "numeric", minute: "2-digit" });
  const hand = (turns: number) => ({ transform: `rotate(${turns}turn)` });
  return (
    <div role="img" aria-label={`${room.clock[locale]} : ${time}`} className={styles.clock}>
      <svg viewBox="-134 -134 268 268" className="block size-full" strokeLinecap="round">
        {/* In whole turns since midnight: they never go backwards. */}
        <g data-hand="hour" style={hand(seconds / 43200)}>
          <path d="M0 14V-60" stroke="#1e1a24" strokeWidth="9" />
        </g>
        <g data-hand="minute" style={hand(Math.floor(seconds / 60) / 60)}>
          <path d="M0 18V-92" stroke="#1e1a24" strokeWidth="5.5" />
        </g>
        <g data-hand="second" className={styles.second} style={hand(seconds / 60)}>
          <path d="M0 24V-100" stroke="#d9562b" strokeWidth="2.5" />
        </g>
        <circle r="7" fill="#1e1a24" />
        <circle r="3" fill="#d9562b" />
      </svg>
    </div>
  );
}
