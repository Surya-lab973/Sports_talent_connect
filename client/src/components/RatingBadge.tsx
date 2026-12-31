export function RatingBadge({ rating }: { rating: number }) {
  const tone =
    rating >= 90
      ? 'bg-teal-50 text-teal-800 ring-teal-600/25'
      : rating >= 85
        ? 'bg-sky-50 text-sky-800 ring-sky-600/25'
        : 'bg-slate-100 text-slate-800 ring-slate-500/20';

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ring-1 ring-inset ${tone}`}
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
      <div className="mb-1 flex items-center justify-between text-xs">
        <span className="font-medium text-slate-700">{label}</span>
        <span className="font-semibold text-slate-900 tabular-nums">{clamped}</span>
      </div>
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-slate-200"
        role="progressbar"
        aria-label={label}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-teal-700 transition-all"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
