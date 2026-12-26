import { useId } from "react";

/** The objects of the desk, redrawn: their pictures are too small for the whole screen. */
const INK = "#1e1a24";
const line = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const svg = "absolute inset-0 size-full overflow-visible";

/** 600x480. The screen is x 88-512, y 24-284. */
export function LaptopArt() {
  const id = useId();
  // The keyboard is a trapezoid: rows get wider towards the front.
  const at = (u: number, v: number) => {
    const half = 192 + 26 * v;
    return `${(300 + (u * 2 - 1) * half).toFixed(1)} ${(326 + 62 * v).toFixed(1)}`;
  };
  return (
    <svg viewBox="0 0 600 480" className={svg}>
      <defs>
        <linearGradient id={`${id}deck`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#d5d8df" />
          <stop offset="0.5" stopColor="#eceef2" />
          <stop offset="1" stopColor="#b7bcc7" />
        </linearGradient>
        <linearGradient id={`${id}glass`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#36414c" />
          <stop offset="1" stopColor="#1d2731" />
        </linearGradient>
      </defs>
      <rect x="68" y="4" width="464" height="306" rx="16" fill="#aeb4bf" {...line} />
      <rect x="75" y="11" width="450" height="292" rx="11" fill="#20242b" />
      <rect x="88" y="24" width="424" height="260" rx="3" fill={`url(#${id}glass)`} />
      <circle cx="300" cy="17" r="2.5" fill="#59616c" />
      <path d="M64 310H536L597 448Q600 466 584 466H16Q0 466 3 448Z" fill={`url(#${id}deck)`} {...line} />
      <path d="M3 450H597" stroke="#8c93a1" strokeWidth="3" />
      <path d="M250 451h100l-6 8h-88z" fill="#9aa1ae" />
      <path d={`M${at(-0.02, -0.08)}L${at(1.02, -0.08)}L${at(1.02, 1.08)}L${at(-0.02, 1.08)}Z`} fill="#14171c" stroke="#14171c" strokeWidth="6" strokeLinejoin="round" />
      {Array.from({ length: 5 }, (_, row) =>
        Array.from({ length: 14 }, (_, col) => {
          const [u, v] = [col / 14, row / 5];
          return <path key={`${row} ${col}`} d={`M${at(u + 0.008, v + 0.03)}L${at(u + 0.063, v + 0.03)}L${at(u + 0.063, v + 0.17)}L${at(u + 0.008, v + 0.17)}Z`} fill="#3b414b" />;
        }),
      )}
      <path d="M212 398h176l7 42H205z" fill="#cfd3db" stroke="#8c93a1" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}

/** 300x600. The screen is x 16-284, y 16-584. */
export function PhoneArt() {
  return (
    <svg viewBox="0 0 300 600" className={svg}>
      <rect x="3" y="3" width="294" height="594" rx="46" fill="#8f97a5" {...line} />
      <rect x="10" y="10" width="280" height="580" rx="40" fill="#14171c" />
      <rect x="16" y="16" width="268" height="568" rx="34" fill="#232c36" />
    </svg>
  );
}

/** 400x240. */
export function DumbbellArt() {
  const head = (x: number) => (
    <g transform={`translate(${x} 0)`} {...line}>
      <path d="M0 42L28 14H88L116 42V198L88 226H28L0 198Z" fill="#4b4d55" />
      <path d="M0 42L28 14H88L116 42L92 62H24Z" fill="#82858f" strokeWidth="4" />
      <path d="M24 62H92V178H24Z" fill="#5d6069" strokeWidth="4" />
      <path d="M24 178H92L116 198L88 226H28L0 198Z" fill="#33353c" strokeWidth="4" />
    </g>
  );
  return (
    <svg viewBox="0 0 400 240" className={svg}>
      <path d="M100 100Q200 82 300 100V140Q200 158 100 140Z" fill="#6d7079" {...line} />
      <path d="M124 106Q200 94 276 106" fill="none" stroke="#a9acb5" strokeWidth="6" strokeLinecap="round" />
      <path d="M150 98l-8 44M172 96l-8 48M194 95l-8 50M216 95l-8 50M238 96l-8 48M260 98l-8 44" stroke="#44464d" strokeWidth="3" />
      {head(6)}
      {head(278)}
    </svg>
  );
}

/** 300x260, the opening at the bottom. `under` shows the inside, for when it is upside down. */
export function HatArt({ under }: { under?: boolean }) {
  const id = useId();
  return (
    <svg viewBox="0 0 300 260" className={svg}>
      <defs>
        <linearGradient id={`${id}cloth`} x1="0" x2="1">
          <stop offset="0" stopColor="#4a4573" />
          <stop offset="0.4" stopColor="#625c93" />
          <stop offset="1" stopColor="#3a365c" />
        </linearGradient>
      </defs>
      <path d="M4 214Q40 184 90 178H212Q262 186 296 214Q240 250 150 250T4 214Z" fill={`url(#${id}cloth)`} {...line} />
      <path d="M58 200C82 150 92 96 122 44C136 18 160 4 178 8C212 16 236 40 248 88C230 74 214 66 196 66C192 100 206 160 224 200Q150 232 58 200Z" fill={`url(#${id}cloth)`} {...line} />
      <path d="M150 34C130 80 142 100 124 140M196 66C186 56 176 54 166 60M112 92C122 104 110 128 104 150" fill="none" stroke="#2c2948" strokeWidth="5" strokeLinecap="round" />
      <path d="M66 180Q140 208 216 180L226 203Q146 238 56 204Z" fill="#8d80bd" {...line} />
      {under && <ellipse cx="146" cy="224" rx="106" ry="20" fill="#17142a" {...line} />}
    </svg>
  );
}

/** 320x280, looking left. The wing is apart, so it can beat. */
export function BirdArt() {
  const id = useId();
  return (
    <svg viewBox="0 0 320 280" className={svg}>
      <defs>
        <radialGradient id={`${id}body`} cx="35%" cy="25%" r="85%">
          <stop offset="0" stopColor="#a3d4f2" />
          <stop offset="0.55" stopColor="#5fa6d8" />
          <stop offset="1" stopColor="#3b7bb2" />
        </radialGradient>
      </defs>
      <path d="M214 158L296 76Q312 72 310 88L300 112Q312 112 306 124L236 200Z" fill="#4a8fc6" {...line} />
      <path d="M286 98L238 156M294 116L244 172" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
      <path d="M96 12C142 6 172 40 176 84C184 112 226 128 246 160C240 220 190 262 128 262C62 262 20 216 24 160C26 138 40 126 38 104C28 56 50 18 96 12Z" fill={`url(#${id}body)`} {...line} />
      <path d="M34 160C52 136 112 134 132 164C150 204 126 246 96 254C56 244 28 208 34 160Z" fill="#cfe8f7" opacity="0.8" />
      <path d="M42 76C24 74 8 82 4 92C14 104 34 108 46 104Q52 88 42 76Z" fill="#e9a04a" {...line} strokeWidth="4.5" />
      <path d="M6 92Q26 88 46 91" fill="none" stroke={INK} strokeWidth="3" />
      <circle cx="88" cy="76" r="13" fill={INK} />
      <circle cx="84" cy="71" r="4.5" fill="#fff" />
    </svg>
  );
}
export function WingArt() {
  return (
    <svg viewBox="0 0 140 110" className={svg}>
      <path d="M8 36C12 8 48 -2 74 16C98 34 122 58 134 86C116 98 96 98 82 90C70 102 50 98 44 86C22 82 6 62 8 36Z" fill="#4289c1" {...line} />
      <path d="M44 86C58 80 66 72 72 62M82 90C94 82 98 76 100 66" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

/** 120x120: a toy block, seen slightly from above. */
export function BlockArt() {
  return (
      <svg viewBox="0 0 120 120" className={svg}>
        <path d="M4 24L22 4H116L98 24Z" fill="#f3cf97" {...line} strokeWidth="4" />
        <path d="M98 24L116 4V98L98 116Z" fill="#b98046" {...line} strokeWidth="4" />
        <rect x="4" y="24" width="94" height="92" rx="4" fill="#dfae6d" {...line} strokeWidth="4" />
        <path d="M14 40Q50 34 88 42M12 100Q40 92 90 102" fill="none" stroke="#b98046" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
      </svg>
  );
}

/** 200x200, sitting. */
export function CatArt() {
  return (
    <svg viewBox="0 0 200 200" className={svg}>
      <path d="M146 178C190 176 192 128 170 112C160 106 152 116 160 126C172 146 156 156 136 158Z" fill="#e08a3c" {...line} />
      <path d="M56 196C48 150 66 112 100 112S152 150 144 196Z" fill="#ef9f4f" {...line} />
      <path d="M80 196C76 160 86 140 100 140S124 160 120 196Z" fill="#fbe3c0" />
      <path d="M48 66L46 14L78 34Q100 28 122 34L154 14L152 66C160 104 130 126 100 126S40 104 48 66Z" fill="#ef9f4f" {...line} />
      <path d="M100 36v18M84 38v13M116 38v13" stroke="#b9642a" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="78" cy="78" rx="7" ry="9" fill={INK} />
      <ellipse cx="122" cy="78" rx="7" ry="9" fill={INK} />
      <circle cx="75.5" cy="74" r="2.6" fill="#fff" />
      <circle cx="119.5" cy="74" r="2.6" fill="#fff" />
      <path d="M94 92h12l-6 7z" fill="#c4553f" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <path d="M100 99Q99 110 88 107M100 99Q101 110 112 107M58 92l-26 -5M58 100l-26 4M142 92l26 -5M142 100l26 4" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}
