import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { api } from '../lib/api';
import type { Athlete, CoachListsResponse } from '../types';
import { useAuth } from './AuthContext';

interface CoachContextValue {
  shortlist: Athlete[];
  compare: Athlete[];
  shortlistIds: Set<string>;
  compareIds: Set<string>;
  shortlistNotes: Record<string, string>;
  loading: boolean;
  mutatingId: string | null;
  savingNoteId: string | null;
  error: string | null;
  notice: string | null;
  clearNotice: () => void;
  reload: () => Promise<void>;
  toggleShortlist: (athlete: Athlete) => Promise<void>;
  toggleCompare: (athlete: Athlete) => Promise<void>;
  saveShortlistNote: (athlete: Athlete, note: string) => Promise<string | null>;
  clearShortlist: () => Promise<void>;
  clearCompare: () => Promise<void>;
}

const CoachContext = createContext<CoachContextValue | null>(null);

export function CoachProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const isCoach = user?.role === 'coach';

  const [shortlist, setShortlist] = useState<Athlete[]>([]);
  const [compare, setCompare] = useState<Athlete[]>([]);
  const [shortlistNotes, setShortlistNotes] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [mutatingId, setMutatingId] = useState<string | null>(null);
  const [savingNoteId, setSavingNoteId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const showNotice = useCallback((message: string) => {
    setNotice(message);
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setNotice(null);
      noticeTimerRef.current = null;
    }, 3500);
  }, []);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const applyLists = useCallback((data: CoachListsResponse) => {
    setShortlist(data.shortlist);
    setCompare(data.compare);
    if (data.shortlistNotes) {
      setShortlistNotes(data.shortlistNotes);
    }
  }, []);

  const reload = useCallback(async () => {
    if (!isCoach) {
      setShortlist([]);
      setCompare([]);
      setShortlistNotes({});
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await api.getCoachLists();
      applyLists(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load shortlist and compare lists');
    } finally {
      setLoading(false);
    }
  }, [isCoach, applyLists]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const shortlistIds = useMemo(
    () => new Set(shortlist.map((athlete) => athlete.id)),
    [shortlist]
  );

  const compareIds = useMemo(() => new Set(compare.map((athlete) => athlete.id)), [compare]);

  const toggleShortlist = useCallback(
    async (athlete: Athlete) => {
      setMutatingId(athlete.id);
      setError(null);
      const isSaved = shortlistIds.has(athlete.id);
      try {
        const data = isSaved
          ? await api.removeFromShortlist(athlete.id)
          : await api.addToShortlist(athlete.id);
        applyLists(data);
        showNotice(
          isSaved
            ? `${athlete.displayName} removed from shortlist.`
            : `${athlete.displayName} added to shortlist.`
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Could not update shortlist';
        setError(message);
        showNotice(message);
      } finally {
        setMutatingId(null);
      }
    },
    [shortlistIds, applyLists, showNotice]
  );

  const toggleCompare = useCallback(
    async (athlete: Athlete) => {
      setMutatingId(athlete.id);
      setError(null);
      const isCompared = compareIds.has(athlete.id);
      try {
        const data = isCompared
          ? await api.removeFromCompare(athlete.id)
          : await api.addToCompare(athlete.id);
        applyLists(data);
        showNotice(
          isCompared
            ? `${athlete.displayName} removed from comparison.`
            : `${athlete.displayName} added to comparison.`
        );
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Could not update comparison list';
        setError(message);
        showNotice(message);
      } finally {
        setMutatingId(null);
      }
    },
    [compareIds, applyLists, showNotice]
  );

  const saveShortlistNote = useCallback(
    async (athlete: Athlete, note: string): Promise<string | null> => {
      setSavingNoteId(athlete.id);
      try {
        const res = await api.updateShortlistNote(athlete.id, note);
        setShortlistNotes((prev) => ({ ...prev, [athlete.id]: res.item.note }));
        showNotice(
          res.item.note
            ? `Saved note for ${athlete.displayName}.`
            : `Cleared note for ${athlete.displayName}.`
        );
        return null;
      } catch (err) {
        return err instanceof Error ? err.message : 'Could not save note. Please try again.';
      } finally {
        setSavingNoteId(null);
      }
    },
    [showNotice]
  );

  const clearShortlist = useCallback(async () => {
    setMutatingId('shortlist-clear');
    setError(null);
    try {
      const data = await api.clearShortlist();
      applyLists(data);
      showNotice('Shortlist cleared.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not clear shortlist');
    } finally {
      setMutatingId(null);
    }
  }, [applyLists, showNotice]);

  const clearCompare = useCallback(async () => {
    setMutatingId('compare-clear');
    setError(null);
    try {
      const data = await api.clearCompare();
      applyLists(data);
      showNotice('Comparison list cleared.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not clear comparison list');
    } finally {
      setMutatingId(null);
    }
  }, [applyLists, showNotice]);

  const clearNotice = useCallback(() => setNotice(null), []);

  const value = useMemo<CoachContextValue>(
    () => ({
      shortlist,
      compare,
      shortlistIds,
      compareIds,
      shortlistNotes,
      loading,
      mutatingId,
      savingNoteId,
      error,
      notice,
      clearNotice,
      reload,
      toggleShortlist,
      toggleCompare,
      saveShortlistNote,
      clearShortlist,
      clearCompare,
    }),
    [
      shortlist,
      compare,
      shortlistIds,
      compareIds,
      shortlistNotes,
      loading,
      mutatingId,
      savingNoteId,
      error,
      notice,
      clearNotice,
      reload,
      toggleShortlist,
      toggleCompare,
      saveShortlistNote,
      clearShortlist,
      clearCompare,
    ]
  );

  return <CoachContext.Provider value={value}>{children}</CoachContext.Provider>;
}

export function useCoach(): CoachContextValue {
  const ctx = useContext(CoachContext);
  if (!ctx) {
    throw new Error('useCoach must be used within CoachProvider');
  }
  return ctx;
}
