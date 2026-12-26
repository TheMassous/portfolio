import * as m from "motion/react-m";
import { Fragment, type ReactNode } from "react";
import { VermegLogo } from "@/components/VermegLogo";
import styles from "./desk.module.css";

/** In px of the laptop pictures. Drawn on a flat screen of 200 x 123, then laid over the painted one. */
const LAPTOP = {
  wide: { size: "0 0 288 233", at: "matrix(0.988 0 0 0.991 44.4 14.9)" },
  tall: { size: "0 0 338 271", at: "matrix(0.921 -0.157 0.206 1.104 14.2 45.8)" },
};
/** In px of the phone pictures: the glass, its notch, and the middle and size of the logo. */
const PHONE = {
  wide: { size: "0 0 115 78", glass: "M11.5 13.2L46 6.6Q51 5.7 54.5 8.8L104.5 51Q107.5 54 103.5 55.2L62.5 63.8Q57 64.8 53.5 61.2L9.5 17.2Q7.5 14.2 11.5 13.2Z", notch: "M20 11.6L38.5 8.1Q38.6 10.4 36.4 10.8L23 13.3Q20.7 13.6 20 11.6Z", logo: "translate(56.5 34.5) scale(0.33)" },
  tall: { size: "0 0 119 76", glass: "M69 4.6L109.5 14.6Q113.5 15.8 110.5 19L60 62.5Q56.5 65.8 52 64.6L9 51.8Q4.6 50.2 8.4 47.2L62 6.2Q65 3.8 69 4.6Z", notch: "M79 7.1L103.5 13.1Q101.6 15.2 99 14.6L80.8 10.2Q78.4 9.4 79 7.1Z", logo: "translate(59.5 35) scale(0.4)" },
};

/** Comes on like a screen, once the desk is ready. */
function Screen({ size, only, children }: { size: string; only: string; children: ReactNode }) {
  return (
    <m.svg
      aria-hidden
      viewBox={size}
      preserveAspectRatio="none"
      className={`pointer-events-none absolute inset-0 size-full ${only}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: [0, 0.8, 0.3, 1] }}
      transition={{ duration: 0.7, delay: 0.3 }}
    >
      {children}
    </m.svg>
  );
}
const ONLY = { wide: "portrait:hidden", tall: "landscape:hidden" } as const;
const rooms = ["wide", "tall"] as const;
const BLUE = "#173a63";
/** Their light on hover, focus or tap. Same color as COOL in build-scene.mjs. */
const COOL = "#aad2ff";
const light = { rest: { opacity: 0 }, active: { opacity: 1 } };

/** Between the screen and what it shows, which stays sharp. */
function Light({ size, only, children }: { size: string; only: string; children: ReactNode }) {
  return (
    <m.svg
      aria-hidden
      viewBox={size}
      preserveAspectRatio="none"
      variants={light}
      transition={{ duration: 0.25 }}
      className={`pointer-events-none absolute inset-0 size-full overflow-visible ${only}`}
    >
      {children}
    </m.svg>
  );
}

/** The laptop is on, lamp or not: it invites to ask a question. */
export function LaptopScreen({ text }: { text: string }) {
  return rooms.map((room) => {
    const { size, at } = LAPTOP[room];
    const only = ONLY[room];
    return (
      <Fragment key={room}>
        <Screen size={size} only={only}>
          <g transform={at}>
            <rect width="200" height="123" rx="2" fill={BLUE} />
            <path d="M0 0H138L62 123H0Z" fill="#fff" opacity="0.05" />
          </g>
        </Screen>
        <Light size={size} only={only}>
          <rect transform={at} width="200" height="123" rx="2" fill={COOL} opacity="0.5" />
        </Light>
        <Screen size={size} only={only}>
          <g transform={at}>
            <g className={styles.bubbleOnScreen}>
              <path d="M22 24h156q8 0 8 8v40q0 8 -8 8H62l-16 15v-15H22q-8 0 -8 -8V32q0 -8 8 -8z" fill="#f7ecd7" />
              <text x="100" y="59" textAnchor="middle" fontSize="21" fontWeight="800" fill="#1e1a24">
                {text}
              </text>
            </g>
            <g fill="#ffc46e">
              {[0, 1, 2].map((i) => (
                <circle key={i} cx={134 + i * 17} cy="101" r="4.5" className={styles.typing} style={{ animationDelay: `${i * 0.18}s` }} />
              ))}
            </g>
          </g>
        </Screen>
      </Fragment>
    );
  });
}

/** The phone shows the logo of Vermeg. It faces the visitor: lying flat like the phone, the slash would lose its slant. */
export function PhoneScreen() {
  return rooms.map((room) => {
    const { size, glass, notch, logo } = PHONE[room];
    const only = ONLY[room];
    return (
      <Fragment key={room}>
        <Screen size={size} only={only}>
          <path d={glass} fill={BLUE} />
        </Screen>
        <Light size={size} only={only}>
          <path d={glass} fill={COOL} opacity="0.75" className={styles.phoneHalo} />
          <path d={glass} fill={COOL} opacity="0.2" />
        </Light>
        <Screen size={size} only={only}>
          <path d={notch} fill="#1e1a24" />
          <g transform={logo}>
            <VermegLogo />
          </g>
        </Screen>
      </Fragment>
    );
  });
}
