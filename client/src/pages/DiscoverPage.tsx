import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AthleteCard } from '../components/AthleteCard';
import { FilterBar } from '../components/FilterBar';
import { EmptyState, ErrorState, LoadingState } from '../components/StatusViews';
import { useCoach } from '../context/CoachContext';
import { api } from '../lib/api';
import {
  AGE_GROUPS,
  MAX_COMPARE_ATHLETES,
  SPORTS,
  type AgeGroup,
  type Athlete,
  type AthleteFilters,
  type AthleteSort,
  type Sport,
  type SportsConfigResponse,
} from '../types';

const VALID_SORTS: readonly AthleteSort[] = [
  'rating_desc',
  'rating_asc',
  'name_asc',
  'name_desc',
  'grad_asc',
  'grad_desc',
  'metric_asc',
  'metric_desc',
];

function parseFilters(params: URLSearchParams): AthleteFilters {
  const sportRaw = params.get('sport') ?? '';
  const sport = (SPORTS as readonly string[]).includes(sportRaw) ? (sportRaw as Sport) : '';

  const ageRaw = params.get('ageGroup') ?? '';
  const ageGroup = (AGE_GROUPS as readonly string[]).includes(ageRaw) ? (ageRaw as AgeGroup) : '';

  const sortRaw = params.get('sort') ?? 'rating_desc';
  const sort = (VALID_SORTS as readonly string[]).includes(sortRaw)
    ? (sortRaw as AthleteSort)
    : 'rating_desc';

  const pageNum = Number(params.get('page') ?? '1');
  const page = Number.isInteger(pageNum) && pageNum >= 1 ? pageNum : 1;

  const metricKey = sport ? (params.get('metricKey') ?? '') : '';
  const metricValue = metricKey ? (params.get('metricValue') ?? '') : '';

  return {
    q: params.get('q') ?? '',
    sport,
    position: params.get('position') ?? '',
    ageGroup,
    location: params.get('location') ?? '',
    graduationYear: params.get('graduationYear') ?? '',
    metricKey,
    metricValue,
    sort:
      !metricKey && (sort === 'metric_asc' || sort === 'metric_desc') ? 'rating_desc' : sort,
    page,
  };
}

function filtersToSearchParams(filters: AthleteFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set('q', filters.q.trim());
  if (filters.sport) params.set('sport', filters.sport);
  if (filters.position) params.set('position', filters.position);
  if (filters.ageGroup) params.set('ageGroup', filters.ageGroup);
  if (filters.location.trim()) params.set('location', filters.location.trim());
  if (filters.graduationYear) params.set('graduationYear', filters.graduationYear);
  if (filters.sport && filters.metricKey) {
    params.set('metricKey', filters.metricKey);
    if (filters.metricValue.trim() !== '') {
      params.set('metricValue', filters.metricValue.trim());
    }
  }
  if (filters.sort !== 'rating_desc') params.set('sort', filters.sort);
  if (filters.page > 1) params.set('page', String(filters.page));
  return params;
}

export function DiscoverPage() {
  const { shortlistIds, compareIds, mutatingId, toggleShortlist, toggleCompare } = useCoach();
  const [searchParams, setSearchParams] = useSearchParams();

  const filters = useMemo(() => parseFilters(searchParams), [searchParams]);

  const [searchDraft, setSearchDraft] = useState<string>(filters.q);
  const [locationDraft, setLocationDraft] = useState<string>(filters.location);
  const [metricValueDraft, setMetricValueDraft] = useState<string>(filters.metricValue);

  const [sportsConfig, setSportsConfig] = useState<SportsConfigResponse | null>(null);
  const [athletes, setAthletes] = useState<Athlete[]>([]);
  const [positions, setPositions] = useState<string[]>([]);
  const [locations, setLocations] = useState<string[]>([]);
  const [graduationYears, setGraduationYears] = useState<number[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Load sport configs once for dynamic benchmark filter
  useEffect(() => {
    void api
      .getSports()
      .then((res) => setSportsConfig(res))
      .catch(() => setSportsConfig(null));
  }, []);

  // Sync draft text inputs when URL changes externally (e.g., Back/Forward or Reset)
  useEffect(() => {
    setSearchDraft(filters.q);
  }, [filters.q]);

  useEffect(() => {
    setLocationDraft(filters.location);
  }, [filters.location]);

  useEffect(() => {
    setMetricValueDraft(filters.metricValue);
  }, [filters.metricValue]);

  const activeSportConfig =
    filters.sport && sportsConfig ? sportsConfig.configs[filters.sport] : null;

  const metricError = useMemo(() => {
    if (!activeSportConfig || !filters.metricKey || metricValueDraft.trim() === '') {
      return null;
    }
    const metric = activeSportConfig.metrics.find((m) => m.key === filters.metricKey);
    if (!metric) return null;
    const num = Number(metricValueDraft.trim());
    if (!Number.isFinite(num)) {
      return `Enter a valid number for ${metric.label}.`;
    }
    if (num < metric.min || num > metric.max) {
      return `${metric.label} must be between ${metric.min} and ${metric.max} ${metric.unit}.`;
    }
    return null;
  }, [activeSportConfig, filters.metricKey, metricValueDraft]);

  const updateUrlFilters = useCallback(
    (patch: Partial<AthleteFilters>, replace = false) => {
      const next = { ...filters, ...patch };
      setSearchParams(filtersToSearchParams(next), { replace });
    },
    [filters, setSearchParams]
  );

  // Debounce text inputs into URL params so sharing/reloading keeps exact state
  useEffect(() => {
    if (searchDraft === filters.q) return;
    const timer = window.setTimeout(() => {
      updateUrlFilters({ q: searchDraft, page: 1 }, true);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [searchDraft, filters.q, updateUrlFilters]);

  useEffect(() => {
    if (locationDraft === filters.location) return;
    const timer = window.setTimeout(() => {
      updateUrlFilters({ location: locationDraft, page: 1 }, true);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [locationDraft, filters.location, updateUrlFilters]);

  useEffect(() => {
    if (metricValueDraft === filters.metricValue) return;
    if (metricError) return;
    const timer = window.setTimeout(() => {
      updateUrlFilters({ metricValue: metricValueDraft, page: 1 }, true);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [metricValueDraft, filters.metricValue, metricError, updateUrlFilters]);

  const loadAthletes = useCallback(async (activeFilters: AthleteFilters) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getAthletes(activeFilters);
      setAthletes(data.athletes);
      setTotal(data.pagination.total);
      setTotalPages(data.pagination.totalPages);
      setPositions(data.facets.positions);
      setLocations(data.facets.locations ?? []);
      setGraduationYears(data.facets.graduationYears);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load athletes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (metricError) return;
    void loadAthletes(filters);
  }, [filters, metricError, loadAthletes]);

  function handleReset(): void {
    setSearchDraft('');
    setLocationDraft('');
    setMetricValueDraft('');
    setSearchParams(new URLSearchParams());
  }

  const compareFull = compareIds.size >= MAX_COMPARE_ATHLETES;

  const availablePositions =
    activeSportConfig && activeSportConfig.positions.length > 0
      ? [...activeSportConfig.positions]
      : positions;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
            Athlete directory
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Search, combine filters, set sport-specific benchmarks, and compare 2–
            {MAX_COMPARE_ATHLETES} athletes side by side.
          </p>
        </div>
        <p
          className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 tabular-nums"
          aria-live="polite"
        >
          {loading ? 'Updating…' : `${total} ${total === 1 ? 'athlete' : 'athletes'} found`}
        </p>
      </div>

      <FilterBar
        filters={filters}
        searchDraft={searchDraft}
        locationDraft={locationDraft}
        metricValueDraft={metricValueDraft}
        metricError={metricError}
        activeSportConfig={activeSportConfig}
        positions={availablePositions}
        locations={locations}
        graduationYears={graduationYears}
        onSearchChange={setSearchDraft}
        onLocationChange={setLocationDraft}
        onMetricValueChange={setMetricValueDraft}
        onChange={(next) => updateUrlFilters(next)}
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
          description="Try broadening your search, adjusting the metric benchmark, or resetting filters."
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
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
              className="flex items-center justify-between rounded-2xl border border-slate-200/90 bg-white px-4 py-3 text-sm shadow-xs"
            >
              <button
                type="button"
                disabled={filters.page <= 1}
                onClick={() => updateUrlFilters({ page: filters.page - 1 })}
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
                onClick={() => updateUrlFilters({ page: filters.page + 1 })}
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
