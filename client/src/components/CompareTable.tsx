import { Link } from 'react-router-dom';
import type { Athlete } from '../types';
import { RatingBadge } from './RatingBadge';

interface CompareTableProps {
  athletes: Athlete[];
  busyId: string | null;
  onRemove: (athlete: Athlete) => void;
}

interface NumericRow {
  label: string;
  getValue: (a: Athlete) => number;
  format: (a: Athlete) => string;
  highlightMax: boolean;
}

const NUMERIC_ROWS: NumericRow[] = [
  {
    label: 'Overall rating',
    getValue: (a) => a.overallRating,
    format: (a) => String(a.overallRating),
    highlightMax: true,
  },
  {
    label: 'Speed',
    getValue: (a) => a.speedScore,
    format: (a) => String(a.speedScore),
    highlightMax: true,
  },
  {
    label: 'Agility',
    getValue: (a) => a.agilityScore,
    format: (a) => String(a.agilityScore),
    highlightMax: true,
  },
  {
    label: 'Endurance',
    getValue: (a) => a.enduranceScore,
    format: (a) => String(a.enduranceScore),
    highlightMax: true,
  },
  {
    label: 'Tactical IQ',
    getValue: (a) => a.tacticalScore,
    format: (a) => String(a.tacticalScore),
    highlightMax: true,
  },
  {
    label: 'Height',
    getValue: (a) => a.heightCm,
    format: (a) => `${a.heightCm} cm`,
    highlightMax: false,
  },
  {
    label: 'Weight',
    getValue: (a) => a.weightKg,
    format: (a) => `${a.weightKg} kg`,
    highlightMax: false,
  },
];

export function CompareTable({ athletes, busyId, onRemove }: CompareTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
      <table className="w-full min-w-[540px] border-collapse text-left text-sm">
        <caption className="sr-only">Side-by-side athlete comparison</caption>
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50">
            <th
              scope="col"
              className="sticky left-0 z-10 w-36 bg-slate-50 px-4 py-3 text-xs font-semibold tracking-wide text-slate-600 uppercase"
            >
              Metric
            </th>
            {athletes.map((athlete) => (
              <th key={athlete.id} scope="col" className="min-w-[160px] px-4 py-3 align-top">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      to={`/athletes/${athlete.id}`}
                      className="block truncate font-semibold text-slate-900 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
                    >
                      {athlete.displayName}
                    </Link>
                    <p className="mt-0.5 text-xs font-normal text-slate-600">
                      {athlete.sport} · {athlete.position}
                    </p>
                  </div>
                  <RatingBadge rating={athlete.overallRating} />
                </div>
                <button
                  type="button"
                  onClick={() => onRemove(athlete)}
                  disabled={busyId === athlete.id}
                  className="mt-2 rounded text-xs font-medium text-red-700 hover:text-red-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-50"
                >
                  Remove
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          <tr>
            <th
              scope="row"
              className="sticky left-0 z-10 bg-white px-4 py-3 text-xs font-semibold text-slate-700"
            >
              Class year
            </th>
            {athletes.map((athlete) => (
              <td key={athlete.id} className="px-4 py-3 text-slate-900 tabular-nums">
                {athlete.graduationYear}
              </td>
            ))}
          </tr>
          <tr>
            <th
              scope="row"
              className="sticky left-0 z-10 bg-white px-4 py-3 text-xs font-semibold text-slate-700"
            >
              Region
            </th>
            {athletes.map((athlete) => (
              <td key={athlete.id} className="px-4 py-3 text-slate-900">
                {athlete.region}
              </td>
            ))}
          </tr>
          <tr>
            <th
              scope="row"
              className="sticky left-0 z-10 bg-white px-4 py-3 text-xs font-semibold text-slate-700"
            >
              Signature stat
            </th>
            {athletes.map((athlete) => (
              <td key={athlete.id} className="px-4 py-3 text-slate-900">
                <span className="font-semibold tabular-nums">
                  {athlete.primaryStatValue} {athlete.primaryStatUnit}
                </span>
                <span className="block text-xs text-slate-500">{athlete.primaryStatLabel}</span>
              </td>
            ))}
          </tr>

          {NUMERIC_ROWS.map((row) => {
            const maxVal =
              athletes.length > 1 && row.highlightMax
                ? Math.max(...athletes.map((a) => row.getValue(a)))
                : null;

            return (
              <tr key={row.label}>
                <th
                  scope="row"
                  className="sticky left-0 z-10 bg-white px-4 py-3 text-xs font-semibold text-slate-700"
                >
                  {row.label}
                </th>
                {athletes.map((athlete) => {
                  const val = row.getValue(athlete);
                  const isBest = maxVal !== null && val === maxVal;
                  return (
                    <td
                      key={athlete.id}
                      className={`px-4 py-3 tabular-nums ${
                        isBest
                          ? 'bg-teal-50/70 font-semibold text-teal-900'
                          : 'text-slate-900'
                      }`}
                    >
                      {row.format(athlete)}
                    </td>
                  );
                })}
              </tr>
            );
          })}

          <tr>
            <th
              scope="row"
              className="sticky left-0 z-10 bg-white px-4 py-3 text-xs font-semibold text-slate-700"
            >
              Strengths
            </th>
            {athletes.map((athlete) => (
              <td key={athlete.id} className="px-4 py-3 align-top">
                {athlete.strengths.length > 0 ? (
                  <ul className="flex flex-wrap gap-1">
                    {athlete.strengths.map((tag) => (
                      <li
                        key={tag}
                        className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-700"
                      >
                        {tag}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="text-xs text-slate-500">None listed</span>
                )}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
