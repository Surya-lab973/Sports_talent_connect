import mongoose, { Schema, type Document, type Model } from 'mongoose';

export const SPORTS = ['Basketball', 'Soccer', 'Track & Field', 'Swimming'] as const;
export type Sport = (typeof SPORTS)[number];

export interface IAthleteProfile extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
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
  createdAt: Date;
  updatedAt: Date;
}

const athleteProfileSchema = new Schema<IAthleteProfile>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    displayName: { type: String, required: true, trim: true, maxlength: 80 },
    sport: { type: String, enum: SPORTS, required: true, index: true },
    position: { type: String, required: true, trim: true, maxlength: 50 },
    region: { type: String, required: true, trim: true, maxlength: 60 },
    graduationYear: { type: Number, required: true, min: 2025, max: 2035, index: true },
    heightCm: { type: Number, required: true, min: 120, max: 240 },
    weightKg: { type: Number, required: true, min: 30, max: 160 },
    overallRating: { type: Number, required: true, min: 1, max: 100, index: true },
    speedScore: { type: Number, required: true, min: 1, max: 100 },
    agilityScore: { type: Number, required: true, min: 1, max: 100 },
    enduranceScore: { type: Number, required: true, min: 1, max: 100 },
    tacticalScore: { type: Number, required: true, min: 1, max: 100 },
    primaryStatLabel: { type: String, required: true, trim: true, maxlength: 30 },
    primaryStatValue: { type: Number, required: true, min: 0, max: 9999 },
    primaryStatUnit: { type: String, required: true, trim: true, maxlength: 20 },
    bio: { type: String, required: true, trim: true, maxlength: 500 },
    strengths: {
      type: [{ type: String, trim: true, maxlength: 30 }],
      default: [],
    },
  },
  { timestamps: true }
);

athleteProfileSchema.index({ displayName: 'text', position: 'text', region: 'text', strengths: 'text' });

export const AthleteProfile: Model<IAthleteProfile> =
  (mongoose.models.AthleteProfile as Model<IAthleteProfile> | undefined) ??
  mongoose.model<IAthleteProfile>('AthleteProfile', athleteProfileSchema);
