import {
  AGE_GROUPS,
  SPORTS,
  type AgeGroup,
  type AthleteFilters,
  type AthleteSort,
  type Sport,
  type SportConfig,
} from '../types';
import { SearchIcon } from './Icons';

interface FilterBarProps {
  filters: AthleteFilters;
  searchDraft: string;
  locationDraft: string;
  metricValueDraft: string;
  metricError: string | null;
  activeSportConfig: SportConfig | null;
  positions: string[];
  locations: string[];
  graduationYears: number[];
  onSearchChange: (value: string) => void;
  onLocationChange: (value: string) => void;
  onMetricValueChange: (value: string) => void;
  onChange: (next: Partial<AthleteFilters>) => void;
  onReset: () => void;
}

const BASE_SORT_OPTIONS: { value: AthleteSort; label: string }[] = [
  { value: 'rating_desc', label: 'Highest rating' },
  { value: 'rating_asc', label: 'Lowest rating' },
  { value: 'name_asc', label: 'Name (A–Z)' },
  { value: 'name_desc', label: 'Name (Z–A)' },
  { value: 'grad_asc', label: 'Grad year (soonest)' },
  { value: 'grad_desc', label: 'Grad year (latest)' },
];

export function FilterBar({
  filters,
  searchDraft,
  locationDraft,
  metricValueDraft,
  metricError,
  activeSportConfig,
  positions,
  locations,
  graduationYears,
  onSearchChange,
  onLocationChange,
  onMetricValueChange,
  onChange,
  onReset,
}: FilterBarProps) {
  const activeMetric =
    activeSportConfig && filters.metricKey
      ? (activeSportConfig.metrics.find((m) => m.key === filters.metricKey) ?? null)
      : null;

  const hasActiveFilters =
    Boolean(searchDraft.trim()) ||
    Boolean(filters.sport) ||
    Boolean(filters.position) ||
    Boolean(filters.ageGroup) ||
    Boolean(locationDraft.trim()) ||
    Boolean(filters.graduationYear) ||
    Boolean(filters.metricKey) ||
    Boolean(metricValueDraft.trim()) ||
    filters.sort !== 'rating_desc';

  const sortOptions: { value: AthleteSort; label: string }[] = activeMetric
    ? [
        ...BASE_SORT_OPTIONS,
        {
          value: activeMetric.direction === 'lower' ? 'metric_asc' : 'metric_desc',
          label: `${activeMetric.label} (best first)`,
        },
        {
          value: activeMetric.direction === 'lower' ? 'metric_desc' : 'metric_asc',
          label: `${activeMetric.label} (lowest first)`,
        },
      ]
    : BASE_SORT_OPTIONS;

  return (
    <section
      aria-label="Filter athletes"
      className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="sm:col-span-2 lg:col-span-2">
          <label htmlFor="filter-search" className="block text-xs font-medium text-slate-700">
            Search
          </label>
          <div className="relative mt-1">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="filter-search"
              type="search"
              value={searchDraft}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Name, position, location, strength"
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="filter-sport" className="block text-xs font-medium text-slate-700">
            Sport
          </label>
          <select
            id="filter-sport"
            value={filters.sport}
            onChange={(e) => {
              const nextSport = e.target.value as '' | Sport;
              const resetSort =
                filters.sort === 'metric_asc' || filters.sort === 'metric_desc'
                  ? 'rating_desc'
                  : filters.sort;
              onChange({
                sport: nextSport,
                position: '',
                metricKey: '',
                metricValue: '',
                sort: resetSort,
                page: 1,
              });
            }}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 focus:outline-none"
          >
            <option value="">All sports</option>
            {SPORTS.map((sport) => (
              <option key={sport} value={sport}>
                {sport}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-position" className="block text-xs font-medium text-slate-700">
            Position / Event
          </label>
          <select
            id="filter-position"
            value={filters.position}
            onChange={(e) => onChange({ position: e.target.value, page: 1 })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 focus:outline-none"
          >
            <option value="">All positions</option>
            {positions.map((pos) => (
              <option key={pos} value={pos}>
                {pos}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-age-group" className="block text-xs font-medium text-slate-700">
            Age group
          </label>
          <select
            id="filter-age-group"
            value={filters.ageGroup}
            onChange={(e) => onChange({ ageGroup: e.target.value as '' | AgeGroup, page: 1 })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 focus:outline-none"
          >
            <option value="">All ages</option>
            {AGE_GROUPS.map((group) => (
              <option key={group} value={group}>
                {group}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-year" className="block text-xs font-medium text-slate-700">
            Class year
          </label>
          <select
            id="filter-year"
            value={filters.graduationYear}
            onChange={(e) => onChange({ graduationYear: e.target.value, page: 1 })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 focus:outline-none"
          >
            <option value="">All years</option>
            {graduationYears.map((year) => (
              <option key={year} value={String(year)}>
                {year}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2 lg:col-span-2">
          <label htmlFor="filter-location" className="block text-xs font-medium text-slate-700">
            Location
          </label>
          <input
            id="filter-location"
            type="text"
            list="filter-location-options"
            value={locationDraft}
            onChange={(e) => onLocationChange(e.target.value)}
            placeholder="e.g. Midwest, West, South"
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 focus:outline-none"
          />
          {locations.length > 0 ? (
            <datalist id="filter-location-options">
              {locations.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
          ) : null}
        </div>

        {activeSportConfig ? (
          <fieldset className="rounded-lg border border-teal-200 bg-teal-50/40 p-3 sm:col-span-2 lg:col-span-4">
            <legend className="px-1 text-xs font-semibold text-teal-900">
              {activeSportConfig.label} metric benchmark
            </legend>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="filter-metric-key"
                  className="block text-xs font-medium text-slate-700"
                >
                  Metric
                </label>
                <select
                  id="filter-metric-key"
                  value={filters.metricKey}
                  onChange={(e) => {
                    const nextKey = e.target.value;
                    const resetSort =
                      !nextKey &&
                      (filters.sort === 'metric_asc' || filters.sort === 'metric_desc')
                        ? 'rating_desc'
                        : filters.sort;
                    onChange({
                      metricKey: nextKey,
                      metricValue: '',
                      sort: resetSort,
                      page: 1,
                    });
                  }}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 focus:outline-none"
                >
                  <option value="">Any metric</option>
                  {activeSportConfig.metrics.map((metric) => (
                    <option key={metric.key} value={metric.key}>
                      {metric.label} ({metric.unit}) —{' '}
                      {metric.direction === 'lower' ? 'lower is better' : 'higher is better'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="filter-metric-value"
                  className="flex flex-wrap items-center justify-between gap-1 text-xs font-medium text-slate-700"
                >
                  <span>
                    {activeMetric
                      ? activeMetric.direction === 'lower'
                        ? `Target ≤ (${activeMetric.unit})`
                        : `Target ≥ (${activeMetric.unit})`
                      : 'Benchmark value'}
                  </span>
                  {activeMetric ? (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                        activeMetric.direction === 'lower'
                          ? 'bg-sky-100 text-sky-900'
                          : 'bg-teal-100 text-teal-900'
                      }`}
                    >
                      {activeMetric.direction === 'lower' ? 'Lower is better' : 'Higher is better'}
                    </span>
                  ) : null}
                </label>
                <input
                  id="filter-metric-value"
                  type="number"
                  step="any"
                  disabled={!activeMetric}
                  value={metricValueDraft}
                  onChange={(e) => onMetricValueChange(e.target.value)}
                  placeholder={
                    activeMetric
                      ? `${activeMetric.min} – ${activeMetric.max}`
                      : 'Select a metric first'
                  }
                  aria-invalid={Boolean(metricError)}
                  aria-describedby={metricError ? 'filter-metric-error' : 'filter-metric-hint'}
                  className={`mt-1 w-full rounded-lg border px-3 py-2 text-sm tabular-nums focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 ${
                    metricError
                      ? 'border-red-500 bg-red-50/40 focus:border-red-600 focus:ring-red-600/20'
                      : 'border-slate-300 bg-white focus:border-teal-700 focus:ring-teal-700/20'
                  }`}
                />
                {metricError ? (
                  <p
                    id="filter-metric-error"
                    role="alert"
                    className="mt-1 text-xs font-medium text-red-700"
                  >
                    {metricError}
                  </p>
                ) : activeMetric ? (
                  <p id="filter-metric-hint" className="mt-1 text-[11px] text-slate-600">
                    Matches athletes with {activeMetric.label}{' '}
                    {activeMetric.direction === 'lower' ? 'at or below' : 'at or above'} your
                    target ({activeMetric.min}–{activeMetric.max} {activeMetric.unit}).
                  </p>
                ) : (
                  <p id="filter-metric-hint" className="mt-1 text-[11px] text-slate-500">
                    Pick {/^[aeiou]/i.test(activeSportConfig.label) ? 'an' : 'a'}{' '}
                    {activeSportConfig.label} metric to filter by benchmark.
                  </p>
                )}
              </div>
            </div>
          </fieldset>
        ) : (
          <div className="flex items-center rounded-lg border border-dashed border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-600 sm:col-span-2 lg:col-span-4">
            Choose a sport above to unlock sport-specific metric benchmark filtering.
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
        <div className="flex items-center gap-2">
          <label htmlFor="filter-sort" className="text-xs font-medium text-slate-700">
            Sort by
          </label>
          <select
            id="filter-sort"
            value={filters.sort}
            onChange={(e) => onChange({ sort: e.target.value as AthleteSort, page: 1 })}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 focus:outline-none"
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {hasActiveFilters ? (
          <button
            type="button"
            onClick={onReset}
            className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            Reset filters
          </button>
        ) : null}
      </div>
    </section>
  );
}
