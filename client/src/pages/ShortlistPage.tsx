import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { AthleteCard } from '../components/AthleteCard';
import { EmptyState, ErrorState, LoadingState } from '../components/StatusViews';
import { useCoach } from '../context/CoachContext';
import { MAX_COMPARE_ATHLETES, MAX_NOTE_LENGTH, type Athlete } from '../types';

function ShortlistNoteEditor({
  athlete,
  savedNote,
  saving,
  onSave,
}: {
  athlete: Athlete;
  savedNote: string;
  saving: boolean;
  onSave: (athlete: Athlete, note: string) => Promise<string | null>;
}) {
  const [draft, setDraft] = useState(savedNote);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(savedNote);
  }, [savedNote]);

  const trimmed = draft.trim();
  const isDirty = trimmed !== savedNote.trim();
  const inputId = `note-${athlete.id}`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (draft.length > MAX_NOTE_LENGTH) {
      setLocalError(`Note must be at most ${MAX_NOTE_LENGTH} characters.`);
      return;
    }
    setLocalError(null);
    const errorMessage = await onSave(athlete, trimmed);
    if (errorMessage) {
      setLocalError(errorMessage);
    }
  }

  return (
    <form
      onSubmit={(e) => void handleSubmit(e)}
      className="rounded-b-2xl border border-t-0 border-slate-200/90 bg-slate-50/90 p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={inputId} className="text-xs font-semibold text-slate-700">
          Scout note
        </label>
        <span className="text-[11px] text-slate-500 tabular-nums">
          {draft.length}/{MAX_NOTE_LENGTH}
        </span>
      </div>
      <textarea
        id={inputId}
        rows={2}
        maxLength={MAX_NOTE_LENGTH}
        value={draft}
        onChange={(e) => {
          setDraft(e.target.value);
          if (localError) setLocalError(null);
        }}
        placeholder="Add evaluation notes, next steps, or follow-up reminders…"
        aria-invalid={Boolean(localError)}
        aria-describedby={localError ? `${inputId}-error` : undefined}
        className={`mt-1.5 w-full rounded-lg border bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:ring-2 focus:outline-none ${
          localError
            ? 'border-red-500 focus:border-red-600 focus:ring-red-600/20'
            : 'border-slate-300 focus:border-teal-700 focus:ring-teal-700/20'
        }`}
      />
      {localError ? (
        <p id={`${inputId}-error`} role="alert" className="mt-1 text-xs font-medium text-red-700">
          {localError}
        </p>
      ) : null}
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-[11px] text-slate-500">
          {saving ? 'Saving…' : isDirty ? 'Unsaved changes' : savedNote ? 'Saved' : 'No note saved'}
        </span>
        <button
          type="submit"
          disabled={saving || !isDirty}
          className="inline-flex min-h-11 items-center rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-0"
        >
          {saving ? 'Saving…' : 'Save note'}
        </button>
      </div>
    </form>
  );
}

export function ShortlistPage() {
  const {
    shortlist,
    compareIds,
    shortlistIds,
    shortlistNotes,
    loading,
    mutatingId,
    savingNoteId,
    error,
    reload,
    toggleShortlist,
    toggleCompare,
    saveShortlistNote,
    clearShortlist,
  } = useCoach();

  const compareFull = compareIds.size >= MAX_COMPARE_ATHLETES;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
            Shortlist
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Save evaluation notes and select 2–{MAX_COMPARE_ATHLETES} athletes to compare side by
            side.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {compareIds.size > 0 ? (
            <Link
              to="/compare"
              className="inline-flex min-h-11 items-center rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:min-h-0"
            >
              Compare ({compareIds.size}/{MAX_COMPARE_ATHLETES})
            </Link>
          ) : null}
          {shortlist.length > 0 ? (
            <button
              type="button"
              disabled={mutatingId === 'shortlist-clear'}
              onClick={() => void clearShortlist()}
              className="inline-flex min-h-11 items-center rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700 disabled:opacity-60 sm:min-h-0"
            >
              Clear shortlist
            </button>
          ) : null}
        </div>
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
          description="Save promising prospects from the Athlete directory to track notes and compare them here."
          action={
            <Link
              to="/discover"
              className="inline-flex min-h-11 items-center rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:min-h-0"
            >
              Discover athletes
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {shortlist.map((athlete) => (
            <div key={athlete.id} className="flex flex-col [&>article]:rounded-b-none">
              <AthleteCard
                athlete={athlete}
                isShortlisted={shortlistIds.has(athlete.id)}
                isCompared={compareIds.has(athlete.id)}
                compareFull={compareFull}
                busy={mutatingId === athlete.id}
                onToggleShortlist={(item) => void toggleShortlist(item)}
                onToggleCompare={(item) => void toggleCompare(item)}
              />
              <ShortlistNoteEditor
                athlete={athlete}
                savedNote={shortlistNotes[athlete.id] ?? ''}
                saving={savingNoteId === athlete.id}
                onSave={saveShortlistNote}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
