import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ErrorState, LoadingState } from '../components/StatusViews';
import { useAuth } from '../context/AuthContext';
import { ApiError, api } from '../lib/api';
import {
  AGE_GROUPS,
  type AgeGroup,
  type Athlete,
  type AthleteProfileInput,
  type Sport,
  type SportConfig,
  type SportsConfigResponse,
} from '../types';

type FieldErrors = Record<string, string>;

function createInitialForm(
  displayName: string,
  profile: Athlete | null,
  configs: SportsConfigResponse
): AthleteProfileInput {
  if (profile) {
    return {
      displayName: profile.displayName,
      sport: profile.sport,
      position: profile.position,
      ageGroup: profile.ageGroup,
      location: profile.location,
      graduationYear: profile.graduationYear,
      heightCm: profile.heightCm,
      weightKg: profile.weightKg,
      overallRating: profile.overallRating,
      speedScore: profile.speedScore,
      agilityScore: profile.agilityScore,
      enduranceScore: profile.enduranceScore,
      tacticalScore: profile.tacticalScore,
      metrics: { ...profile.metrics },
      bio: profile.bio,
      strengths: profile.strengths,
      achievements: profile.achievements ?? [],
      highlights: profile.highlights ?? [],
    };
  }

  const defaultSport: Sport = configs.sports[0] ?? 'Football';
  const defaultPosition = configs.configs[defaultSport].positions[0] ?? 'Midfielder';

  return {
    displayName,
    sport: defaultSport,
    position: defaultPosition,
    ageGroup: 'U18',
    location: '',
    graduationYear: 2027,
    heightCm: 178,
    weightKg: 70,
    overallRating: 80,
    speedScore: 80,
    agilityScore: 80,
    enduranceScore: 80,
    tacticalScore: 80,
    metrics: {},
    bio: '',
    strengths: [],
    achievements: [],
    highlights: [],
  };
}

function toMetricInputs(metrics: Record<string, number>): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(metrics)) {
    result[key] = String(value);
  }
  return result;
}

function validateForm(
  form: AthleteProfileInput,
  metricInputs: Record<string, string>,
  strengthsText: string,
  achievementsText: string,
  highlightsText: string,
  sportConfig: SportConfig
): {
  errors: FieldErrors;
  parsedMetrics: Record<string, number>;
  parsedStrengths: string[];
  parsedAchievements: string[];
  parsedHighlights: string[];
} {
  const errors: FieldErrors = {};

  if (form.displayName.trim().length < 2 || form.displayName.trim().length > 80) {
    errors.displayName = 'Display name must be between 2 and 80 characters.';
  }

  if (!sportConfig.positions.includes(form.position)) {
    errors.position = `Select a valid position for ${sportConfig.label}.`;
  }

  if (form.location.trim().length < 2 || form.location.trim().length > 80) {
    errors.location = 'Location must be between 2 and 80 characters.';
  }

  if (
    !Number.isInteger(form.graduationYear) ||
    form.graduationYear < 2025 ||
    form.graduationYear > 2035
  ) {
    errors.graduationYear = 'Graduation year must be between 2025 and 2035.';
  }

  if (!Number.isFinite(form.heightCm) || form.heightCm < 120 || form.heightCm > 240) {
    errors.heightCm = 'Height must be between 120 and 240 cm.';
  }

  if (!Number.isFinite(form.weightKg) || form.weightKg < 30 || form.weightKg > 160) {
    errors.weightKg = 'Weight must be between 30 and 160 kg.';
  }

  const scoreFields = [
    ['overallRating', 'Overall rating'],
    ['speedScore', 'Speed score'],
    ['agilityScore', 'Agility score'],
    ['enduranceScore', 'Endurance score'],
    ['tacticalScore', 'Tactical IQ'],
  ] as const;

  for (const [key, label] of scoreFields) {
    const val = form[key];
    if (!Number.isInteger(val) || val < 1 || val > 100) {
      errors[key] = `${label} must be a whole number from 1 to 100.`;
    }
  }

  const parsedMetrics: Record<string, number> = {};
  for (const metric of sportConfig.metrics) {
    const raw = (metricInputs[metric.key] ?? '').trim();
    if (!raw) continue;
    const num = Number(raw);
    if (!Number.isFinite(num)) {
      errors[`metrics.${metric.key}`] = `Enter a valid number for ${metric.label}.`;
    } else if (num < metric.min || num > metric.max) {
      errors[`metrics.${metric.key}`] =
        `${metric.label} must be between ${metric.min} and ${metric.max} ${metric.unit}.`;
    } else {
      parsedMetrics[metric.key] = num;
    }
  }

  if (form.bio.trim().length < 10 || form.bio.trim().length > 500) {
    errors.bio = 'Scouting bio must be between 10 and 500 characters.';
  }

  const parsedStrengths = strengthsText
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  if (parsedStrengths.length > 5) {
    errors.strengths = 'Add up to 5 strengths.';
  } else if (parsedStrengths.some((tag) => tag.length < 2 || tag.length > 30)) {
    errors.strengths = 'Each strength must be between 2 and 30 characters.';
  }

  const parsedAchievements = achievementsText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  if (parsedAchievements.length > 6) {
    errors.achievements = 'Add up to 6 achievements.';
  } else if (parsedAchievements.some((item) => item.length < 2 || item.length > 120)) {
    errors.achievements = 'Each achievement must be between 2 and 120 characters.';
  }

  const parsedHighlights = highlightsText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  if (parsedHighlights.length > 6) {
    errors.highlights = 'Add up to 6 highlights.';
  } else if (parsedHighlights.some((item) => item.length < 2 || item.length > 120)) {
    errors.highlights = 'Each highlight must be between 2 and 120 characters.';
  }

  return {
    errors,
    parsedMetrics,
    parsedStrengths,
    parsedAchievements,
    parsedHighlights,
  };
}

function inputClass(hasError: boolean): string {
  return `mt-1 min-h-11 w-full rounded-lg border px-3 py-2 text-sm text-slate-900 focus:ring-2 focus:outline-none sm:min-h-0 ${
    hasError
      ? 'border-red-500 bg-red-50/40 focus:border-red-600 focus:ring-red-600/20'
      : 'border-slate-300 bg-white focus:border-teal-700 focus:ring-teal-700/20'
  }`;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-xs font-medium text-red-700">
      {message}
    </p>
  );
}

export function AthleteProfilePage() {
  const { user, athleteProfile, setAthleteProfile } = useAuth();
  const [sportsConfig, setSportsConfig] = useState<SportsConfigResponse | null>(null);
  const [form, setForm] = useState<AthleteProfileInput | null>(null);
  const [metricInputs, setMetricInputs] = useState<Record<string, string>>({});
  const [strengthsText, setStrengthsText] = useState<string>('');
  const [achievementsText, setAchievementsText] = useState<string>('');
  const [highlightsText, setHighlightsText] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState<boolean>(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [configRes, profileRes] = await Promise.all([api.getSports(), api.getMyProfile()]);
      setSportsConfig(configRes);
      setAthleteProfile(profileRes.athlete);
      const initial = createInitialForm(user?.name ?? '', profileRes.athlete, configRes);
      setForm(initial);
      setMetricInputs(toMetricInputs(initial.metrics));
      setStrengthsText((profileRes.athlete?.strengths ?? []).join(', '));
      setAchievementsText((profileRes.athlete?.achievements ?? []).join('\n'));
      setHighlightsText((profileRes.athlete?.highlights ?? []).join('\n'));
      setFieldErrors({});
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Could not load profile editor');
    } finally {
      setLoading(false);
    }
  }, [setAthleteProfile, user?.name]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  function clearError(field: string): void {
    setFieldErrors((prev) => {
      if (!(field in prev)) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function handleSportChange(nextSport: Sport): void {
    if (!sportsConfig || !form) return;
    const nextConfig = sportsConfig.configs[nextSport];
    setForm({
      ...form,
      sport: nextSport,
      position: nextConfig.positions[0] ?? '',
      metrics: {},
    });
    setMetricInputs({});
    setFieldErrors((prev) => {
      const next: FieldErrors = {};
      for (const [key, val] of Object.entries(prev)) {
        if (!key.startsWith('metrics.') && key !== 'position') {
          next[key] = val;
        }
      }
      return next;
    });
    setSavedMessage(null);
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
      | 'tacticalScore',
    value: string
  ): void {
    setForm((prev) => (prev ? { ...prev, [field]: Number(value) } : prev));
    clearError(field);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!form || !sportsConfig) return;

    setSaveError(null);
    setSavedMessage(null);

    const activeConfig = sportsConfig.configs[form.sport];
    const {
      errors,
      parsedMetrics,
      parsedStrengths,
      parsedAchievements,
      parsedHighlights,
    } = validateForm(
      form,
      metricInputs,
      strengthsText,
      achievementsText,
      highlightsText,
      activeConfig
    );

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setSaveError('Please fix the highlighted fields before saving.');
      return;
    }

    setFieldErrors({});
    setSaving(true);

    const payload: AthleteProfileInput = {
      ...form,
      displayName: form.displayName.trim(),
      location: form.location.trim(),
      bio: form.bio.trim(),
      metrics: parsedMetrics,
      strengths: parsedStrengths,
      achievements: parsedAchievements,
      highlights: parsedHighlights,
    };

    try {
      const data = athleteProfile
        ? await api.updateAthlete(athleteProfile.id, payload)
        : await api.createAthlete(payload);
      setAthleteProfile(data.athlete);
      setForm(createInitialForm(user?.name ?? '', data.athlete, sportsConfig));
      setMetricInputs(toMetricInputs(data.athlete.metrics));
      setStrengthsText(data.athlete.strengths.join(', '));
      setAchievementsText(data.athlete.achievements.join('\n'));
      setHighlightsText(data.athlete.highlights.join('\n'));
      setSavedMessage(
        athleteProfile
          ? 'Your athlete profile has been updated.'
          : 'Your athlete profile has been created.'
      );
    } catch (err) {
      if (err instanceof ApiError && err.details.length > 0) {
        const mapped: FieldErrors = {};
        for (const detail of err.details) {
          if (detail.field) {
            mapped[detail.field] = detail.message;
          }
        }
        setFieldErrors(mapped);
        setSaveError(err.details.map((d) => d.message).join(' · '));
      } else {
        setSaveError(err instanceof Error ? err.message : 'Unable to save profile');
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading || !form || !sportsConfig) {
    return loading ? (
      <LoadingState message="Loading profile editor…" />
    ) : (
      <ErrorState
        title="Unable to load profile editor"
        message={loadError ?? 'Please try again.'}
        onRetry={() => void loadData()}
      />
    );
  }

  const activeConfig = sportsConfig.configs[form.sport];
  const isEditing = Boolean(athleteProfile);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
            {isEditing ? 'Edit athlete profile' : 'Create athlete profile'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Positions and measurable metrics update automatically based on your sport.
          </p>
        </div>
        {athleteProfile ? (
          <Link
            to={`/athletes/${athleteProfile.id}`}
            className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:min-h-0"
          >
            View public profile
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
        noValidate
        onSubmit={(e) => void handleSubmit(e)}
        className="space-y-6 rounded-2xl border border-slate-200/90 border-t-4 border-t-teal-700 bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="profile-name" className="block text-sm font-medium text-slate-800">
              Display name
            </label>
            <input
              id="profile-name"
              value={form.displayName}
              aria-invalid={Boolean(fieldErrors.displayName)}
              aria-describedby={fieldErrors.displayName ? 'err-displayName' : undefined}
              onChange={(e) => {
                setForm((p) => (p ? { ...p, displayName: e.target.value } : p));
                clearError('displayName');
              }}
              className={inputClass(Boolean(fieldErrors.displayName))}
            />
            <FieldError id="err-displayName" message={fieldErrors.displayName} />
          </div>

          <div>
            <label htmlFor="profile-sport" className="block text-sm font-medium text-slate-800">
              Sport
            </label>
            <select
              id="profile-sport"
              value={form.sport}
              onChange={(e) => handleSportChange(e.target.value as Sport)}
              className={inputClass(false)}
            >
              {sportsConfig.sports.map((sport) => (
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
            <select
              id="profile-position"
              value={form.position}
              aria-invalid={Boolean(fieldErrors.position)}
              aria-describedby={fieldErrors.position ? 'err-position' : undefined}
              onChange={(e) => {
                setForm((p) => (p ? { ...p, position: e.target.value } : p));
                clearError('position');
              }}
              className={inputClass(Boolean(fieldErrors.position))}
            >
              {activeConfig.positions.map((pos) => (
                <option key={pos} value={pos}>
                  {pos}
                </option>
              ))}
            </select>
            <FieldError id="err-position" message={fieldErrors.position} />
          </div>

          <div>
            <label htmlFor="profile-age-group" className="block text-sm font-medium text-slate-800">
              Age group
            </label>
            <select
              id="profile-age-group"
              value={form.ageGroup}
              onChange={(e) =>
                setForm((p) => (p ? { ...p, ageGroup: e.target.value as AgeGroup } : p))
              }
              className={inputClass(false)}
            >
              {(sportsConfig.ageGroups.length > 0 ? sportsConfig.ageGroups : AGE_GROUPS).map(
                (group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                )
              )}
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="profile-location" className="block text-sm font-medium text-slate-800">
              Location / Region
            </label>
            <input
              id="profile-location"
              placeholder="e.g. Midwest, South, West"
              value={form.location}
              aria-invalid={Boolean(fieldErrors.location)}
              aria-describedby={fieldErrors.location ? 'err-location' : undefined}
              onChange={(e) => {
                setForm((p) => (p ? { ...p, location: e.target.value } : p));
                clearError('location');
              }}
              className={inputClass(Boolean(fieldErrors.location))}
            />
            <FieldError id="err-location" message={fieldErrors.location} />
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
              value={form.graduationYear}
              aria-invalid={Boolean(fieldErrors.graduationYear)}
              aria-describedby={fieldErrors.graduationYear ? 'err-graduationYear' : undefined}
              onChange={(e) => updateNumber('graduationYear', e.target.value)}
              className={`${inputClass(Boolean(fieldErrors.graduationYear))} tabular-nums`}
            />
            <FieldError id="err-graduationYear" message={fieldErrors.graduationYear} />
          </div>

          <div>
            <label htmlFor="profile-height" className="block text-sm font-medium text-slate-800">
              Height (cm)
            </label>
            <input
              id="profile-height"
              type="number"
              value={form.heightCm}
              aria-invalid={Boolean(fieldErrors.heightCm)}
              aria-describedby={fieldErrors.heightCm ? 'err-heightCm' : undefined}
              onChange={(e) => updateNumber('heightCm', e.target.value)}
              className={`${inputClass(Boolean(fieldErrors.heightCm))} tabular-nums`}
            />
            <FieldError id="err-heightCm" message={fieldErrors.heightCm} />
          </div>

          <div>
            <label htmlFor="profile-weight" className="block text-sm font-medium text-slate-800">
              Weight (kg)
            </label>
            <input
              id="profile-weight"
              type="number"
              value={form.weightKg}
              aria-invalid={Boolean(fieldErrors.weightKg)}
              aria-describedby={fieldErrors.weightKg ? 'err-weightKg' : undefined}
              onChange={(e) => updateNumber('weightKg', e.target.value)}
              className={`${inputClass(Boolean(fieldErrors.weightKg))} tabular-nums`}
            />
            <FieldError id="err-weightKg" message={fieldErrors.weightKg} />
          </div>
        </div>

        <fieldset className="rounded-lg border border-slate-200 p-4">
          <legend className="px-1 text-sm font-semibold text-slate-900">
            {activeConfig.label} metrics
          </legend>
          <p className="mt-1 text-xs text-slate-500">
            Leave blank if not yet recorded. Ranges and scoring direction are specific to{' '}
            {activeConfig.label}.
          </p>
          <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {activeConfig.metrics.map((metric) => {
              const errKey = `metrics.${metric.key}`;
              const errMsg = fieldErrors[errKey];
              return (
                <div key={metric.key}>
                  <label
                    htmlFor={`metric-${metric.key}`}
                    className="flex flex-wrap items-center justify-between gap-1 text-sm font-medium text-slate-800"
                  >
                    <span>
                      {metric.label} ({metric.unit})
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        metric.direction === 'lower'
                          ? 'bg-sky-50 text-sky-800'
                          : 'bg-teal-50 text-teal-800'
                      }`}
                    >
                      {metric.direction === 'lower' ? 'Lower is better' : 'Higher is better'}
                    </span>
                  </label>
                  <input
                    id={`metric-${metric.key}`}
                    type="number"
                    step="any"
                    value={metricInputs[metric.key] ?? ''}
                    placeholder={`${metric.min} – ${metric.max}`}
                    aria-invalid={Boolean(errMsg)}
                    aria-describedby={errMsg ? `err-${errKey}` : `hint-${metric.key}`}
                    onChange={(e) => {
                      setMetricInputs((prev) => ({ ...prev, [metric.key]: e.target.value }));
                      clearError(errKey);
                    }}
                    className={`${inputClass(Boolean(errMsg))} tabular-nums`}
                  />
                  <p id={`hint-${metric.key}`} className="mt-1 text-xs text-slate-500">
                    Valid range: {metric.min}–{metric.max} {metric.unit}
                  </p>
                  <FieldError id={`err-${errKey}`} message={errMsg} />
                </div>
              );
            })}
          </div>
          <FieldError id="err-metrics" message={fieldErrors.metrics} />
        </fieldset>

        <fieldset className="rounded-lg border border-slate-200 p-4">
          <legend className="px-1 text-sm font-semibold text-slate-900">
            Performance scores (1–100)
          </legend>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-5">
            {(
              [
                ['overallRating', 'Score: Overall'],
                ['speedScore', 'Score: Speed'],
                ['agilityScore', 'Score: Agility'],
                ['enduranceScore', 'Score: Endurance'],
                ['tacticalScore', 'Score: Tactical IQ'],
              ] as const
            ).map(([field, label]) => (
              <div key={field}>
                <label htmlFor={`score-${field}`} className="block text-xs font-medium text-slate-700">
                  {label}
                </label>
                <input
                  id={`score-${field}`}
                  type="number"
                  value={form[field]}
                  aria-invalid={Boolean(fieldErrors[field])}
                  aria-describedby={fieldErrors[field] ? `err-${field}` : undefined}
                  onChange={(e) => updateNumber(field, e.target.value)}
                  className={`${inputClass(Boolean(fieldErrors[field]))} px-2.5 py-1.5 tabular-nums`}
                />
                <FieldError id={`err-${field}`} message={fieldErrors[field]} />
              </div>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="profile-bio" className="block text-sm font-medium text-slate-800">
            Scouting bio
          </label>
          <textarea
            id="profile-bio"
            rows={4}
            value={form.bio}
            aria-invalid={Boolean(fieldErrors.bio)}
            aria-describedby={fieldErrors.bio ? 'err-bio' : undefined}
            onChange={(e) => {
              setForm((p) => (p ? { ...p, bio: e.target.value } : p));
              clearError('bio');
            }}
            className={inputClass(Boolean(fieldErrors.bio))}
          />
          <p className="mt-1 text-xs text-slate-500">
            {form.bio.trim().length} / 500 characters (minimum 10).
          </p>
          <FieldError id="err-bio" message={fieldErrors.bio} />
        </div>

        <div>
          <label htmlFor="profile-strengths" className="block text-sm font-medium text-slate-800">
            Strengths (comma-separated, up to 5)
          </label>
          <input
            id="profile-strengths"
            placeholder="Court Vision, Acceleration, Endurance"
            value={strengthsText}
            aria-invalid={Boolean(fieldErrors.strengths)}
            aria-describedby={fieldErrors.strengths ? 'err-strengths' : undefined}
            onChange={(e) => {
              setStrengthsText(e.target.value);
              clearError('strengths');
            }}
            className={inputClass(Boolean(fieldErrors.strengths))}
          />
          <FieldError id="err-strengths" message={fieldErrors.strengths} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-achievements"
              className="block text-sm font-medium text-slate-800"
            >
              Achievements (one per line, up to 6)
            </label>
            <textarea
              id="profile-achievements"
              rows={3}
              placeholder="2026 Regional Championship Winner&#10;All-District First Team"
              value={achievementsText}
              aria-invalid={Boolean(fieldErrors.achievements)}
              aria-describedby={fieldErrors.achievements ? 'err-achievements' : undefined}
              onChange={(e) => {
                setAchievementsText(e.target.value);
                clearError('achievements');
              }}
              className={inputClass(Boolean(fieldErrors.achievements))}
            />
            <FieldError id="err-achievements" message={fieldErrors.achievements} />
          </div>

          <div>
            <label
              htmlFor="profile-highlights"
              className="block text-sm font-medium text-slate-800"
            >
              Highlights (one per line, up to 6)
            </label>
            <textarea
              id="profile-highlights"
              rows={3}
              placeholder="Game-winning assist in semifinal&#10;Personal best sprint in windy final"
              value={highlightsText}
              aria-invalid={Boolean(fieldErrors.highlights)}
              aria-describedby={fieldErrors.highlights ? 'err-highlights' : undefined}
              onChange={(e) => {
                setHighlightsText(e.target.value);
                clearError('highlights');
              }}
              className={inputClass(Boolean(fieldErrors.highlights))}
            />
            <FieldError id="err-highlights" message={fieldErrors.highlights} />
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-3">
          {athleteProfile ? (
            <Link
              to={`/athletes/${athleteProfile.id}`}
              className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:min-h-0"
            >
              Cancel
            </Link>
          ) : null}
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-11 items-center rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-60 sm:min-h-0"
          >
            {saving ? 'Saving…' : isEditing ? 'Save changes' : 'Create profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
