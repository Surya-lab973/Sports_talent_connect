import { useCallback, useEffect, useState } from 'react';
import { AthleteCard } from '../components/AthleteCard';
import { FilterBar } from '../components/FilterBar';
import { EmptyState, ErrorState, LoadingState } from '../components/StatusViews';
import { useCoach } from '../context/CoachContext';
import { api } from '../lib/api';
import {
  MAX_COMPARE_ATHLETES,
  type Athlete,
  type AthleteFilters,
} from '../types';

const DEFAULT_FILTERS: AthleteFilters = {
  q: '',
  sport: '',
  position: '',
  graduationYear: '',
  sort: 'rating_desc',
  page: 1,
};

export function DiscoverPage() {
  const { shortlistIds, compareIds, mutatingId, toggleShortlist, toggleCompare } = useCoach();

  const [filters, setFilters] = useState<AthleteFilters>(DEFAULT_FILTERS);
  const [athletes, setAthletes] = useState<Athlete[]>([]);
  const [positions, setPositions] = useState<string[]>([]);
  const [graduationYears, setGraduationYears] = useState<number[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadAthletes = useCallback(async (activeFilters: AthleteFilters) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getAthletes(activeFilters);
      setAthletes(data.athletes);
      setTotal(data.pagination.total);
      setTotalPages(data.pagination.totalPages);
      setPositions(data.facets.positions);
      setGraduationYears(data.facets.graduationYears);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load athletes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadAthletes(filters);
    }, filters.q ? 220 : 0);

    return () => window.clearTimeout(timer);
  }, [filters, loadAthletes]);

  function handleFilterChange(next: Partial<AthleteFilters>): void {
    setFilters((prev) => ({ ...prev, ...next }));
  }

  function handleReset(): void {
    setFilters(DEFAULT_FILTERS);
  }

  const compareFull = compareIds.size >= MAX_COMPARE_ATHLETES;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Discover athletes</h1>
          <p className="mt-1 text-sm text-slate-600">
            Browse emerging fictional prospects, build a shortlist, and compare up to{' '}
            {MAX_COMPARE_ATHLETES} side by side.
          </p>
        </div>
        <p className="text-sm font-medium text-slate-700 tabular-nums" aria-live="polite">
          {loading ? 'Updating…' : `${total} ${total === 1 ? 'athlete' : 'athletes'} found`}
        </p>
      </div>

      <FilterBar
        filters={filters}
        positions={positions}
        graduationYears={graduationYears}
        onChange={handleFilterChange}
        onReset={handleReset}
      />

      {loading ? (
        <LoadingState message="Loading athlete profiles…" />
      ) : error ? (
        <ErrorState
          title="Could not load athletes"
          message={error}
          onRetry={() => void loadAthletes(filters)}
        />
      ) : athletes.length === 0 ? (
        <EmptyState
          title="No athletes match these filters"
          description="Try broadening your search term or resetting the sport, position, and class year filters."
          action={
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
            >
              Reset filters
            </button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {athletes.map((athlete) => (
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

          {totalPages > 1 ? (
            <nav
              aria-label="Pagination"
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm"
            >
              <button
                type="button"
                disabled={filters.page <= 1}
                onClick={() => handleFilterChange({ page: filters.page - 1 })}
                className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <span className="font-medium text-slate-700 tabular-nums">
                Page {filters.page} of {totalPages}
              </span>
              <button
                type="button"
                disabled={filters.page >= totalPages}
                onClick={() => handleFilterChange({ page: filters.page + 1 })}
                className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-800 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </nav>
          ) : null}
        </>
      )}
    </div>
  );
}
