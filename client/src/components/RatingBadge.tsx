export function RatingBadge({ rating }: { rating: number }) {
  const tone =
    rating >= 90
      ? 'bg-teal-700 text-white ring-teal-800/20'
      : rating >= 85
        ? 'bg-sky-50 text-sky-900 ring-sky-600/25'
        : 'bg-slate-100 text-slate-800 ring-slate-500/20';

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-lg px-2.5 py-1 text-xs font-bold tracking-tight tabular-nums ring-1 ring-inset ${tone}`}
      aria-label={`Overall rating ${rating} out of 100`}
    >
      {rating}
    </span>
  );
}

export function MetricBar({ label, value }: { label: string; value: number }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-xs">
        <span className="font-semibold tracking-wide text-slate-700 uppercase">{label}</span>
        <span className="font-bold text-slate-950 tabular-nums">{clamped}</span>
      </div>
      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80"
        role="progressbar"
        aria-label={label}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-teal-700 to-emerald-500 transition-all"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
