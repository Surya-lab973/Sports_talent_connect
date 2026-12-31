import { SPORTS, type AthleteFilters, type AthleteSort, type Sport } from '../types';
import { SearchIcon } from './Icons';

interface FilterBarProps {
  filters: AthleteFilters;
  positions: string[];
  graduationYears: number[];
  onChange: (next: Partial<AthleteFilters>) => void;
  onReset: () => void;
}

const SORT_OPTIONS: { value: AthleteSort; label: string }[] = [
  { value: 'rating_desc', label: 'Highest rating' },
  { value: 'rating_asc', label: 'Lowest rating' },
  { value: 'name_asc', label: 'Name (A–Z)' },
  { value: 'grad_asc', label: 'Grad year (soonest)' },
  { value: 'grad_desc', label: 'Grad year (latest)' },
];

export function FilterBar({
  filters,
  positions,
  graduationYears,
  onChange,
  onReset,
}: FilterBarProps) {
  const hasActiveFilters =
    Boolean(filters.q.trim()) ||
    Boolean(filters.sport) ||
    Boolean(filters.position) ||
    Boolean(filters.graduationYear) ||
    filters.sort !== 'rating_desc';

  return (
    <section
      aria-label="Filter athletes"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div className="sm:col-span-2 lg:col-span-2">
          <label htmlFor="filter-search" className="block text-xs font-medium text-slate-700">
            Search
          </label>
          <div className="relative mt-1">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="filter-search"
              type="search"
              value={filters.q}
              onChange={(e) => onChange({ q: e.target.value, page: 1 })}
              placeholder="Name, position, region, strength"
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
            onChange={(e) =>
              onChange({ sport: e.target.value as '' | Sport, position: '', page: 1 })
            }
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

        <div className="grid grid-cols-2 gap-3 sm:col-span-2 lg:col-span-1 lg:grid-cols-1">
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
        </div>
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
            {SORT_OPTIONS.map((opt) => (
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
