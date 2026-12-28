const STEM = "#4f7a45";

type FlowerProps = { x: number; y: number; scale?: number; petal: string; center: string; lean?: number };

/** A flower on a stem, drawn with its base at (x, y). */
function Flower({ x, y, scale = 1, petal, center, lean = 0 }: FlowerProps) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${lean}) scale(${scale})`}>
      <path d="M0 0C-3-22 3-44 0-62" stroke={STEM} strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M0-24C-14-26-20-36-18-44 -8-42-2-34 0-24Z" fill={STEM} opacity="0.85" />
      <g transform="translate(0 -64)">
        {[0, 72, 144, 216, 288].map((angle) => (
          <ellipse key={angle} cx="0" cy="-9" rx="6.5" ry="10.5" fill={petal} transform={`rotate(${angle})`} />
        ))}
        <circle r="5.5" fill={center} />
      </g>
    </g>
  );
}

/** A few blades of grass. */
function Tuft({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${scale})`}
      d="M-9 0C-9-10-13-16-16-20 -8-16-4-8-3 0ZM-2 0C-3-14 0-24 2-30 6-22 6-10 4 0ZM5 0C6-8 10-14 16-18 14-10 12-4 11 0Z"
      fill="#3f6338"
    />
  );
}

const PINK = "#f2a9bd";
const PURPLE = "#b9a6e8";
const PEACH = "#f4b08a";
const GOLD = "#f1d778";
const CREAM = "#fff6dc";

/** The meadow at the foot of every signed-in page. Hidden on the landing page (see globals.css). */
export function Meadow() {
  return (
    <div className="meadow" aria-hidden="true">
      <svg viewBox="0 0 1440 200" preserveAspectRatio="xMidYMax slice" focusable="false">
        {/* far hill */}
        <path d="M0 96C160 58 330 78 520 66S900 34 1130 62 1360 70 1440 56V200H0Z" fill="#c4d8ae" />
        <Flower x={210} y={104} scale={0.7} petal={PURPLE} center={GOLD} lean={-4} />
        <Flower x={640} y={90} scale={0.62} petal={PINK} center={CREAM} lean={3} />
        <Flower x={1010} y={84} scale={0.7} petal={PEACH} center={GOLD} lean={-3} />
        <Flower x={1330} y={96} scale={0.65} petal={PURPLE} center={CREAM} lean={4} />

        {/* middle hill */}
        <path d="M0 132C220 98 420 124 660 108S1080 82 1260 106 1400 116 1440 108V200H0Z" fill="#9cba84" />
        <Flower x={90} y={142} scale={0.95} petal={PINK} center={GOLD} lean={-3} />
        <Flower x={380} y={136} scale={0.85} petal={PEACH} center={CREAM} lean={4} />
        <Flower x={760} y={120} scale={0.9} petal={PURPLE} center={GOLD} lean={-4} />
        <Flower x={1130} y={112} scale={0.95} petal={PINK} center={CREAM} lean={3} />
        <Flower x={1390} y={126} scale={0.85} petal={PEACH} center={GOLD} lean={-3} />

        {/* near hill */}
        <path d="M0 166C260 138 520 160 780 148S1200 130 1440 152V200H0Z" fill="#6f9a5b" />
        <Tuft x={40} y={176} scale={1.1} />
        <Tuft x={300} y={170} />
        <Tuft x={560} y={178} scale={1.2} />
        <Tuft x={880} y={166} />
        <Tuft x={1180} y={170} scale={1.15} />
        <Tuft x={1410} y={176} />
        <Flower x={180} y={178} scale={1.15} petal={PURPLE} center={CREAM} lean={4} />
        <Flower x={470} y={176} scale={1.05} petal={PINK} center={GOLD} lean={-4} />
        <Flower x={700} y={170} scale={1.2} petal={PEACH} center={CREAM} lean={3} />
        <Flower x={1000} y={164} scale={1.1} petal={PURPLE} center={GOLD} lean={-3} />
        <Flower x={1290} y={172} scale={1.15} petal={PINK} center={CREAM} lean={4} />

        {/* ground */}
        <path d="M0 188C300 176 700 186 1100 178S1360 182 1440 180V200H0Z" fill="#4f6f45" />
      </svg>
    </div>
  );
}
