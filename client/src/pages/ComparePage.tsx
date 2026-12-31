import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CompareTable } from '../components/CompareTable';
import { EmptyState, ErrorState, LoadingState } from '../components/StatusViews';
import { useCoach } from '../context/CoachContext';
import { api } from '../lib/api';
import { MAX_COMPARE_ATHLETES, type SportsConfigResponse } from '../types';

export function ComparePage() {
  const { compare, loading, mutatingId, error, reload, toggleCompare, clearCompare } = useCoach();
  const [sportsConfig, setSportsConfig] = useState<SportsConfigResponse | null>(null);

  useEffect(() => {
    void api
      .getSports()
      .then((res) => setSportsConfig(res))
      .catch(() => setSportsConfig(null));
  }, []);

  const uniqueSports = new Set(compare.map((athlete) => athlete.sport));
  const isMixedSports = uniqueSports.size > 1;
  const firstSport = compare[0]?.sport;
  const sameSportConfig =
    !isMixedSports && firstSport && sportsConfig ? sportsConfig.configs[firstSport] : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
            Compare athletes
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Side-by-side comparison for 2–{MAX_COMPARE_ATHLETES} athletes with the best metric
            highlighted.
          </p>
        </div>

        {compare.length > 0 ? (
          <button
            type="button"
            disabled={mutatingId === 'compare-clear'}
            onClick={() => void clearCompare()}
            className="inline-flex min-h-11 items-center rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-60 sm:min-h-0"
          >
            Clear comparison
          </button>
        ) : null}
      </div>

      {loading ? (
        <LoadingState message="Loading comparison list…" />
      ) : error ? (
        <ErrorState
          title="Could not load comparison list"
          message={error}
          onRetry={() => void reload()}
        />
      ) : compare.length === 0 ? (
        <EmptyState
          title="No athletes selected to compare"
          description={`Select Compare on 2–${MAX_COMPARE_ATHLETES} athletes from Discover or your Shortlist.`}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link
                to="/discover"
                className="inline-flex rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                Discover athletes
              </Link>
              <Link
                to="/shortlist"
                className="inline-flex rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                Open shortlist
              </Link>
            </div>
          }
        />
      ) : (
        <div className="space-y-3">
          {compare.length === 1 ? (
            <p className="rounded-lg border border-sky-200 bg-sky-50 px-3.5 py-2 text-sm text-sky-900">
              Select 1–2 more athletes from{' '}
              <Link to="/discover" className="font-semibold underline">
                Discover
              </Link>{' '}
              or{' '}
              <Link to="/shortlist" className="font-semibold underline">
                Shortlist
              </Link>{' '}
              to compare side by side and highlight the best metrics.
            </p>
          ) : null}

          {isMixedSports ? (
            <p
              role="note"
              className="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2 text-sm text-amber-900"
            >
              Selected athletes play different sports ({Array.from(uniqueSports).join(', ')}), so
              only common fields are shown.
            </p>
          ) : null}

          <CompareTable
            athletes={compare}
            sameSportConfig={sameSportConfig}
            busyId={mutatingId}
            onRemove={(athlete) => void toggleCompare(athlete)}
          />

          <p className="text-xs text-slate-500">
            Tip: on narrow screens, scroll horizontally inside the table to view all selected
            athletes.
          </p>
        </div>
      )}
    </div>
  );
}
