import {
  getPrimaryMetricSummary,
  type AgeGroup,
  type MetricDirection,
  type Sport,
} from '../config/sports.js';
import type { IAthlete } from '../models/Athlete.js';
import type { IShortlist } from '../models/Shortlist.js';
import type { IUser } from '../models/User.js';
import type { UserRole } from '../types/express.js';

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AthleteDTO {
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

export interface ShortlistItemDTO {
  id: string;
  coachId: string;
  athleteId: string;
  note: string;
  athlete: AthleteDTO;
  createdAt: string;
  updatedAt: string;
}

export function serializeUser(user: IUser): UserDTO {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export function serializeAthlete(athlete: IAthlete): AthleteDTO {
  const metricsObj: Record<string, number> =
    athlete.metrics instanceof Map
      ? Object.fromEntries(athlete.metrics.entries())
      : { ...(athlete.metrics as unknown as Record<string, number>) };

  const primary = getPrimaryMetricSummary(athlete.sport, metricsObj);

  return {
    id: athlete._id.toString(),
    userId: athlete.userId ? athlete.userId.toString() : null,
    slug: athlete.slug,
    displayName: athlete.displayName,
    sport: athlete.sport,
    position: athlete.position,
    ageGroup: athlete.ageGroup,
    location: athlete.location,
    region: athlete.location,
    graduationYear: athlete.graduationYear,
    heightCm: athlete.heightCm,
    weightKg: athlete.weightKg,
    overallRating: athlete.overallRating,
    speedScore: athlete.speedScore,
    agilityScore: athlete.agilityScore,
    enduranceScore: athlete.enduranceScore,
    tacticalScore: athlete.tacticalScore,
    metrics: metricsObj,
    primaryStatLabel: primary.label,
    primaryStatValue: primary.value,
    primaryStatUnit: primary.unit,
    primaryStatDirection: primary.direction,
    bio: athlete.bio,
    strengths: athlete.strengths,
    achievements: athlete.achievements ?? [],
    highlights: athlete.highlights ?? [],
    updatedAt: athlete.updatedAt.toISOString(),
  };
}

export type ShortlistEntryFields = Pick<
  IShortlist,
  '_id' | 'coachId' | 'note' | 'createdAt' | 'updatedAt'
>;

export function serializeShortlistItem(
  entry: ShortlistEntryFields,
  athlete: IAthlete
): ShortlistItemDTO {
  return {
    id: entry._id.toString(),
    coachId: entry.coachId.toString(),
    athleteId: athlete._id.toString(),
    note: entry.note,
    athlete: serializeAthlete(athlete),
    createdAt: entry.createdAt.toISOString(),
    updatedAt: entry.updatedAt.toISOString(),
  };
}
