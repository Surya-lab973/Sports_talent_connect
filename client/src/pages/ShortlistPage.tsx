import { Link } from 'react-router-dom';
import { AthleteCard } from '../components/AthleteCard';
import { EmptyState, ErrorState, LoadingState } from '../components/StatusViews';
import { useCoach } from '../context/CoachContext';
import { MAX_COMPARE_ATHLETES } from '../types';

export function ShortlistPage() {
  const {
    shortlist,
    compareIds,
    shortlistIds,
    loading,
    mutatingId,
    error,
    reload,
    toggleShortlist,
    toggleCompare,
    clearShortlist,
  } = useCoach();

  const compareFull = compareIds.size >= MAX_COMPARE_ATHLETES;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Shortlist</h1>
          <p className="mt-1 text-sm text-slate-600">
            Athletes saved to your personal scouting board.
          </p>
        </div>

        {shortlist.length > 0 ? (
          <button
            type="button"
            disabled={mutatingId === 'shortlist-clear'}
            onClick={() => void clearShortlist()}
            className="rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-60"
          >
            Clear shortlist
          </button>
        ) : null}
      </div>

      {loading ? (
        <LoadingState message="Loading your shortlist…" />
      ) : error ? (
        <ErrorState
          title="Could not load shortlist"
          message={error}
          onRetry={() => void reload()}
        />
      ) : shortlist.length === 0 ? (
        <EmptyState
          title="Your shortlist is empty"
          description="Save promising prospects from the Discover page to track them here."
          action={
            <Link
              to="/discover"
              className="inline-flex rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              Discover athletes
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shortlist.map((athlete) => (
            <AthleteCard
              key={athlete.id}
              athlete={athlete}
              isShortlisted={shortlistIds.has(athlete.id)}
              isCompared={compareIds.has(athlete.id)}
              compareFull={compareFull}
              busy={mutatingId === athlete.id}
              onToggleShortlist={(item) => void toggleShortlist(item)}
              onToggleCompare={(item) => void toggleCompare(item)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
