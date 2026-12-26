import { useId, type ReactNode } from "react";
import { ROAD_END, ROAD_HEIGHT, ROAD_PATH, ROAD_SOUSSE, ROAD_START, ROAD_WIDTH, roadAt } from "./road";
import styles from "./story.module.css";

const INK = "#1e1a24";
const line = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Monastir, Sousse, Calais. Children are drawn on top, in road units. */
export function RoadArt({ className, children }: { className?: string; children?: ReactNode }) {
  // The road can be on the page twice (animated and still): gradients need their own names.
  const id = useId();
  return (
    <svg viewBox={`0 0 ${ROAD_WIDTH} ${ROAD_HEIGHT}`} className={className} aria-hidden>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#d98a55" />
          <stop offset="0.4" stopColor="#8a5a72" />
          <stop offset="0.7" stopColor="#2d3f70" />
          <stop offset="1" stopColor="#14254a" />
        </linearGradient>
        <linearGradient id={`${id}dusk`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2={ROAD_HEIGHT}>
          <stop offset="0" stopColor="#0b1730" stopOpacity="0.75" />
          <stop offset="0.65" stopColor="#0b1730" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}sea`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#3f7f9b" />
          <stop offset="1" stopColor="#1f3f6b" />
        </linearGradient>
        <linearGradient id={`${id}land`} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#d59a5c" />
          <stop offset="0.45" stopColor="#b9854f" />
          <stop offset="0.72" stopColor="#4d6b55" />
          <stop offset="1" stopColor="#35544d" />
        </linearGradient>
      </defs>
      {/* The sky and the ground go on outside the viewBox: portrait screens show that part too. */}
      <rect y="-500" width={ROAD_WIDTH} height="1500" fill={`url(#${id}sky)`} />
      <rect y="-500" width={ROAD_WIDTH} height="1500" fill={`url(#${id}dusk)`} />
      {[...STARS, ...HIGH_STARS].map(([x, y, r]) => (
        <circle key={`${x} ${y}`} cx={x} cy={y} r={r} fill="#fff" opacity="0.8" />
      ))}
      <circle cx="840" cy="430" r="78" fill="#ffcf87" />

      {/* Far land and sea */}
      <rect y="520" width={ROAD_WIDTH} height="880" fill={`url(#${id}sea)`} />
      <path d="M0 520H3600" {...line} strokeWidth="3" />
      <path d="M1880 575h70M2010 560h50M2180 585h90M2330 555h60M1950 720h80M2110 770h110M2300 730h70M2420 790h60M1870 915h60M1930 950h100M2120 1000h70M2290 930h90M2430 1030h60M1850 1050h60" stroke="#cfe3ee" strokeOpacity="0.55" strokeWidth="6" strokeLinecap="round" />

      {/* Bridge over the sea */}
      <g fill="#6d5a58" {...line}>
        {[1840, 2000, 2160, 2320, 2480].map((x) => (
          <path key={x} d={`M${x - 20} 640h40l25.926 700h-91.852z`} />
        ))}
      </g>
      <g fill="none" {...line} strokeWidth="4">
        {[1840, 2000, 2160, 2320].map((x) => (
          <path key={x} d={`M${x + 20} 720Q${x + 80} 640 ${x + 140} 720`} />
        ))}
      </g>

      {/* Near land */}
      <path d="M-20 600C200 570 420 600 640 590S1000 640 1180 590S1560 560 1690 620C1760 660 1790 760 1800 920V1400H-20Z" fill={`url(#${id}land)`} {...line} />
      <path d="M2540 1400V920C2545 780 2560 660 2620 600C2760 540 2900 590 3060 580S3400 540 3620 570V1400Z" fill={`url(#${id}land)`} {...line} />

      {/* Below the picture: stones and grass on the ground */}
      <g fill="none" stroke={INK} strokeOpacity="0.35" strokeWidth="5" strokeLinecap="round">
        {GROUND.map(([x, y]) => (
          <path key={x} d={`M${x} ${y}q18 -20 40 -4t34 6M${x + 90} ${y + 34}h34`} />
        ))}
      </g>

      <Flag x={870} y={625} top={265}>
        <path d="M0 -20H180V140H0Z" fill="#e70013" />
        <circle cx="90" cy="60" r="30" fill="#fff" />
        <circle cx="88" cy="60" r="22.5" fill="#e70013" />
        <circle cx="94.5" cy="60" r="18" fill="#fff" />
        <polygon points="82.5,60.0 91.8,63.1 91.8,72.8 97.6,64.9 106.9,67.9 101.2,60.0 106.9,52.1 97.6,55.1 91.8,47.2 91.8,56.9" fill="#e70013" />
      </Flag>
      <Flag x={2838} y={610} top={205}>
        <path d="M0 -20H60V140H0Z" fill="#000091" />
        <path d="M60 -20H120V140H60Z" fill="#fff" />
        <path d="M120 -20H180V140H120Z" fill="#e1000f" />
      </Flag>
      <Monastir />
      <Sousse />
      <Calais />

      {/* The road */}
      <path d={ROAD_PATH} fill="none" stroke={INK} strokeWidth="74" transform="translate(0 28)" />
      <path d={ROAD_PATH} fill="none" stroke="#5d5560" strokeWidth="64" transform="translate(0 28)" />
      <path d={ROAD_PATH} fill="none" stroke="#f7ecd7" strokeWidth="6" strokeDasharray="44 34" transform="translate(0 30)" />

      {children}
    </svg>
  );
}

const STARS = Array.from({ length: 46 }, (_, i) => [
  1500 + ((i * 457) % 2080),
  30 + ((i * 193) % 380),
  2 + (i % 3) * 1.2,
]);

const HIGH_STARS = Array.from({ length: 34 }, (_, i) => [
  1100 + ((i * 619) % 2480),
  -325 + ((i * 151) % 315),
  2 + (i % 3) * 1.2,
]);
/** All below the bottom of the landscape picture. */
const GROUND = [...Array(9).keys()].map((i) => [40 + i * 190, 960 + ((i * 67) % 110)]).concat(
  [...Array(5).keys()].map((i) => [2620 + i * 195, 970 + ((i * 59) % 100)]),
);

/** Road signs, so each can light up when the ball gets there. */
export const CITIES = [
  { name: "Monastir", x: ROAD_START + 150 },
  { name: "Sousse", x: ROAD_SOUSSE + 160 },
  { name: "France, Calais", x: ROAD_END + 110 },
];

export function CitySign({ name, x }: { name: string; x: number }) {
  const y = roadAt(x).y + 92;
  // Commas and spaces take next to no room.
  const width = 60 + name.replace(/[, ]/g, "").length * 27;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0v80" stroke={INK} strokeWidth="14" strokeLinecap="round" />
      <rect x={-width / 2} y="-14" width={width} height="78" rx="12" fill="#f7ecd7" {...line} />
      <text y="41" textAnchor="middle" fontSize="48" fontWeight="700" fill={INK} fontFamily="inherit">
        {name}
      </text>
    </g>
  );
}

/** A flag on its pole, standing at (x, y). The children are its colors, 180 by 120. */
function Flag({ x, y, top, children }: { x: number; y: number; top: number; children: ReactNode }) {
  const id = useId();
  const wave = "M0 0Q45 -13 90 0T180 0V120Q135 133 90 120T0 120Z";
  return (
    <g transform={`translate(${x} ${top})`}>
      <path d={`M0 ${y - top}V-14`} stroke={INK} strokeWidth="13" strokeLinecap="round" />
      <path d={`M0 ${y - top}V-14`} stroke="#d9cdb8" strokeWidth="5" strokeLinecap="round" />
      <circle cy="-20" r="9" fill="#ffd98f" {...line} strokeWidth="4" />
      <g transform="translate(5 0)">
        <g className={styles.flag}>
          <clipPath id={id}>
            <path d={wave} />
          </clipPath>
          <g clipPath={`url(#${id})`}>{children}</g>
          <path d={wave} fill="none" {...line} />
        </g>
      </g>
    </g>
  );
}

function Palm({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} {...line}>
      <path d="M-9 0C-4 -70 2 -120 14 -178L30 -174C20 -120 14 -60 14 0Z" fill="#8a5a3a" />
      <path d="M22 -178C-10 -230 -70 -220 -96 -170C-60 -186 -20 -190 22 -178C60 -236 116 -216 138 -164C104 -186 62 -190 22 -178C0 -160 -44 -150 -58 -104C-26 -136 0 -150 22 -178C48 -160 84 -150 98 -106C70 -136 44 -152 22 -178Z" fill="#4c7a4a" />
    </g>
  );
}

/** The ribat, with its round tower. */
function Monastir() {
  return (
    <g fill="#e8c48d" {...line}>
      <path d="M330 610V430h24v-22h30v22h30v-22h30v22h30v-22h30v22h30v-22h30v22h30v-22h30v22h20V610Z" />
      <path d="M400 430V270h16v-22h22v22h20v-22h22v22h20v-22h22v22h14V430Z" fill="#f0d3a3" />
      <path d="M452 330q14 -26 28 0v34h-28zM556 610v-70q34 -52 68 0v70z" fill="#5b3b36" />
      <path d="M360 490h12v34h-12zM420 490h12v34h-12zM500 490h12v34h-12z" fill="#5b3b36" />
      <Palm x={250} y={612} />
      <Palm x={720} y={604} s={0.85} />
    </g>
  );
}

/** White houses, blue doors, and the wall of the medina. */
function Sousse() {
  return (
    <g fill="#f4ead8" {...line}>
      <path d="M1330 590V360h90v-60h70v290Z" fill="#e9dcc4" />
      <path d="M1100 604V440h140v164ZM1230 596V390h130v206Z" />
      <path d="M1420 594V440h150v154Z" />
      <path d="M1490 440q38 -70 76 0Z" fill="#f8f2e6" />
      <path d="M1148 604v-72q22 -34 44 0v72zM1470 594v-76q24 -36 48 0v76z" fill="#2f78a8" />
      <path d="M1265 430h34v44h-34zM1310 430h30v44h-30zM1360 400h30v40h-30zM1442 330h26v36h-26z" fill="#2f78a8" />
      <Palm x={1040} y={610} s={0.95} />
      <Palm x={1625} y={606} s={0.8} />
    </g>
  );
}

/** The belfry and the lighthouse. */
function Calais() {
  return (
    <g {...line}>
      <path d="M2700 580V210h84V580Z" fill="#f1ece2" />
      <path d="M2690 210h104v-20h-104zM2712 190v-56h60v56z" fill="#2c2f45" />
      <path d="M2704 134q38 -46 76 0z" fill="#2c2f45" />
      <path d="M2722 146h40v34h-40z" fill="#ffd98f" />
      <path d="M2728 580v-54h28v54zM2732 300h20v34h-20zM2732 410h20v34h-20z" fill="#2c2f45" />
      <path d="M2900 588V440h380v148Z" fill="#a4513c" />
      <path d="M2888 440l56 -66h292l56 66z" fill="#3a3f58" />
      <path d="M3170 588V230h96v358Z" fill="#b65f45" />
      <path d="M3160 230h116l-20 -50h-76zM3190 180l28 -100l28 100z" fill="#3a3f58" />
      <circle cx="3218" cy="292" r="32" fill="#f7ecd7" />
      <path d="M3218 292v-20M3218 292l14 8" />
      <g fill="#ffd98f">
        <path d="M2930 480h36v54h-36zM2992 480h36v54h-36zM3054 480h36v54h-36zM3116 480h32v54h-32zM3200 380h36v60h-36z" />
      </g>
    </g>
  );
}
