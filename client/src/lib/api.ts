import type {
  Athlete,
  AthleteFilters,
  AthleteListResponse,
  AthleteProfileInput,
  AuthResponse,
  CoachListsResponse,
  MeResponse,
  ShortlistItem,
  SportsConfigResponse,
  UserRole,
} from '../types';

const configuredApiUrl = (import.meta.env.VITE_API_URL as string | undefined)?.trim();
const API_BASE_URL = configuredApiUrl
  ? configuredApiUrl.replace(/\/$/, '')
  : import.meta.env.DEV
    ? 'http://localhost:4000/api'
    : '/api';

const TOKEN_STORAGE_KEY = 'stc:v1:auth_token';

export interface ValidationDetail {
  field: string;
  message: string;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details: ValidationDetail[];

  constructor(
    status: number,
    message: string,
    code = 'API_ERROR',
    details: ValidationDetail[] = []
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage write errors (e.g. private browsing restrictions)
  }
}

interface ErrorResponseBody {
  error?: string;
  code?: string;
  details?: ValidationDetail[];
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  tokenOverride?: string | null
): Promise<T> {
  const token = tokenOverride === undefined ? getStoredToken() : tokenOverride;
  const headers = new Headers(options.headers);
  headers.set('Accept', 'application/json');

  if (options.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      0,
      'Unable to reach the server. Check that the API is running and try again.',
      'NETWORK_ERROR'
    );
  }

  const contentType = response.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');

  if (!response.ok) {
    if (isJson) {
      const body = (await response.json()) as ErrorResponseBody;
      throw new ApiError(
        response.status,
        body.error ?? 'Request failed',
        body.code ?? 'REQUEST_ERROR',
        Array.isArray(body.details) ? body.details : []
      );
    }
    throw new ApiError(response.status, `Request failed with status ${response.status}`);
  }

  if (!isJson) {
    throw new ApiError(502, 'Unexpected response format from server', 'INVALID_RESPONSE');
  }

  return (await response.json()) as T;
}

export const api = {
  register(payload: { name: string; email: string; password: string; role: UserRole }) {
    return request<AuthResponse>(
      '/auth/register',
      { method: 'POST', body: JSON.stringify(payload) },
      null
    );
  },

  login(payload: { email: string; password: string }) {
    return request<AuthResponse>(
      '/auth/login',
      { method: 'POST', body: JSON.stringify(payload) },
      null
    );
  },

  me(tokenOverride?: string | null) {
    return request<MeResponse>('/auth/me', { method: 'GET' }, tokenOverride);
  },

  getSports() {
    return request<SportsConfigResponse>('/sports', { method: 'GET' }, null);
  },

  createAthlete(input: AthleteProfileInput) {
    return request<{ athlete: Athlete }>('/athletes', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  updateAthlete(id: string, input: AthleteProfileInput) {
    return request<{ athlete: Athlete }>(`/athletes/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  },

  getAthletes(filters: AthleteFilters) {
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
    params.set('sort', filters.sort);
    params.set('page', String(filters.page));
    params.set('limit', '12');

    return request<AthleteListResponse>(`/athletes?${params.toString()}`, { method: 'GET' });
  },

  getAthleteById(id: string) {
    return request<{ athlete: Athlete }>(`/athletes/${encodeURIComponent(id)}`, {
      method: 'GET',
    });
  },

  getMyProfile() {
    return request<{ athlete: Athlete | null }>('/athletes/me', { method: 'GET' });
  },

  saveMyProfile(input: AthleteProfileInput) {
    return request<{ athlete: Athlete }>('/athletes/me', {
      method: 'PUT',
      body: JSON.stringify(input),
    });
  },

  getCoachLists() {
    return request<CoachListsResponse>('/coach/lists', { method: 'GET' });
  },

  addToShortlist(athleteId: string) {
    return request<CoachListsResponse>(
      `/coach/shortlist/${encodeURIComponent(athleteId)}`,
      { method: 'POST' }
    );
  },

  removeFromShortlist(athleteId: string) {
    return request<CoachListsResponse>(
      `/coach/shortlist/${encodeURIComponent(athleteId)}`,
      { method: 'DELETE' }
    );
  },

  clearShortlist() {
    return request<CoachListsResponse>('/coach/shortlist', { method: 'DELETE' });
  },

  updateShortlistNote(athleteId: string, note: string) {
    return request<{ item: ShortlistItem }>(`/shortlist/${encodeURIComponent(athleteId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ note }),
    });
  },

  addToCompare(athleteId: string) {
    return request<CoachListsResponse>(
      `/coach/compare/${encodeURIComponent(athleteId)}`,
      { method: 'POST' }
    );
  },

  removeFromCompare(athleteId: string) {
    return request<CoachListsResponse>(
      `/coach/compare/${encodeURIComponent(athleteId)}`,
      { method: 'DELETE' }
    );
  },

  clearCompare() {
    return request<CoachListsResponse>('/coach/compare', { method: 'DELETE' });
  },
};
