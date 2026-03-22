interface ScoreRingProps {
  score: number | null;
  size?: number;
  strokeWidth?: number;
}

const ScoreRing = ({ score, size = 56, strokeWidth = 5 }: ScoreRingProps) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = score != null ? Math.min(100, Math.max(0, score)) : 0;
  const offset = circumference - (pct / 100) * circumference;

  const color =
    score == null ? "#94a3b8" :
    score >= 70   ? "#16a34a" :
    score >= 50   ? "#ca8a04" :
                    "#dc2626";

  return (
    <div
      className="relative rounded-full bg-card shadow-md border border-border/60 flex items-center justify-center"
      style={{ width: size, height: size }}
      aria-label={score != null ? `ציון התאמה: ${Math.round(score)}` : "ציון לא זמין"}
    >
      <svg
        width={size}
        height={size}
        style={{ position: "absolute", top: 0, left: 0, transform: "rotate(-90deg)" }}
      >
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e2e8f0" strokeWidth={strokeWidth} />
        {score != null && (
          <circle
            cx={size / 2} cy={size / 2} r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 0.5s ease" }}
          />
        )}
      </svg>
      <span className="relative z-10 text-xs font-bold leading-none" style={{ color, fontSize: size < 50 ? 10 : 11 }}>
        {score != null ? Math.round(score) : "—"}
      </span>
    </div>
  );
};

export default ScoreRing;
