import type { IAthleteProfile, Sport } from '../models/AthleteProfile.js';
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

export function serializeUser(user: IUser): UserDTO {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export function serializeAthlete(athlete: IAthleteProfile): AthleteDTO {
  return {
    id: athlete._id.toString(),
    userId: athlete.userId.toString(),
    displayName: athlete.displayName,
    sport: athlete.sport,
    position: athlete.position,
    region: athlete.region,
    graduationYear: athlete.graduationYear,
    heightCm: athlete.heightCm,
    weightKg: athlete.weightKg,
    overallRating: athlete.overallRating,
    speedScore: athlete.speedScore,
    agilityScore: athlete.agilityScore,
    enduranceScore: athlete.enduranceScore,
    tacticalScore: athlete.tacticalScore,
    primaryStatLabel: athlete.primaryStatLabel,
    primaryStatValue: athlete.primaryStatValue,
    primaryStatUnit: athlete.primaryStatUnit,
    bio: athlete.bio,
    strengths: athlete.strengths,
    updatedAt: athlete.updatedAt.toISOString(),
  };
}
