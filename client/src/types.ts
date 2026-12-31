export type UserRole = 'athlete' | 'coach';

export const SPORTS = ['Football', 'Cricket', 'Athletics', 'Basketball', 'Badminton'] as const;
export type Sport = (typeof SPORTS)[number];

export const AGE_GROUPS = ['U16', 'U18', 'U21', 'U23', 'Senior'] as const;
export type AgeGroup = (typeof AGE_GROUPS)[number];

export type MetricDirection = 'higher' | 'lower';

export const MAX_COMPARE_ATHLETES = 3;
export const MAX_NOTE_LENGTH = 500;

export interface SportMetricConfig {
  key: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  direction: MetricDirection;
}

export interface SportConfig {
  key: Sport;
  label: string;
  positions: readonly string[];
  primaryMetricKey: string;
  metrics: readonly SportMetricConfig[];
}

export interface SportsConfigResponse {
  sports: readonly Sport[];
  ageGroups: readonly AgeGroup[];
  configs: Record<Sport, SportConfig>;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Athlete {
  id: string;
  userId: string | null;
  slug: string;
  displayName: string;
  sport: Sport;
  position: string;
  ageGroup: AgeGroup;
  location: string;
  region: string;
  graduationYear: number;
  heightCm: number;
  weightKg: number;
  overallRating: number;
  speedScore: number;
  agilityScore: number;
  enduranceScore: number;
  tacticalScore: number;
  metrics: Record<string, number>;
  primaryStatLabel: string;
  primaryStatValue: number;
  primaryStatUnit: string;
  primaryStatDirection: MetricDirection;
  bio: string;
  strengths: string[];
  achievements: string[];
  highlights: string[];
  updatedAt: string;
}

export interface AthleteProfileInput {
  displayName: string;
  sport: Sport;
  position: string;
  ageGroup: AgeGroup;
  location: string;
  graduationYear: number;
  heightCm: number;
  weightKg: number;
  overallRating: number;
  speedScore: number;
  agilityScore: number;
  enduranceScore: number;
  tacticalScore: number;
  metrics: Record<string, number>;
  bio: string;
  strengths: string[];
  achievements: string[];
  highlights: string[];
}

export type AthleteSort =
  | 'rating_desc'
  | 'rating_asc'
  | 'name_asc'
  | 'name_desc'
  | 'grad_asc'
  | 'grad_desc'
  | 'metric_asc'
  | 'metric_desc';

export interface AthleteFilters {
  q: string;
  sport: '' | Sport;
  position: string;
  ageGroup: '' | AgeGroup;
  location: string;
  graduationYear: string;
  metricKey: string;
  metricValue: string;
  sort: AthleteSort;
  page: number;
}

export interface AthleteListResponse {
  athletes: Athlete[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  facets: {
    positions: string[];
    graduationYears: number[];
    ageGroups?: string[];
    locations?: string[];
  };
}

export interface ShortlistItem {
  id: string;
  coachId: string;
  athleteId: string;
  note: string;
  athlete: Athlete;
  createdAt: string;
  updatedAt: string;
}

export interface CoachListsResponse {
  shortlist: Athlete[];
  compare: Athlete[];
  shortlistIds: string[];
  compareIds: string[];
  shortlistNotes?: Record<string, string>;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface MeResponse {
  user: User;
  athleteProfile: Athlete | null;
}
