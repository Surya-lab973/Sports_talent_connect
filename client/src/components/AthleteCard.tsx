import { Link } from 'react-router-dom';
import type { Athlete, Sport } from '../types';
import { BookmarkIcon, ScaleIcon } from './Icons';
import { RatingBadge } from './RatingBadge';

const SPORT_ACCENT: Record<Sport, string> = {
  Football: 'border-t-emerald-600',
  Cricket: 'border-t-sky-600',
  Athletics: 'border-t-amber-500',
  Basketball: 'border-t-orange-600',
  Badminton: 'border-t-teal-600',
};

interface AthleteCardProps {
  athlete: Athlete;
  isShortlisted: boolean;
  isCompared: boolean;
  compareFull: boolean;
  busy: boolean;
  onToggleShortlist: (athlete: Athlete) => void;
  onToggleCompare: (athlete: Athlete) => void;
}

export function AthleteCard({
  athlete,
  isShortlisted,
  isCompared,
  compareFull,
  busy,
  onToggleShortlist,
  onToggleCompare,
}: AthleteCardProps) {
  const compareDisabled = busy || (!isCompared && compareFull);

  return (
    <article
      className={`flex flex-col rounded-2xl border border-slate-200/90 border-t-[3px] bg-white p-5 shadow-xs transition hover:border-slate-300 hover:shadow-sm ${SPORT_ACCENT[athlete.sport]}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-[17px] leading-snug font-bold text-slate-950">
            <Link
              to={`/athletes/${athlete.id}`}
              className="rounded hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              {athlete.displayName}
            </Link>
          </h2>
          <p className="mt-1 text-xs font-medium text-slate-600">
            {athlete.sport} · {athlete.position} · {athlete.ageGroup}
          </p>
        </div>
        <RatingBadge rating={athlete.overallRating} />
      </div>

      <dl className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2.5 rounded-xl border border-slate-100 bg-slate-50/90 px-3.5 py-3 text-xs sm:grid-cols-3">
        <div>
          <dt className="text-[11px] font-medium tracking-wide text-slate-500 uppercase">Class</dt>
          <dd className="mt-0.5 font-bold text-slate-950 tabular-nums">
            {athlete.graduationYear}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] font-medium tracking-wide text-slate-500 uppercase">
            Location
          </dt>
          <dd className="mt-0.5 font-bold text-slate-950">
            {athlete.location || athlete.region}
          </dd>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <dt className="text-[11px] leading-tight font-medium tracking-wide text-slate-500 uppercase">
            {athlete.primaryStatLabel}
          </dt>
          <dd className="mt-0.5 font-bold text-slate-950 tabular-nums">
            {athlete.primaryStatValue} {athlete.primaryStatUnit}
          </dd>
        </div>
      </dl>

      {athlete.strengths.length > 0 ? (
        <ul className="mt-3.5 flex flex-wrap gap-1.5" aria-label="Key strengths">
          {athlete.strengths.slice(0, 3).map((tag) => (
            <li
              key={tag}
              className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700"
            >
              {tag}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-4">
        <button
          type="button"
          onClick={() => onToggleShortlist(athlete)}
          disabled={busy}
          aria-pressed={isShortlisted}
          aria-label={
            isShortlisted
              ? `Remove ${athlete.displayName} from shortlist`
              : `Shortlist ${athlete.displayName}`
          }
          className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-0 ${
            isShortlisted
              ? 'bg-teal-700 text-white hover:bg-teal-800'
              : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
          }`}
        >
          <BookmarkIcon className="h-3.5 w-3.5" filled={isShortlisted} />
          <span>{isShortlisted ? 'Shortlisted' : 'Shortlist'}</span>
        </button>

        <button
          type="button"
          onClick={() => onToggleCompare(athlete)}
          disabled={compareDisabled}
          aria-pressed={isCompared}
          aria-label={
            isCompared
              ? `Remove ${athlete.displayName} from comparison`
              : compareFull
                ? `Comparison list full for ${athlete.displayName}`
                : `Add ${athlete.displayName} to comparison`
          }
          className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-0 ${
            isCompared
              ? 'bg-slate-900 text-white hover:bg-slate-800'
              : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
          }`}
        >
          <ScaleIcon className="h-3.5 w-3.5" />
          <span>{isCompared ? 'Comparing' : 'Compare'}</span>
        </button>
      </div>
    </article>
  );
}
