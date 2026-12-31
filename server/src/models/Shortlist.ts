import mongoose, { Schema, type Document, type Model } from 'mongoose';

export const MAX_COMPARE_ATHLETES = 4;
export const MAX_NOTE_LENGTH = 500;

export interface IShortlist extends Document {
  _id: mongoose.Types.ObjectId;
  coachId: mongoose.Types.ObjectId;
  athleteId: mongoose.Types.ObjectId;
  note: string;
  createdAt: Date;
  updatedAt: Date;
}

const shortlistSchema = new Schema<IShortlist>(
  {
    coachId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    athleteId: {
      type: Schema.Types.ObjectId,
      ref: 'Athlete',
      required: true,
    },
    note: {
      type: String,
      trim: true,
      maxlength: MAX_NOTE_LENGTH,
      default: '',
    },
  },
  { timestamps: true }
);

shortlistSchema.index({ coachId: 1, athleteId: 1 }, { unique: true });

export const Shortlist: Model<IShortlist> =
  (mongoose.models.Shortlist as Model<IShortlist> | undefined) ??
  mongoose.model<IShortlist>('Shortlist', shortlistSchema);

export interface ICompareList extends Document {
  _id: mongoose.Types.ObjectId;
  coachId: mongoose.Types.ObjectId;
  athletes: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const compareListSchema = new Schema<ICompareList>(
  {
    coachId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    athletes: {
      type: [{ type: Schema.Types.ObjectId, ref: 'Athlete' }],
      default: [],
      validate: {
        validator(value: mongoose.Types.ObjectId[]): boolean {
          return value.length <= MAX_COMPARE_ATHLETES;
        },
        message: `You can compare up to ${MAX_COMPARE_ATHLETES} athletes at a time`,
      },
    },
  },
  { timestamps: true }
);

export const CompareList: Model<ICompareList> =
  (mongoose.models.CompareList as Model<ICompareList> | undefined) ??
  mongoose.model<ICompareList>('CompareList', compareListSchema);
