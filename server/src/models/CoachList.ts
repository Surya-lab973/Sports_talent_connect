import mongoose, { Schema, type Document, type Model } from 'mongoose';

export const MAX_COMPARE_ATHLETES = 4;

export interface ICoachList extends Document {
  _id: mongoose.Types.ObjectId;
  coachId: mongoose.Types.ObjectId;
  shortlist: mongoose.Types.ObjectId[];
  compare: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const coachListSchema = new Schema<ICoachList>(
  {
    coachId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    shortlist: {
      type: [{ type: Schema.Types.ObjectId, ref: 'AthleteProfile' }],
      default: [],
    },
    compare: {
      type: [{ type: Schema.Types.ObjectId, ref: 'AthleteProfile' }],
      default: [],
    },
  },
  { timestamps: true }
);

export const CoachList: Model<ICoachList> =
  (mongoose.models.CoachList as Model<ICoachList> | undefined) ??
  mongoose.model<ICoachList>('CoachList', coachListSchema);
