import { useId } from "react";

const INK = "#1e1a24";
const line = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** A plane flying to the right, around (0, 0), with the trail it leaves: over the boy and over the sea in the story, then outside the window of the desk. */
export function Plane() {
  const id = useId();
  return (
    <g>
      <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#fff" stopOpacity="0" />
        <stop offset="1" stopColor="#fff" stopOpacity="0.6" />
      </linearGradient>
      <path d="M-540 2L-120 -9V-1ZM-500 22L-40 20V29Z" fill={`url(#${id})`} />
      <g {...line}>
        {/* Far wing, body, tail, near wing with its engine */}
        <path d="M18 -20L-22 -64H-2L52 -20Z" fill="#b9b4b0" />
        <path d="M-122 -14C-60 -26 40 -28 76 -24C104 -20 122 -8 122 0C122 12 96 20 64 20H-40C-80 18 -110 4 -122 -14Z" fill="#f7ecd7" />
        <path d="M-120 -14L-140 -70H-112L-72 -21Z" fill="#d9663f" />
        <path d="M-112 -6L-146 -16H-126L-86 -4Z" fill="#d9663f" />
        <path d="M84 -22C96 -20 106 -15 112 -9H86Z" fill="#8fc3dc" />
        <path d="M2 24h34q10 8 0 18h-34q-8 -9 0 -18z" fill="#d9cdb8" />
        <path d="M34 6L-36 62H-60L-22 6Z" fill="#e3d6bf" />
      </g>
      <path d="M-66 -9h9v9h-9zM-46 -10h9v9h-9zM-26 -11h9v9h-9zM-6 -11h9v9h-9zM14 -11h9v9h-9zM34 -11h9v9h-9zM54 -11h9v9h-9z" fill="#ffc65c" stroke={INK} strokeWidth="2.5" />
    </g>
  );
}
