import { Router } from 'express';
import { HttpError } from '../lib/errors.js';
import { asyncHandler } from '../lib/http.js';
import { objectIdSchema } from '../lib/schemas.js';
import { serializeAthlete } from '../lib/serializers.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { Athlete, type IAthlete } from '../models/Athlete.js';
import { CompareList, MAX_COMPARE_ATHLETES, Shortlist } from '../models/Shortlist.js';

export const coachListRouter = Router();

coachListRouter.use(requireAuth, requireRole('coach'));

function isPopulatedAthlete(value: unknown): value is IAthlete {
  return value !== null && typeof value === 'object' && '_id' in value && 'displayName' in value;
}

async function getHydratedList(coachId: string): Promise<{
  shortlist: ReturnType<typeof serializeAthlete>[];
  compare: ReturnType<typeof serializeAthlete>[];
  shortlistIds: string[];
  compareIds: string[];
  shortlistNotes: Record<string, string>;
}> {
  const [shortlistEntries, compareDoc] = await Promise.all([
    Shortlist.find({ coachId })
      .sort({ createdAt: -1 })
      .populate<{ athleteId: IAthlete }>('athleteId'),
    CompareList.findOne({ coachId }).populate<{ athletes: IAthlete[] }>('athletes'),
  ]);

  const validShortlistEntries = shortlistEntries.filter((entry) =>
    isPopulatedAthlete(entry.athleteId)
  );
  const shortlistAthletes = validShortlistEntries.map((entry) => entry.athleteId);
  const shortlistNotes: Record<string, string> = {};
  for (const entry of validShortlistEntries) {
    shortlistNotes[entry.athleteId._id.toString()] = entry.note ?? '';
  }
  const compareAthletes = (compareDoc?.athletes ?? []).filter(isPopulatedAthlete);

  return {
    shortlist: shortlistAthletes.map(serializeAthlete),
    compare: compareAthletes.map(serializeAthlete),
    shortlistIds: shortlistAthletes.map((a) => a._id.toString()),
    compareIds: compareAthletes.map((a) => a._id.toString()),
    shortlistNotes,
  };
}

coachListRouter.get(
  '/lists',
  asyncHandler(async (req, res) => {
    const authUser = req.authUser;
    if (!authUser) {
      throw new HttpError(401, 'Authentication required', 'AUTH_REQUIRED');
    }

    const result = await getHydratedList(authUser.id);
    res.status(200).json(result);
  })
);

coachListRouter.post(
  '/shortlist/:athleteId',
  asyncHandler(async (req, res) => {
    const authUser = req.authUser;
    if (!authUser) {
      throw new HttpError(401, 'Authentication required', 'AUTH_REQUIRED');
    }

    const athleteId = objectIdSchema.parse(req.params.athleteId);
    const exists = await Athlete.exists({ _id: athleteId });
    if (!exists) {
      throw new HttpError(404, 'Athlete not found', 'NOT_FOUND');
    }

    await Shortlist.findOneAndUpdate(
      { coachId: authUser.id, athleteId },
      { $setOnInsert: { coachId: authUser.id, athleteId, note: '' } },
      { upsert: true, returnDocument: 'after' }
    );

    const result = await getHydratedList(authUser.id);
    res.status(200).json(result);
  })
);

coachListRouter.delete(
  '/shortlist/:athleteId',
  asyncHandler(async (req, res) => {
    const authUser = req.authUser;
    if (!authUser) {
      throw new HttpError(401, 'Authentication required', 'AUTH_REQUIRED');
    }

    const athleteId = objectIdSchema.parse(req.params.athleteId);
    await Shortlist.findOneAndDelete({ coachId: authUser.id, athleteId });

    const result = await getHydratedList(authUser.id);
    res.status(200).json(result);
  })
);

coachListRouter.delete(
  '/shortlist',
  asyncHandler(async (req, res) => {
    const authUser = req.authUser;
    if (!authUser) {
      throw new HttpError(401, 'Authentication required', 'AUTH_REQUIRED');
    }

    await Shortlist.deleteMany({ coachId: authUser.id });

    const result = await getHydratedList(authUser.id);
    res.status(200).json(result);
  })
);

coachListRouter.post(
  '/compare/:athleteId',
  asyncHandler(async (req, res) => {
    const authUser = req.authUser;
    if (!authUser) {
      throw new HttpError(401, 'Authentication required', 'AUTH_REQUIRED');
    }

    const athleteId = objectIdSchema.parse(req.params.athleteId);
    const exists = await Athlete.exists({ _id: athleteId });
    if (!exists) {
      throw new HttpError(404, 'Athlete not found', 'NOT_FOUND');
    }

    const current = await CompareList.findOne({ coachId: authUser.id });
    const alreadyAdded = current?.athletes.some((id) => id.toString() === athleteId) ?? false;

    if (!alreadyAdded && (current?.athletes.length ?? 0) >= MAX_COMPARE_ATHLETES) {
      throw new HttpError(
        400,
        `You can compare up to ${MAX_COMPARE_ATHLETES} athletes at a time`,
        'COMPARE_LIMIT_REACHED'
      );
    }

    await CompareList.findOneAndUpdate(
      { coachId: authUser.id },
      { $addToSet: { athletes: athleteId } },
      { upsert: true, returnDocument: 'after' }
    );

    const result = await getHydratedList(authUser.id);
    res.status(200).json(result);
  })
);

coachListRouter.delete(
  '/compare/:athleteId',
  asyncHandler(async (req, res) => {
    const authUser = req.authUser;
    if (!authUser) {
      throw new HttpError(401, 'Authentication required', 'AUTH_REQUIRED');
    }

    const athleteId = objectIdSchema.parse(req.params.athleteId);

    await CompareList.findOneAndUpdate(
      { coachId: authUser.id },
      { $pull: { athletes: athleteId } },
      { returnDocument: 'after' }
    );

    const result = await getHydratedList(authUser.id);
    res.status(200).json(result);
  })
);

coachListRouter.delete(
  '/compare',
  asyncHandler(async (req, res) => {
    const authUser = req.authUser;
    if (!authUser) {
      throw new HttpError(401, 'Authentication required', 'AUTH_REQUIRED');
    }

    await CompareList.findOneAndUpdate(
      { coachId: authUser.id },
      { $set: { athletes: [] } },
      { returnDocument: 'after' }
    );

    const result = await getHydratedList(authUser.id);
    res.status(200).json(result);
  })
);
