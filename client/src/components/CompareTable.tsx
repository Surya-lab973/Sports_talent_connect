import { Link } from 'react-router-dom';
import type { Athlete, SportConfig } from '../types';
import { RatingBadge } from './RatingBadge';

interface CompareTableProps {
  athletes: Athlete[];
  sameSportConfig: SportConfig | null;
  busyId: string | null;
  onRemove: (athlete: Athlete) => void;
}

interface CommonNumericRow {
  label: string;
  getValue: (a: Athlete) => number;
  format: (a: Athlete) => string;
  highlightMax: boolean;
}

const COMMON_NUMERIC_ROWS: CommonNumericRow[] = [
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

function BestBadge() {
  return (
    <span className="ml-1.5 inline-flex items-center rounded bg-teal-700 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-white uppercase">
      Best
    </span>
  );
}

export function CompareTable({
  athletes,
  sameSportConfig,
  busyId,
  onRemove,
}: CompareTableProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200/90 bg-white shadow-xs">
      <table className="w-full min-w-[540px] border-collapse text-left text-sm">
        <caption className="sr-only">Side-by-side athlete comparison</caption>
        <thead>
          <tr className="border-b border-slate-200 bg-slate-100/90">
            <th
              scope="col"
              className="sticky left-0 z-10 w-44 bg-slate-100 px-4 py-3.5 text-[11px] font-bold tracking-widest text-slate-600 uppercase"
            >
              Field
            </th>
            {athletes.map((athlete) => (
              <th key={athlete.id} scope="col" className="min-w-[170px] px-4 py-3 align-top">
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
                  className="mt-1 inline-flex min-h-11 items-center rounded px-1 text-xs font-medium text-red-700 hover:text-red-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-50 sm:mt-2 sm:min-h-0 sm:px-0"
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
              Age group
            </th>
            {athletes.map((athlete) => (
              <td key={athlete.id} className="px-4 py-3 text-slate-900">
                {athlete.ageGroup}
              </td>
            ))}
          </tr>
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
              Location
            </th>
            {athletes.map((athlete) => (
              <td key={athlete.id} className="px-4 py-3 text-slate-900">
                {athlete.location || athlete.region}
              </td>
            ))}
          </tr>

          {sameSportConfig ? (
            <>
              <tr className="bg-slate-50/90">
                <th
                  scope="row"
                  className="sticky left-0 z-10 bg-slate-50 px-4 py-2.5 text-[11px] font-bold tracking-widest text-slate-700 uppercase"
                >
                  {sameSportConfig.label} metrics
                </th>
                <td colSpan={athletes.length} className="bg-slate-50/90 px-4 py-2.5" />
              </tr>
              {sameSportConfig.metrics.map((metric) => {
                const numericValues = athletes
                  .map((a) => a.metrics[metric.key])
                  .filter((v): v is number => typeof v === 'number' && Number.isFinite(v));
                const hasDistinct = new Set(numericValues).size > 1;
                const bestVal =
                  athletes.length > 1 && numericValues.length > 1 && hasDistinct
                    ? metric.direction === 'lower'
                      ? Math.min(...numericValues)
                      : Math.max(...numericValues)
                    : null;

                return (
                  <tr key={metric.key}>
                    <th
                      scope="row"
                      className="sticky left-0 z-10 bg-white px-4 py-3 text-xs font-semibold text-slate-700"
                    >
                      <span>{metric.label}</span>
                      <span className="mt-0.5 block text-[10px] font-normal text-slate-500">
                        {metric.direction === 'lower' ? 'Lower is better' : 'Higher is better'}
                      </span>
                    </th>
                    {athletes.map((athlete) => {
                      const val = athlete.metrics[metric.key];
                      const isBest =
                        bestVal !== null && typeof val === 'number' && val === bestVal;
                      return (
                        <td
                          key={athlete.id}
                          className={`px-4 py-3 tabular-nums ${
                            isBest
                              ? 'bg-teal-50 font-semibold text-teal-950'
                              : 'text-slate-900'
                          }`}
                        >
                          {typeof val === 'number' ? (
                            <>
                              <span>
                                {val} {metric.unit}
                              </span>
                              {isBest ? <BestBadge /> : null}
                            </>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </>
          ) : null}

          <tr className="bg-slate-50/90">
            <th
              scope="row"
              className="sticky left-0 z-10 bg-slate-50 px-4 py-2.5 text-[11px] font-bold tracking-widest text-slate-700 uppercase"
            >
              Common fields
            </th>
            <td colSpan={athletes.length} className="bg-slate-50/90 px-4 py-2.5" />
          </tr>

          {COMMON_NUMERIC_ROWS.map((row) => {
            const values = athletes.map((a) => row.getValue(a));
            const maxVal = athletes.length > 1 && row.highlightMax ? Math.max(...values) : null;
            const hasDistinctValues = new Set(values).size > 1;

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
                  const isBest = maxVal !== null && hasDistinctValues && val === maxVal;
                  return (
                    <td
                      key={athlete.id}
                      className={`px-4 py-3 tabular-nums ${
                        isBest ? 'bg-teal-50 font-semibold text-teal-950' : 'text-slate-900'
                      }`}
                    >
                      <span>{row.format(athlete)}</span>
                      {isBest ? <BestBadge /> : null}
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
