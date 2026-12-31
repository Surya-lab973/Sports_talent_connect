import { z } from 'zod';
import {
  AGE_GROUPS,
  SPORTS,
  getMetricConfig,
  isValidPositionForSport,
  validateMetricsForSport,
} from '../config/sports.js';
import { MAX_NOTE_LENGTH } from '../models/Shortlist.js';

export const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid identifier format');

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(120),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters'),
  role: z.enum(['athlete', 'coach']),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address').max(120),
  password: z.string().min(1, 'Password is required').max(72),
});

export const athleteProfileInputSchema = z
  .object({
    displayName: z.string().trim().min(2).max(80),
    sport: z.enum(SPORTS),
    position: z.string().trim().min(2).max(50),
    ageGroup: z.enum(AGE_GROUPS).default('U18'),
    location: z.string().trim().min(2).max(80).optional(),
    region: z.string().trim().min(2).max(80).optional(),
    graduationYear: z.coerce.number().int().min(2025).max(2035),
    heightCm: z.coerce.number().min(120).max(240),
    weightKg: z.coerce.number().min(30).max(160),
    overallRating: z.coerce.number().int().min(1).max(100),
    speedScore: z.coerce.number().int().min(1).max(100),
    agilityScore: z.coerce.number().int().min(1).max(100),
    enduranceScore: z.coerce.number().int().min(1).max(100),
    tacticalScore: z.coerce.number().int().min(1).max(100),
    metrics: z.record(z.string(), z.coerce.number().finite()).default({}),
    bio: z.string().trim().min(10, 'Bio must be at least 10 characters').max(500),
    strengths: z
      .array(z.string().trim().min(2).max(30))
      .max(5, 'Add up to 5 strengths')
      .default([]),
    achievements: z
      .array(z.string().trim().min(2, 'Each achievement must be at least 2 characters').max(120))
      .max(6, 'Add up to 6 achievements')
      .default([]),
    highlights: z
      .array(z.string().trim().min(2, 'Each highlight must be at least 2 characters').max(120))
      .max(6, 'Add up to 6 highlights')
      .default([]),
  })
  .superRefine((data, ctx) => {
    const resolvedLocation = data.location ?? data.region;
    if (!resolvedLocation) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['location'],
        message: 'Location is required',
      });
    }

    if (!isValidPositionForSport(data.sport, data.position)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['position'],
        message: `"${data.position}" is not a valid position for ${data.sport}`,
      });
    }

    const metricErrors = validateMetricsForSport(data.sport, data.metrics);
    for (const message of metricErrors) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['metrics'],
        message,
      });
    }
  })
  .transform((data) => ({
    displayName: data.displayName,
    sport: data.sport,
    position: data.position,
    ageGroup: data.ageGroup,
    location: data.location ?? data.region ?? '',
    graduationYear: data.graduationYear,
    heightCm: data.heightCm,
    weightKg: data.weightKg,
    overallRating: data.overallRating,
    speedScore: data.speedScore,
    agilityScore: data.agilityScore,
    enduranceScore: data.enduranceScore,
    tacticalScore: data.tacticalScore,
    metrics: data.metrics,
    bio: data.bio,
    strengths: data.strengths,
    achievements: data.achievements,
    highlights: data.highlights,
  }));

export const athleteQuerySchema = z
  .object({
    q: z.string().trim().max(80).optional(),
    sport: z.enum(SPORTS).optional(),
    position: z.string().trim().max(50).optional(),
    ageGroup: z.enum(AGE_GROUPS).optional(),
    location: z.string().trim().max(80).optional(),
    graduationYear: z.coerce.number().int().min(2025).max(2035).optional(),
    metricKey: z.string().trim().max(40).optional(),
    metricValue: z.coerce.number().finite().optional(),
    sort: z
      .enum([
        'rating_desc',
        'rating_asc',
        'name_asc',
        'name_desc',
        'grad_asc',
        'grad_desc',
        'metric_asc',
        'metric_desc',
      ])
      .default('rating_desc'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(24),
  })
  .superRefine((query, ctx) => {
    if (query.metricValue !== undefined && !query.metricKey) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['metricKey'],
        message: 'metricKey is required when metricValue is provided',
      });
    }

    if ((query.sort === 'metric_asc' || query.sort === 'metric_desc') && !query.metricKey) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['metricKey'],
        message: 'metricKey is required when sorting by a metric',
      });
    }

    if (query.metricKey && !query.sport) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['sport'],
        message: 'sport is required when filtering or sorting by metricKey',
      });
      return;
    }

    if (query.sport && query.metricKey) {
      const def = getMetricConfig(query.sport, query.metricKey);
      if (!def) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['metricKey'],
          message: `Unknown metric "${query.metricKey}" for ${query.sport}`,
        });
        return;
      }

      if (
        query.metricValue !== undefined &&
        (query.metricValue < def.min || query.metricValue > def.max)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['metricValue'],
          message: `Metric "${def.label}" benchmark must be between ${def.min} and ${def.max} ${def.unit}`,
        });
      }
    }
  });

export const shortlistAddSchema = z.object({
  athleteId: objectIdSchema,
  note: z.string().trim().max(MAX_NOTE_LENGTH).default(''),
});

export const shortlistNoteSchema = z.object({
  note: z.string().trim().max(MAX_NOTE_LENGTH),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type AthleteProfileInput = z.infer<typeof athleteProfileInputSchema>;
export type AthleteQuery = z.infer<typeof athleteQuerySchema>;
