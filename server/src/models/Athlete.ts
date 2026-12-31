import mongoose, { Schema, type Document, type Model, type Query } from 'mongoose';
import {
  AGE_GROUPS,
  SPORTS,
  isValidPositionForSport,
  validateMetricsForSport,
  type AgeGroup,
  type Sport,
} from '../config/sports.js';

function isSport(value: unknown): value is Sport {
  return typeof value === 'string' && (SPORTS as readonly string[]).includes(value);
}

function getSportFromValidatorContext(
  ctx: IAthlete | Query<unknown, IAthlete>
): Sport | undefined {
  if ('sport' in ctx && isSport(ctx.sport)) {
    return ctx.sport;
  }
  if ('get' in ctx && typeof ctx.get === 'function') {
    const val = (ctx as Query<unknown, IAthlete>).get('sport');
    if (isSport(val)) {
      return val;
    }
  }
  if ('getUpdate' in ctx && typeof ctx.getUpdate === 'function') {
    const update = ctx.getUpdate();
    if (update && typeof update === 'object' && !Array.isArray(update)) {
      const setObj = '$set' in update ? update.$set : undefined;
      if (setObj && typeof setObj === 'object' && 'sport' in setObj && isSport(setObj.sport)) {
        return setObj.sport;
      }
      if ('sport' in update && isSport(update.sport)) {
        return update.sport;
      }
    }
  }
  return undefined;
}

export interface IAthlete extends Document {
  _id: mongoose.Types.ObjectId;
  userId?: mongoose.Types.ObjectId;
  slug: string;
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
  metrics: Map<string, number>;
  bio: string;
  strengths: string[];
  achievements: string[];
  highlights: string[];
  createdAt: Date;
  updatedAt: Date;
}

const athleteSchema = new Schema<IAthlete>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      unique: true,
      sparse: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 100,
    },
    displayName: { type: String, required: true, trim: true, maxlength: 80 },
    sport: { type: String, enum: SPORTS, required: true, index: true },
    position: {
      type: String,
      required: true,
      trim: true,
      maxlength: 50,
      validate: {
        validator(this: IAthlete | Query<unknown, IAthlete>, value: string): boolean {
          const sport = getSportFromValidatorContext(this);
          if (!sport) return true;
          return isValidPositionForSport(sport, value);
        },
        message(props: { value: string }): string {
          return `"${props.value}" is not a valid position for the selected sport`;
        },
      },
    },
    ageGroup: {
      type: String,
      enum: AGE_GROUPS,
      required: true,
      index: true,
    },
    location: { type: String, required: true, trim: true, maxlength: 80, index: true },
    graduationYear: { type: Number, required: true, min: 2025, max: 2035, index: true },
    heightCm: { type: Number, required: true, min: 120, max: 240 },
    weightKg: { type: Number, required: true, min: 30, max: 160 },
    overallRating: { type: Number, required: true, min: 1, max: 100, index: true },
    speedScore: { type: Number, required: true, min: 1, max: 100 },
    agilityScore: { type: Number, required: true, min: 1, max: 100 },
    enduranceScore: { type: Number, required: true, min: 1, max: 100 },
    tacticalScore: { type: Number, required: true, min: 1, max: 100 },
    metrics: {
      type: Map,
      of: Number,
      default: () => new Map<string, number>(),
      validate: {
        validator(
          this: IAthlete | Query<unknown, IAthlete>,
          value: Map<string, number> | Record<string, number>
        ): boolean {
          const sport = getSportFromValidatorContext(this);
          if (!sport) return true;
          const record = value instanceof Map ? Object.fromEntries(value.entries()) : value;
          return validateMetricsForSport(sport, record).length === 0;
        },
        message: 'One or more sport metrics are invalid or out of range',
      },
    },
    bio: { type: String, required: true, trim: true, maxlength: 500 },
    strengths: {
      type: [{ type: String, trim: true, maxlength: 30 }],
      default: [],
    },
    achievements: {
      type: [{ type: String, trim: true, maxlength: 120 }],
      default: [],
      validate: {
        validator(value: string[]): boolean {
          return value.length <= 6;
        },
        message: 'Add up to 6 achievements',
      },
    },
    highlights: {
      type: [{ type: String, trim: true, maxlength: 120 }],
      default: [],
      validate: {
        validator(value: string[]): boolean {
          return value.length <= 6;
        },
        message: 'Add up to 6 highlights',
      },
    },
  },
  { timestamps: true }
);

athleteSchema.index({ displayName: 'text', position: 'text', location: 'text', strengths: 'text' });

export const Athlete: Model<IAthlete> =
  (mongoose.models.Athlete as Model<IAthlete> | undefined) ??
  mongoose.model<IAthlete>('Athlete', athleteSchema);
