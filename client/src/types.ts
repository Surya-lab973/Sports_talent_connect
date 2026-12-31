export type UserRole = 'athlete' | 'coach';

export const SPORTS = ['Basketball', 'Soccer', 'Track & Field', 'Swimming'] as const;
export type Sport = (typeof SPORTS)[number];

export const MAX_COMPARE_ATHLETES = 4;

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Athlete {
  id: string;
  userId: string;
  displayName: string;
  sport: Sport;
  position: string;
  region: string;
  graduationYear: number;
  heightCm: number;
  weightKg: number;
  overallRating: number;
  speedScore: number;
  agilityScore: number;
  enduranceScore: number;
  tacticalScore: number;
  primaryStatLabel: string;
  primaryStatValue: number;
  primaryStatUnit: string;
  bio: string;
  strengths: string[];
  updatedAt: string;
}

export interface AthleteProfileInput {
  displayName: string;
  sport: Sport;
  position: string;
  region: string;
  graduationYear: number;
  heightCm: number;
  weightKg: number;
  overallRating: number;
  speedScore: number;
  agilityScore: number;
  enduranceScore: number;
  tacticalScore: number;
  primaryStatLabel: string;
  primaryStatValue: number;
  primaryStatUnit: string;
  bio: string;
  strengths: string[];
}

export type AthleteSort =
  | 'rating_desc'
  | 'rating_asc'
  | 'name_asc'
  | 'grad_asc'
  | 'grad_desc';

export interface AthleteFilters {
  q: string;
  sport: '' | Sport;
  position: string;
  graduationYear: string;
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
  };
}

export interface CoachListsResponse {
  shortlist: Athlete[];
  compare: Athlete[];
  shortlistIds: string[];
  compareIds: string[];
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface MeResponse {
  user: User;
  athleteProfile: Athlete | null;
}
