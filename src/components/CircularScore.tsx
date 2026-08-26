interface CircularScoreProps {
  score: number;
  size?: number;
  stroke?: number;
  color?: string;
  label?: string;
  emoji?: string;
}

export function CircularScore({
  score,
  size = 200,
  stroke = 14,
  color = '#6366F1',
  label,
  emoji,
}: CircularScoreProps) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s ease-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-bold text-white" style={{ lineHeight: 1 }}>
          {score}
        </span>
        <span className="text-sm text-slate-400 mt-1">/ 100</span>
        {emoji && <span className="text-2xl mt-1">{emoji}</span>}
        {label && <span className="text-sm font-medium mt-1" style={{ color }}>{label}</span>}
      </div>
    </div>
  );
}
