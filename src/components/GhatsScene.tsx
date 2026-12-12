const STOPS = [
  { x: 130, y: 262, delay: "0.3s" },
  { x: 560, y: 176, delay: "1.2s" },
  { x: 905, y: 204, delay: "1.9s" },
  { x: 1290, y: 112, delay: "2.6s" },
];

/** Decorative hills with a road that draws itself from stop to stop. */
export function GhatsScene() {
  return (
    <svg
      viewBox="0 0 1440 360"
      preserveAspectRatio="xMidYMax slice"
      className="block h-56 w-full sm:h-80"
      aria-hidden="true"
    >
      <path
        fill="var(--ridge-far)"
        d="M0 190 L150 120 L260 165 L420 70 L540 130 L700 60 L860 140 L1010 80 L1180 150 L1310 50 L1440 110 V360 H0Z"
      />
      <path
        fill="var(--ridge-mid)"
        d="M0 260 L190 190 L350 235 L560 150 L740 225 L905 178 L1080 235 L1290 86 L1440 190 V360 H0Z"
      />
      <path
        fill="var(--ridge-near)"
        d="M0 310 C180 260 320 320 520 290 S900 260 1090 305 S1340 270 1440 290 V360 H0Z"
      />
      <path
        className="route"
        pathLength={1}
        fill="none"
        stroke="var(--marigold)"
        strokeWidth={5}
        strokeLinecap="round"
        d="M130 262 C280 300 420 210 560 176 S780 250 905 204 S1120 240 1290 112"
      />
      {STOPS.map((stop) => (
        <circle
          key={stop.x}
          className="stop"
          style={{ animationDelay: stop.delay }}
          cx={stop.x}
          cy={stop.y}
          r={10}
          fill="var(--card)"
          stroke="var(--marigold)"
          strokeWidth={5}
        />
      ))}
    </svg>
  );
}
