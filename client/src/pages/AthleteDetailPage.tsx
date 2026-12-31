import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeftIcon, BookmarkIcon, ScaleIcon } from '../components/Icons';
import { MetricBar, RatingBadge } from '../components/RatingBadge';
import { ErrorState, LoadingState } from '../components/StatusViews';
import { useAuth } from '../context/AuthContext';
import { useCoach } from '../context/CoachContext';
import { ApiError, api } from '../lib/api';
import { MAX_COMPARE_ATHLETES, type Athlete, type SportConfig } from '../types';

export function AthleteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { shortlistIds, compareIds, mutatingId, toggleShortlist, toggleCompare } = useCoach();

  const [athlete, setAthlete] = useState<Athlete | null>(null);
  const [sportConfig, setSportConfig] = useState<SportConfig | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<number | null>(null);

  const loadAthlete = useCallback(async () => {
    if (!id) {
      setError('Athlete identifier is missing.');
      setErrorStatus(400);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    setErrorStatus(null);
    try {
      const [athleteRes, sportsRes] = await Promise.all([
        api.getAthleteById(id),
        api.getSports().catch(() => null),
      ]);
      setAthlete(athleteRes.athlete);
      setSportConfig(sportsRes?.configs[athleteRes.athlete.sport] ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load athlete profile');
      setErrorStatus(err instanceof ApiError ? err.status : null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadAthlete();
  }, [loadAthlete]);

  const backTo = user?.role === 'coach' ? '/discover' : '/profile';
  const backLabel = user?.role === 'coach' ? 'Back to Discover' : 'Back to My Profile';

  if (loading) {
    return <LoadingState message="Loading athlete profile…" />;
  }

  if (error || !athlete) {
    return (
      <div className="space-y-4">
        <Link
          to={backTo}
          className="inline-flex min-h-11 items-center gap-1.5 rounded text-sm font-medium text-teal-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:min-h-0"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          {backLabel}
        </Link>
        <ErrorState
          headingLevel="h1"
          title={errorStatus === 403 ? 'Access denied' : 'Athlete profile unavailable'}
          message={error ?? 'This athlete could not be found.'}
          onRetry={
            errorStatus === 403 || errorStatus === 404 ? undefined : () => void loadAthlete()
          }
        />
      </div>
    );
  }

  const isCoach = user?.role === 'coach';
  const isOwner = user?.role === 'athlete' && athlete.userId === user.id;
  const isShortlisted = shortlistIds.has(athlete.id);
  const isCompared = compareIds.has(athlete.id);
  const compareFull = compareIds.size >= MAX_COMPARE_ATHLETES;
  const busy = mutatingId === athlete.id;
  const locationLabel = athlete.location || athlete.region;

  return (
    <div className="space-y-5">
      <Link
        to={backTo}
        className="inline-flex min-h-11 items-center gap-1.5 rounded text-sm font-medium text-teal-800 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:min-h-0"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        {backLabel}
      </Link>

      <section className="rounded-2xl border border-slate-200/90 border-t-4 border-t-teal-700 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                {athlete.displayName}
              </h1>
              <RatingBadge rating={athlete.overallRating} />
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                {athlete.ageGroup}
              </span>
            </div>
            <p className="mt-1.5 text-sm font-medium text-slate-600">
              {athlete.sport} · {athlete.position} · Class of {athlete.graduationYear} ·{' '}
              {locationLabel}
            </p>
          </div>

          {isCoach ? (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={busy}
                aria-pressed={isShortlisted}
                onClick={() => void toggleShortlist(athlete)}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-60 sm:min-h-0 ${
                  isShortlisted
                    ? 'bg-teal-700 text-white hover:bg-teal-800'
                    : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                <BookmarkIcon className="h-4 w-4" filled={isShortlisted} />
                {isShortlisted ? 'Shortlisted' : 'Add to shortlist'}
              </button>
              <button
                type="button"
                disabled={busy || (!isCompared && compareFull)}
                aria-pressed={isCompared}
                onClick={() => void toggleCompare(athlete)}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:opacity-60 sm:min-h-0 ${
                  isCompared
                    ? 'bg-slate-900 text-white hover:bg-slate-800'
                    : 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                <ScaleIcon className="h-4 w-4" />
                {isCompared ? 'Comparing' : compareFull ? 'Compare full' : 'Compare'}
              </button>
            </div>
          ) : isOwner ? (
            <Link
              to="/profile"
              className="inline-flex min-h-11 items-center rounded-lg bg-teal-700 px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:min-h-0"
            >
              Edit profile
            </Link>
          ) : null}
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-slate-100 bg-slate-50/90 p-4 text-sm sm:grid-cols-4 sm:p-5">
          <div>
            <dt className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
              {athlete.primaryStatLabel}
            </dt>
            <dd className="mt-1 text-xl font-extrabold text-slate-950 tabular-nums">
              {athlete.primaryStatValue} {athlete.primaryStatUnit}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
              Height
            </dt>
            <dd className="mt-1 text-xl font-extrabold text-slate-950 tabular-nums">
              {athlete.heightCm} cm
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
              Weight
            </dt>
            <dd className="mt-1 text-xl font-extrabold text-slate-950 tabular-nums">
              {athlete.weightKg} kg
            </dd>
          </div>
          <div>
            <dt className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
              Age group
            </dt>
            <dd className="mt-1 text-xl font-extrabold text-slate-950">{athlete.ageGroup}</dd>
          </div>
        </dl>

        {sportConfig && sportConfig.metrics.length > 0 ? (
          <div className="mt-6">
            <h2 className="text-base font-semibold text-slate-900">
              {athlete.sport} metrics
            </h2>
            <dl className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {sportConfig.metrics.map((metric) => {
                const value = athlete.metrics[metric.key];
                return (
                  <div
                    key={metric.key}
                    className="rounded-lg border border-slate-200 bg-white px-3.5 py-3"
                  >
                    <dt className="text-xs font-medium text-slate-600">{metric.label}</dt>
                    <dd className="mt-1 text-lg font-bold text-slate-900 tabular-nums">
                      {value !== undefined ? `${value} ${metric.unit}` : '—'}
                    </dd>
                    <span
                      className={`mt-1 inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${
                        metric.direction === 'lower'
                          ? 'bg-sky-50 text-sky-800'
                          : 'bg-teal-50 text-teal-800'
                      }`}
                    >
                      {metric.direction === 'lower' ? 'Lower is better' : 'Higher is better'}
                    </span>
                  </div>
                );
              })}
            </dl>
          </div>
        ) : null}

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Scouting summary</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{athlete.bio}</p>

            <h3 className="mt-5 text-sm font-semibold text-slate-900">Key strengths</h3>
            {athlete.strengths.length > 0 ? (
              <ul className="mt-2 flex flex-wrap gap-2">
                {athlete.strengths.map((tag) => (
                  <li
                    key={tag}
                    className="rounded-md bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-900 ring-1 ring-inset ring-teal-600/20"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-slate-500">No strengths listed yet.</p>
            )}
          </div>

          <div className="space-y-3.5">
            <h2 className="text-base font-semibold text-slate-900">Performance scores</h2>
            <MetricBar label="Speed" value={athlete.speedScore} />
            <MetricBar label="Agility" value={athlete.agilityScore} />
            <MetricBar label="Endurance" value={athlete.enduranceScore} />
            <MetricBar label="Tactical IQ" value={athlete.tacticalScore} />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 border-t border-slate-100 pt-6 md:grid-cols-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Achievements</h2>
            {athlete.achievements.length > 0 ? (
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
                {athlete.achievements.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-slate-500">No achievements listed yet.</p>
            )}
          </div>

          <div>
            <h2 className="text-base font-semibold text-slate-900">Highlights</h2>
            {athlete.highlights.length > 0 ? (
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-slate-700">
                {athlete.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-slate-500">No highlights listed yet.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
