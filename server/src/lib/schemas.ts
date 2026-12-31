import { z } from 'zod';
import {
  SPORTS,
  isValidPositionForSport,
  validateMetricsForSport,
} from '../config/sports.js';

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
    region: z.string().trim().min(2).max(60),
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
  })
  .superRefine((data, ctx) => {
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
  });

export const athleteQuerySchema = z.object({
  q: z.string().trim().max(80).optional(),
  sport: z.enum(SPORTS).optional(),
  position: z.string().trim().max(50).optional(),
  graduationYear: z.coerce.number().int().min(2025).max(2035).optional(),
  sort: z
    .enum(['rating_desc', 'rating_asc', 'name_asc', 'grad_asc', 'grad_desc'])
    .default('rating_desc'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(24),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type AthleteProfileInput = z.infer<typeof athleteProfileInputSchema>;
export type AthleteQuery = z.infer<typeof athleteQuerySchema>;
