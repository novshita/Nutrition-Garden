"use client";

import { useState } from "react";

const FLOWER_COLOURS = ["#f2a7c0", "#f6b48f", "#b9a6e8", "#f6d98b"];
// Where the flowers sit in the meadow, in the order they appear as the garden grows.
const FLOWER_SPOTS: [number, number][] = [
  [70, 470], [530, 478], [130, 430], [470, 440], [200, 505], [410, 512], [40, 400],
  [560, 415], [215, 468], [385, 476], [160, 500], [440, 500], [95, 360], [505, 370],
];

/** How many flowers a garden with this many growth points shows (always at least a few). */
export function flowerCount(points: number): number {
  return Math.max(3, Math.min(FLOWER_SPOTS.length, 3 + Math.floor(points / 8)));
}

/**
 * The sunny garden with the bunny, the fairy and flowers. It grows with the person's points:
 * more flowers, a crown from stage 2, a scarf from stage 3, butterflies from stage 4. Click the bunny.
 */
export function GardenScene({ points, stage }: { points: number; stage: number }) {
  const [hop, setHop] = useState(0);
  const flowers = FLOWER_SPOTS.slice(0, flowerCount(points));

  return (
    <div className="arch bg-[#dfe9d4] leading-[0]">
      <svg
        viewBox="0 0 600 720"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="A sunny garden with a bunny, flowers and a glowing fairy"
        className="block h-auto w-full"
      >
        <defs>
          <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#cfe0e8" />
            <stop offset="0.7" stopColor="#f7f0df" />
          </linearGradient>
          <radialGradient id="gSun">
            <stop offset="0" stopColor="#fff8d8" stopOpacity="0.95" />
            <stop offset="1" stopColor="#fff8d8" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="gFairy">
            <stop offset="0" stopColor="#fff6cf" stopOpacity="1" />
            <stop offset="0.4" stopColor="#ffe2a8" stopOpacity="0.5" />
            <stop offset="1" stopColor="#ffe2a8" stopOpacity="0" />
          </radialGradient>
          <g id="gFl">
            {[0, 72, 144, 216, 288].map((r) => (
              <ellipse key={r} cx="0" cy="-13" rx="8" ry="14" transform={`rotate(${r})`} />
            ))}
            <circle cx="0" cy="0" r="6" fill="#ffd98a" />
          </g>
        </defs>
        <rect width="600" height="720" fill="url(#gSky)" />
        <circle cx="470" cy="170" r="170" fill="url(#gSun)" />
        <path d="M0 470 C120 430 240 450 340 440 C440 430 520 410 600 430 L600 720 L0 720Z" fill="#bcd3a8" />
        <path d="M0 540 C140 500 300 520 420 500 C500 488 560 496 600 490 L600 720 L0 720Z" fill="#98bb82" />
        <path d="M0 610 C160 570 330 590 600 560 L600 720 L0 720Z" fill="#6a9a58" />

        {/* tall foxglove stalks at each side, swaying gently */}
        <g className="origin-bottom-left [animation:sway_6s_ease-in-out_infinite]" style={{ transformOrigin: "44px 650px" }}>
          <path d="M44 650 C42 560 52 420 42 250" fill="none" stroke="#5f8f4f" strokeWidth="4" strokeLinecap="round" />
          <g fill="#f2b6c6" stroke="#d8869c" strokeWidth="1.2">
            <path d="M44 600 q-26 -2 -34 22 q14 14 38 4z" /><path d="M47 550 q26 -2 34 20 q-14 14 -36 4z" />
            <path d="M45 500 q-22 -2 -30 18 q12 12 32 4z" /><path d="M46 452 q22 -2 28 16 q-12 11 -30 3z" />
            <path d="M44 406 q-18 -2 -24 14 q10 10 26 3z" /><path d="M45 362 q16 -2 22 12 q-9 9 -24 3z" />
          </g>
          <circle cx="43" cy="336" r="6" fill="#d8869c" /><circle cx="42" cy="316" r="5" fill="#d8869c" />
        </g>
        <g style={{ transformOrigin: "556px 650px", animation: "sway 7s ease-in-out infinite reverse" }}>
          <path d="M556 650 C558 570 548 450 558 300" fill="none" stroke="#5f8f4f" strokeWidth="4" strokeLinecap="round" />
          <g fill="#f2b6c6" stroke="#d8869c" strokeWidth="1.2">
            <path d="M556 604 q26 -2 34 22 q-14 14 -38 4z" /><path d="M554 556 q-26 -2 -34 20 q14 14 36 4z" />
            <path d="M557 510 q22 -2 30 18 q-12 12 -32 4z" /><path d="M556 464 q-22 -2 -28 16 q12 11 30 3z" />
            <path d="M558 420 q18 -2 24 14 q-10 10 -26 3z" /><path d="M557 378 q-16 -2 -22 12 q9 9 24 3z" />
          </g>
          <circle cx="558" cy="352" r="6" fill="#d8869c" /><circle cx="559" cy="334" r="5" fill="#d8869c" />
        </g>

        <g fill="#fff" opacity="0.95">
          {[[90, 650], [210, 690], [330, 660], [470, 690], [520, 640], [150, 700]].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r="3" />
          ))}
        </g>
        <g fill="#f6b3c4">
          {[[120, 672], [260, 700], [400, 676], [500, 710], [70, 700]].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r="3" />
          ))}
        </g>
        <g fill="#b9a6e8">
          {[[180, 660], [360, 704], [440, 652], [30, 680]].map(([x, y]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r="3" />
          ))}
        </g>

        {/* flowers that bloom as the garden earns points */}
        {flowers.map(([x, y], i) => (
          <g
            key={`${x}-${y}`}
            style={{
              transformOrigin: `${x}px ${y + 130}px`,
              animation: `bloom 0.8s cubic-bezier(0.16,1,0.3,1) ${0.15 * i}s both`,
            }}
          >
            <path
              d={`M${x} ${y + 12} C${x - 6} ${y + 50} ${x + 6} ${y + 90} ${x} ${y + 130}`}
              fill="none"
              stroke="#4f8044"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <use href="#gFl" fill={FLOWER_COLOURS[i % 4]} transform={`translate(${x} ${y}) scale(${0.9 + (i % 3) * 0.2})`} />
          </g>
        ))}

        {/* the bunny: click to make it hop */}
        <ellipse cx="302" cy="630" rx="84" ry="10" fill="#2f4a2b" opacity="0.28" />
        <g
          key={hop}
          onClick={() => setHop((n) => n + 1)}
          style={{
            cursor: "pointer",
            transformOrigin: "300px 630px",
            animation: hop > 0 ? "hop 0.7s cubic-bezier(0.34,1.56,0.64,1)" : undefined,
          }}
        >
          <title>Your bunny. Click to say hello.</title>
          <g transform="translate(300 592) scale(1.7)">
            <g fill="#fffaf2" stroke="#d9c8b4" strokeWidth="1.2">
              <circle cx="-34" cy="-6" r="9" /><ellipse cx="0" cy="-8" rx="42" ry="30" />
              <circle cx="38" cy="-36" r="22" />
              <ellipse cx="31" cy="-74" rx="7" ry="22" transform="rotate(-8 31 -74)" />
              <ellipse cx="50" cy="-72" rx="7" ry="22" transform="rotate(10 50 -72)" />
            </g>
            <ellipse cx="31" cy="-74" rx="3.4" ry="15" fill="#f2a7c0" transform="rotate(-8 31 -74)" />
            <ellipse cx="50" cy="-72" rx="3.4" ry="15" fill="#f2a7c0" transform="rotate(10 50 -72)" />
            <circle cx="46" cy="-40" r="2.4" fill="#2a1c2e" /><circle cx="58" cy="-34" r="2.2" fill="#e8849f" />
            <circle cx="48" cy="-30" r="4.5" fill="#f2a7c0" opacity="0.5" />
            <g opacity={stage >= 2 ? 1 : 0} style={{ transition: "opacity 0.6s" }}>
              <use href="#gFl" fill="#f6d98b" transform="translate(27 -58) scale(0.3)" />
              <use href="#gFl" fill="#f2a7c0" transform="translate(38 -61) scale(0.34)" />
              <use href="#gFl" fill="#b9a6e8" transform="translate(49 -58) scale(0.3)" />
            </g>
            <g opacity={stage >= 3 ? 1 : 0} style={{ transition: "opacity 0.6s" }}>
              <path d="M14 -20 q16 12 34 0 l3 9 q-20 13 -40 2z" fill="#e58aa5" />
              <path d="M18 -10 l-5 22 l10 -3 l2 -16z" fill="#d8869c" />
            </g>
          </g>
        </g>

        <g className="float">
          <g transform="translate(470 250)">
            <circle r="58" fill="url(#gFairy)" />
            <ellipse cx="-14" cy="-6" rx="14" ry="7" fill="#fff" opacity="0.8" transform="rotate(-30 -14 -6)" />
            <ellipse cx="14" cy="-6" rx="14" ry="7" fill="#fff" opacity="0.8" transform="rotate(30 14 -6)" />
            <circle r="5" fill="#fff" />
          </g>
        </g>

        <g opacity={stage >= 4 ? 1 : 0} style={{ transition: "opacity 0.6s" }}>
          <g className="float" transform="translate(150 330) rotate(-12)">
            <ellipse cx="-9" cy="-4" rx="10" ry="14" fill="#f2a7c0" transform="rotate(-20 -9 -4)" />
            <ellipse cx="9" cy="-4" rx="10" ry="14" fill="#f6d98b" transform="rotate(20 9 -4)" />
            <rect x="-1" y="-10" width="2" height="22" rx="1" fill="#6b4a4a" />
          </g>
          <g className="float" style={{ animationDelay: "-2s" }} transform="translate(420 380) rotate(14)">
            <ellipse cx="-9" cy="-4" rx="10" ry="14" fill="#b9a6e8" transform="rotate(-20 -9 -4)" />
            <ellipse cx="9" cy="-4" rx="10" ry="14" fill="#f2a7c0" transform="rotate(20 9 -4)" />
            <rect x="-1" y="-10" width="2" height="22" rx="1" fill="#6b4a4a" />
          </g>
        </g>
      </svg>
    </div>
  );
}
