import { Link } from 'react-router-dom';
import { CompareTable } from '../components/CompareTable';
import { EmptyState, ErrorState, LoadingState } from '../components/StatusViews';
import { useCoach } from '../context/CoachContext';
import { MAX_COMPARE_ATHLETES } from '../types';

export function ComparePage() {
  const { compare, loading, mutatingId, error, reload, toggleCompare, clearCompare } = useCoach();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Compare athletes</h1>
          <p className="mt-1 text-sm text-slate-600">
            Side-by-side breakdown for up to {MAX_COMPARE_ATHLETES} athletes. Top scores are
            highlighted.
          </p>
        </div>

        {compare.length > 0 ? (
          <button
            type="button"
            disabled={mutatingId === 'compare-clear'}
            onClick={() => void clearCompare()}
            className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-60"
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
          description="Select the Compare button on up to four athletes from Discover or your Shortlist."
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
              Add at least one more athlete from{' '}
              <Link to="/discover" className="font-semibold underline">
                Discover
              </Link>{' '}
              or{' '}
              <Link to="/shortlist" className="font-semibold underline">
                Shortlist
              </Link>{' '}
              to highlight top metrics side by side.
            </p>
          ) : null}
          <CompareTable
            athletes={compare}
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
