
function MiniCard({
  x,
  y,
  h,
  image = false,
  hero = false,
}: {
  x: number;
  y: number;
  h: number;
  image?: boolean;
  hero?: boolean;
}) {
  const textY = image ? y + 44 : y + 12;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={68}
        height={h}
        rx={8}
        strokeWidth={hero ? 1.5 : 1}
        className={hero ? "fill-surface stroke-ink" : "fill-canvas stroke-line"}
      />
      {image && (
        <rect
          x={x + 6}
          y={y + 6}
          width={56}
          height={30}
          rx={4}
          className="fill-highlight/70"
        />
      )}
      <rect
        x={x + 8}
        y={textY}
        width={44}
        height={6}
        rx={3}
        className="fill-ink/60"
      />
      <rect
        x={x + 8}
        y={textY + 14}
        width={28}
        height={5}
        rx={2.5}
        className="fill-line"
      />
      {hero && (
        <rect
          x={x + 8}
          y={y + 33}
          width={22}
          height={6}
          rx={3}
          className="fill-highlight"
        />
      )}
    </g>
  );
}

const COLUMN_X = [12, 112, 212];

export function AuthIllustration() {
  return (
    <svg
      viewBox="0 0 312 360"
      role="presentation"
      className="h-auto w-full max-w-sm overflow-visible"
    >
      <defs>
        <radialGradient id="auth-glow-gradient">
          <stop
            offset="0%"
            style={{ stopColor: "var(--highlight)", stopOpacity: 0.55 }}
          />
          <stop
            offset="100%"
            style={{ stopColor: "var(--highlight)", stopOpacity: 0 }}
          />
        </radialGradient>
      </defs>

      {COLUMN_X.map((x) => (
        <g key={x}>
          <rect
            x={x}
            y={24}
            width={88}
            height={300}
            rx={12}
            className="fill-surface stroke-line"
          />
          <rect
            x={x + 10}
            y={38}
            width={36}
            height={6}
            rx={3}
            className="fill-ink"
          />
        </g>
      ))}

      <MiniCard x={22} y={58} h={44} />
      <MiniCard x={22} y={110} h={44} />
      <MiniCard x={22} y={162} h={44} />

      <MiniCard x={122} y={58} h={80} image />

      <MiniCard x={222} y={58} h={44} />

      <rect
        x={222}
        y={104}
        width={68}
        height={4}
        rx={2}
        className="auth-slot fill-highlight"
      />

      <g className="auth-fly">
        <circle
          cx={156}
          cy={168}
          r={64}
          fill="url(#auth-glow-gradient)"
          className="auth-lift"
        />
        <rect
          x={125}
          y={153}
          width={68}
          height={44}
          rx={8}
          className="auth-lift fill-black/20"
        />
        <MiniCard x={122} y={146} h={44} hero />
      </g>
    </svg>
  );
}
