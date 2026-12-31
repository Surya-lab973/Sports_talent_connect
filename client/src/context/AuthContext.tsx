import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { ApiError, api, getStoredToken, setStoredToken } from '../lib/api';
import type { Athlete, User, UserRole } from '../types';

interface AuthContextValue {
  user: User | null;
  athleteProfile: Athlete | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
  }) => Promise<User>;
  logout: () => void;
  refreshMe: () => Promise<void>;
  setAthleteProfile: (profile: Athlete | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [athleteProfile, setAthleteProfile] = useState<Athlete | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const refreshMe = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setAthleteProfile(null);
      setError(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await api.me(token);
      setUser(data.user);
      setAthleteProfile(data.athleteProfile);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setStoredToken(null);
        setUser(null);
        setAthleteProfile(null);
      } else {
        setError(err instanceof Error ? err.message : 'Failed to verify session');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshMe();
  }, [refreshMe]);

  const login = useCallback(async (email: string, password: string): Promise<User> => {
    const data = await api.login({ email, password });
    setStoredToken(data.token);
    setUser(data.user);
    setError(null);

    if (data.user.role === 'athlete') {
      try {
        const me = await api.me(data.token);
        setAthleteProfile(me.athleteProfile);
      } catch {
        setAthleteProfile(null);
      }
    } else {
      setAthleteProfile(null);
    }

    return data.user;
  }, []);

  const register = useCallback(
    async (payload: {
      name: string;
      email: string;
      password: string;
      role: UserRole;
    }): Promise<User> => {
      const data = await api.register(payload);
      setStoredToken(data.token);
      setUser(data.user);
      setAthleteProfile(null);
      setError(null);
      return data.user;
    },
    []
  );

  const logout = useCallback(() => {
    setStoredToken(null);
    setUser(null);
    setAthleteProfile(null);
    setError(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      athleteProfile,
      loading,
      error,
      login,
      register,
      logout,
      refreshMe,
      setAthleteProfile,
    }),
    [user, athleteProfile, loading, error, login, register, logout, refreshMe]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
