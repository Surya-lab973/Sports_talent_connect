import { Router } from 'express';
import type { SortOrder } from 'mongoose';
import { HttpError } from '../lib/errors.js';
import { asyncHandler, escapeRegex } from '../lib/http.js';
import {
  athleteProfileInputSchema,
  athleteQuerySchema,
  objectIdSchema,
} from '../lib/schemas.js';
import { serializeAthlete } from '../lib/serializers.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { AthleteProfile } from '../models/AthleteProfile.js';

export const athleteRouter = Router();

athleteRouter.get(
  '/',
  requireAuth,
  requireRole('coach'),
  asyncHandler(async (req, res) => {
    const query = athleteQuerySchema.parse(req.query);
    const filter: Record<string, unknown> = {};

    if (query.sport) {
      filter.sport = query.sport;
    }

    if (query.position) {
      filter.position = new RegExp(`^${escapeRegex(query.position)}$`, 'i');
    }

    if (query.graduationYear) {
      filter.graduationYear = query.graduationYear;
    }

    if (query.q) {
      const pattern = new RegExp(escapeRegex(query.q), 'i');
      filter.$or = [
        { displayName: pattern },
        { position: pattern },
        { region: pattern },
        { sport: pattern },
        { strengths: pattern },
      ];
    }

    const sortMap: Record<typeof query.sort, Record<string, SortOrder>> = {
      rating_desc: { overallRating: -1, displayName: 1 },
      rating_asc: { overallRating: 1, displayName: 1 },
      name_asc: { displayName: 1 },
      grad_asc: { graduationYear: 1, overallRating: -1 },
      grad_desc: { graduationYear: -1, overallRating: -1 },
    };

    const skip = (query.page - 1) * query.limit;

    const [athletes, total, positions, years] = await Promise.all([
      AthleteProfile.find(filter)
        .sort(sortMap[query.sort])
        .skip(skip)
        .limit(query.limit),
      AthleteProfile.countDocuments(filter),
      AthleteProfile.distinct('position', query.sport ? { sport: query.sport } : {}),
      AthleteProfile.distinct('graduationYear'),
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
      },
    });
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

    const profile = await AthleteProfile.findOne({ userId: authUser.id });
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
    const cleanedStrengths = Array.from(new Set(input.strengths.map((s) => s.trim()).filter(Boolean)));

    const profile = await AthleteProfile.findOneAndUpdate(
      { userId: authUser.id },
      {
        $set: {
          displayName: input.displayName,
          sport: input.sport,
          position: input.position,
          region: input.region,
          graduationYear: input.graduationYear,
          heightCm: input.heightCm,
          weightKg: input.weightKg,
          overallRating: input.overallRating,
          speedScore: input.speedScore,
          agilityScore: input.agilityScore,
          enduranceScore: input.enduranceScore,
          tacticalScore: input.tacticalScore,
          primaryStatLabel: input.primaryStatLabel,
          primaryStatValue: input.primaryStatValue,
          primaryStatUnit: input.primaryStatUnit,
          bio: input.bio,
          strengths: cleanedStrengths,
        },
        $setOnInsert: {
          userId: authUser.id,
        },
      },
      { new: true, upsert: true, runValidators: true }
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
    const athlete = await AthleteProfile.findById(athleteId);

    if (!athlete) {
      throw new HttpError(404, 'Athlete profile not found', 'NOT_FOUND');
    }

    if (authUser.role === 'athlete' && athlete.userId.toString() !== authUser.id) {
      throw new HttpError(403, 'Athletes can only view their own profile', 'FORBIDDEN');
    }

    res.status(200).json({ athlete: serializeAthlete(athlete) });
  })
);
