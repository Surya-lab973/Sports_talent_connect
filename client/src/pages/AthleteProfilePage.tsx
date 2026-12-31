import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ErrorState, LoadingState } from '../components/StatusViews';
import { useAuth } from '../context/AuthContext';
import { ApiError, api } from '../lib/api';
import { SPORTS, type Athlete, type AthleteProfileInput, type Sport } from '../types';

function createInitialForm(displayName: string, profile: Athlete | null): AthleteProfileInput {
  if (profile) {
    return {
      displayName: profile.displayName,
      sport: profile.sport,
      position: profile.position,
      region: profile.region,
      graduationYear: profile.graduationYear,
      heightCm: profile.heightCm,
      weightKg: profile.weightKg,
      overallRating: profile.overallRating,
      speedScore: profile.speedScore,
      agilityScore: profile.agilityScore,
      enduranceScore: profile.enduranceScore,
      tacticalScore: profile.tacticalScore,
      primaryStatLabel: profile.primaryStatLabel,
      primaryStatValue: profile.primaryStatValue,
      primaryStatUnit: profile.primaryStatUnit,
      bio: profile.bio,
      strengths: profile.strengths,
    };
  }

  return {
    displayName,
    sport: 'Basketball',
    position: '',
    region: '',
    graduationYear: 2027,
    heightCm: 178,
    weightKg: 70,
    overallRating: 80,
    speedScore: 80,
    agilityScore: 80,
    enduranceScore: 80,
    tacticalScore: 80,
    primaryStatLabel: 'Points / Game',
    primaryStatValue: 0,
    primaryStatUnit: 'ppg',
    bio: '',
    strengths: [],
  };
}

export function AthleteProfilePage() {
  const { user, athleteProfile, setAthleteProfile } = useAuth();
  const [form, setForm] = useState<AthleteProfileInput>(() =>
    createInitialForm(user?.name ?? '', athleteProfile)
  );
  const [strengthsText, setStrengthsText] = useState(() =>
    (athleteProfile?.strengths ?? []).join(', ')
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState<boolean>(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const data = await api.getMyProfile();
      setAthleteProfile(data.athlete);
      setForm(createInitialForm(user?.name ?? '', data.athlete));
      setStrengthsText((data.athlete?.strengths ?? []).join(', '));
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not load your profile');
    } finally {
      setLoading(false);
    }
  }, [setAthleteProfile, user?.name]);

  useEffect(() => {
    void fetchProfile();
  }, [fetchProfile]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setSaving(true);
    setSaveError(null);
    setSavedMessage(null);

    const parsedStrengths = strengthsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 5);

    try {
      const data = await api.saveMyProfile({
        ...form,
        strengths: parsedStrengths,
      });
      setAthleteProfile(data.athlete);
      setStrengthsText(data.athlete.strengths.join(', '));
      setSavedMessage('Your athlete profile has been saved.');
    } catch (err) {
      if (err instanceof ApiError && err.details.length > 0) {
        setSaveError(err.details.map((d) => `${d.field}: ${d.message}`).join(' · '));
      } else {
        setSaveError(err instanceof Error ? err.message : 'Unable to save profile');
      }
    } finally {
      setSaving(false);
    }
  }

  function updateNumber(
    field:
      | 'graduationYear'
      | 'heightCm'
      | 'weightKg'
      | 'overallRating'
      | 'speedScore'
      | 'agilityScore'
      | 'enduranceScore'
      | 'tacticalScore'
      | 'primaryStatValue',
    value: string
  ): void {
    setForm((prev) => ({ ...prev, [field]: Number(value) }));
  }

  if (loading) {
    return <LoadingState message="Loading your athlete profile…" />;
  }

  if (loadError) {
    return (
      <ErrorState
        title="Unable to load profile"
        message={loadError}
        onRetry={() => void fetchProfile()}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">My athlete profile</h1>
          <p className="mt-1 text-sm text-slate-600">
            Keep your fictional profile up to date so coaches can discover and compare you.
          </p>
        </div>
        {athleteProfile ? (
          <Link
            to={`/athletes/${athleteProfile.id}`}
            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
          >
            Preview card
          </Link>
        ) : null}
      </div>

      {saveError ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {saveError}
        </div>
      ) : null}

      {savedMessage ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900"
        >
          {savedMessage}
        </div>
      ) : null}

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-slate-800">
              Display name
            </label>
            <input
              id="profile-name"
              required
              minLength={2}
              maxLength={80}
              value={form.displayName}
              onChange={(e) => setForm((p) => ({ ...p, displayName: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="profile-sport" className="block text-sm font-medium text-slate-800">
              Sport
            </label>
            <select
              id="profile-sport"
              value={form.sport}
              onChange={(e) => setForm((p) => ({ ...p, sport: e.target.value as Sport }))}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 focus:outline-none"
            >
              {SPORTS.map((sport) => (
                <option key={sport} value={sport}>
                  {sport}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="profile-position" className="block text-sm font-medium text-slate-800">
              Position / Event
            </label>
            <input
              id="profile-position"
              required
              minLength={2}
              maxLength={50}
              placeholder="e.g. Point Guard, Midfielder"
              value={form.position}
              onChange={(e) => setForm((p) => ({ ...p, position: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="profile-region" className="block text-sm font-medium text-slate-800">
              Region
            </label>
            <input
              id="profile-region"
              required
              minLength={2}
              maxLength={60}
              placeholder="e.g. Midwest, West"
              value={form.region}
              onChange={(e) => setForm((p) => ({ ...p, region: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="profile-year" className="block text-sm font-medium text-slate-800">
              Graduation year
            </label>
            <input
              id="profile-year"
              type="number"
              required
              min={2025}
              max={2035}
              value={form.graduationYear}
              onChange={(e) => updateNumber('graduationYear', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="profile-height" className="block text-sm font-medium text-slate-800">
              Height (cm)
            </label>
            <input
              id="profile-height"
              type="number"
              required
              min={120}
              max={240}
              value={form.heightCm}
              onChange={(e) => updateNumber('heightCm', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="profile-weight" className="block text-sm font-medium text-slate-800">
              Weight (kg)
            </label>
            <input
              id="profile-weight"
              type="number"
              required
              min={30}
              max={160}
              value={form.weightKg}
              onChange={(e) => updateNumber('weightKg', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 focus:outline-none"
            />
          </div>
        </div>

        <fieldset className="rounded-lg border border-slate-200 p-4">
          <legend className="px-1 text-sm font-semibold text-slate-800">
            Performance scores (1–100)
          </legend>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {(
              [
                ['overallRating', 'Overall'],
                ['speedScore', 'Speed'],
                ['agilityScore', 'Agility'],
                ['enduranceScore', 'Endurance'],
                ['tacticalScore', 'Tactical IQ'],
              ] as const
            ).map(([field, label]) => (
              <div key={field}>
                <label htmlFor={`score-${field}`} className="block text-xs font-medium text-slate-700">
                  {label}
                </label>
                <input
                  id={`score-${field}`}
                  type="number"
                  required
                  min={1}
                  max={100}
                  value={form[field]}
                  onChange={(e) => updateNumber(field, e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm tabular-nums focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 focus:outline-none"
                />
              </div>
            ))}
          </div>
        </fieldset>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="profile-stat-label" className="block text-sm font-medium text-slate-800">
              Signature stat label
            </label>
            <input
              id="profile-stat-label"
              required
              maxLength={30}
              value={form.primaryStatLabel}
              onChange={(e) => setForm((p) => ({ ...p, primaryStatLabel: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="profile-stat-value" className="block text-sm font-medium text-slate-800">
              Value
            </label>
            <input
              id="profile-stat-value"
              type="number"
              step="any"
              required
              min={0}
              max={9999}
              value={form.primaryStatValue}
              onChange={(e) => updateNumber('primaryStatValue', e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm tabular-nums focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="profile-stat-unit" className="block text-sm font-medium text-slate-800">
              Unit
            </label>
            <input
              id="profile-stat-unit"
              required
              maxLength={20}
              placeholder="e.g. ppg, %, s"
              value={form.primaryStatUnit}
              onChange={(e) => setForm((p) => ({ ...p, primaryStatUnit: e.target.value }))}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label htmlFor="profile-bio" className="block text-sm font-medium text-slate-800">
            Scouting bio
          </label>
          <textarea
            id="profile-bio"
            required
            minLength={10}
            maxLength={500}
            rows={4}
            value={form.bio}
            onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="profile-strengths" className="block text-sm font-medium text-slate-800">
            Strengths (comma-separated, up to 5)
          </label>
          <input
            id="profile-strengths"
            placeholder="Court Vision, Acceleration, Endurance"
            value={strengthsText}
            onChange={(e) => setStrengthsText(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-700 focus:ring-2 focus:ring-teal-700/20 focus:outline-none"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
