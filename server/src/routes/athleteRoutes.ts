import { Router } from 'express';
import { buildAthleteFilter, buildAthleteSort } from '../lib/athleteQuery.js';
import { HttpError } from '../lib/errors.js';
import { asyncHandler } from '../lib/http.js';
import {
  athleteProfileInputSchema,
  athleteQuerySchema,
  objectIdSchema,
} from '../lib/schemas.js';
import { serializeAthlete } from '../lib/serializers.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { Athlete } from '../models/Athlete.js';

export const athleteRouter = Router();

function cleanStringList(items: string[]): string[] {
  return Array.from(new Set(items.map((item) => item.trim()).filter(Boolean)));
}

function buildSlug(displayName: string, userId: string): string {
  const base = displayName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${base || 'athlete'}-${userId.slice(-6)}`;
}

athleteRouter.get(
  '/',
  requireAuth,
  requireRole('coach'),
  asyncHandler(async (req, res) => {
    const query = athleteQuerySchema.parse(req.query);
    const filter = buildAthleteFilter(query);
    const sort = buildAthleteSort(query);
    const skip = (query.page - 1) * query.limit;

    const [athletes, total, positions, years, ageGroups, locations] = await Promise.all([
      Athlete.find(filter).sort(sort).skip(skip).limit(query.limit),
      Athlete.countDocuments(filter),
      Athlete.distinct('position', query.sport ? { sport: query.sport } : {}),
      Athlete.distinct('graduationYear'),
      Athlete.distinct('ageGroup'),
      Athlete.distinct('location'),
    ]);

    res.status(200).json({
      athletes: athletes.map(serializeAthlete),
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.limit)),
      },
      facets: {
        positions: (positions as string[]).sort((a, b) => a.localeCompare(b)),
        graduationYears: (years as number[]).sort((a, b) => a - b),
        ageGroups: (ageGroups as string[]).sort((a, b) => a.localeCompare(b)),
        locations: (locations as string[]).sort((a, b) => a.localeCompare(b)),
      },
    });
  })
);

athleteRouter.post(
  '/',
  requireAuth,
  requireRole('athlete'),
  asyncHandler(async (req, res) => {
    const authUser = req.authUser;
    if (!authUser) {
      throw new HttpError(401, 'Authentication required', 'AUTH_REQUIRED');
    }

    const input = athleteProfileInputSchema.parse(req.body);
    const existing = await Athlete.findOne({ userId: authUser.id }).select('_id').lean();
    if (existing) {
      throw new HttpError(409, 'You already have an athlete profile', 'PROFILE_EXISTS');
    }

    const cleanedStrengths = cleanStringList(input.strengths);
    const cleanedAchievements = cleanStringList(input.achievements);
    const cleanedHighlights = cleanStringList(input.highlights);

    const athlete = await Athlete.create({
      userId: authUser.id,
      slug: buildSlug(input.displayName, authUser.id),
      displayName: input.displayName,
      sport: input.sport,
      position: input.position,
      ageGroup: input.ageGroup,
      location: input.location,
      graduationYear: input.graduationYear,
      heightCm: input.heightCm,
      weightKg: input.weightKg,
      overallRating: input.overallRating,
      speedScore: input.speedScore,
      agilityScore: input.agilityScore,
      enduranceScore: input.enduranceScore,
      tacticalScore: input.tacticalScore,
      metrics: input.metrics,
      bio: input.bio,
      strengths: cleanedStrengths,
      achievements: cleanedAchievements,
      highlights: cleanedHighlights,
    });

    res.status(201).json({ athlete: serializeAthlete(athlete) });
  })
);

athleteRouter.get(
  '/me',
  requireAuth,
  requireRole('athlete'),
  asyncHandler(async (req, res) => {
    const authUser = req.authUser;
    if (!authUser) {
      throw new HttpError(401, 'Authentication required', 'AUTH_REQUIRED');
    }

    const profile = await Athlete.findOne({ userId: authUser.id });
    res.status(200).json({
      athlete: profile ? serializeAthlete(profile) : null,
    });
  })
);

athleteRouter.put(
  '/me',
  requireAuth,
  requireRole('athlete'),
  asyncHandler(async (req, res) => {
    const authUser = req.authUser;
    if (!authUser) {
      throw new HttpError(401, 'Authentication required', 'AUTH_REQUIRED');
    }

    const input = athleteProfileInputSchema.parse(req.body);
    const cleanedStrengths = cleanStringList(input.strengths);
    const cleanedAchievements = cleanStringList(input.achievements);
    const cleanedHighlights = cleanStringList(input.highlights);

    const profile = await Athlete.findOneAndUpdate(
      { userId: authUser.id },
      {
        $set: {
          displayName: input.displayName,
          sport: input.sport,
          position: input.position,
          ageGroup: input.ageGroup,
          location: input.location,
          graduationYear: input.graduationYear,
          heightCm: input.heightCm,
          weightKg: input.weightKg,
          overallRating: input.overallRating,
          speedScore: input.speedScore,
          agilityScore: input.agilityScore,
          enduranceScore: input.enduranceScore,
          tacticalScore: input.tacticalScore,
          metrics: input.metrics,
          bio: input.bio,
          strengths: cleanedStrengths,
          achievements: cleanedAchievements,
          highlights: cleanedHighlights,
        },
        $setOnInsert: {
          userId: authUser.id,
          slug: buildSlug(input.displayName, authUser.id),
        },
      },
      { returnDocument: 'after', upsert: true, runValidators: true }
    );

    res.status(200).json({ athlete: serializeAthlete(profile) });
  })
);

athleteRouter.get(
  '/:id',
  requireAuth,
  asyncHandler(async (req, res) => {
    const authUser = req.authUser;
    if (!authUser) {
      throw new HttpError(401, 'Authentication required', 'AUTH_REQUIRED');
    }

    const athleteId = objectIdSchema.parse(req.params.id);
    const athlete = await Athlete.findById(athleteId);

    if (!athlete) {
      throw new HttpError(404, 'Athlete profile not found', 'NOT_FOUND');
    }

    if (authUser.role === 'athlete' && athlete.userId?.toString() !== authUser.id) {
      throw new HttpError(403, 'Athletes can only view their own profile', 'FORBIDDEN');
    }

    res.status(200).json({ athlete: serializeAthlete(athlete) });
  })
);

athleteRouter.put(
  '/:id',
  requireAuth,
  requireRole('athlete'),
  asyncHandler(async (req, res) => {
    const authUser = req.authUser;
    if (!authUser) {
      throw new HttpError(401, 'Authentication required', 'AUTH_REQUIRED');
    }

    const athleteId = objectIdSchema.parse(req.params.id);
    const input = athleteProfileInputSchema.parse(req.body);
    const existing = await Athlete.findById(athleteId);

    if (!existing) {
      throw new HttpError(404, 'Athlete profile not found', 'NOT_FOUND');
    }

    if (existing.userId?.toString() !== authUser.id) {
      throw new HttpError(403, 'You can only update your own athlete profile', 'FORBIDDEN');
    }

    const cleanedStrengths = cleanStringList(input.strengths);
    const cleanedAchievements = cleanStringList(input.achievements);
    const cleanedHighlights = cleanStringList(input.highlights);

    const updated = await Athlete.findByIdAndUpdate(
      athleteId,
      {
        $set: {
          displayName: input.displayName,
          sport: input.sport,
          position: input.position,
          ageGroup: input.ageGroup,
          location: input.location,
          graduationYear: input.graduationYear,
          heightCm: input.heightCm,
          weightKg: input.weightKg,
          overallRating: input.overallRating,
          speedScore: input.speedScore,
          agilityScore: input.agilityScore,
          enduranceScore: input.enduranceScore,
          tacticalScore: input.tacticalScore,
          metrics: input.metrics,
          bio: input.bio,
          strengths: cleanedStrengths,
          achievements: cleanedAchievements,
          highlights: cleanedHighlights,
        },
      },
      { returnDocument: 'after', runValidators: true }
    );

    if (!updated) {
      throw new HttpError(404, 'Athlete profile not found', 'NOT_FOUND');
    }

    res.status(200).json({ athlete: serializeAthlete(updated) });
  })
);
