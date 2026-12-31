import { Router } from 'express';
import { HttpError } from '../lib/errors.js';
import { asyncHandler } from '../lib/http.js';
import { objectIdSchema } from '../lib/schemas.js';
import { serializeAthlete } from '../lib/serializers.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { AthleteProfile, type IAthleteProfile } from '../models/AthleteProfile.js';
import { CoachList, MAX_COMPARE_ATHLETES } from '../models/CoachList.js';

export const coachListRouter = Router();

coachListRouter.use(requireAuth, requireRole('coach'));

async function getHydratedList(coachId: string): Promise<{
  shortlist: ReturnType<typeof serializeAthlete>[];
  compare: ReturnType<typeof serializeAthlete>[];
  shortlistIds: string[];
  compareIds: string[];
}> {
  const list = await CoachList.findOne({ coachId })
    .populate<{ shortlist: IAthleteProfile[] }>('shortlist')
    .populate<{ compare: IAthleteProfile[] }>('compare');

  const shortlistAthletes = (list?.shortlist ?? []).filter(
    (item): item is IAthleteProfile => item !== null && typeof item === 'object' && '_id' in item
  );
  const compareAthletes = (list?.compare ?? []).filter(
    (item): item is IAthleteProfile => item !== null && typeof item === 'object' && '_id' in item
  );

  return {
    shortlist: shortlistAthletes.map(serializeAthlete),
    compare: compareAthletes.map(serializeAthlete),
    shortlistIds: shortlistAthletes.map((a) => a._id.toString()),
    compareIds: compareAthletes.map((a) => a._id.toString()),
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
    const exists = await AthleteProfile.exists({ _id: athleteId });
    if (!exists) {
      throw new HttpError(404, 'Athlete not found', 'NOT_FOUND');
    }

    await CoachList.findOneAndUpdate(
      { coachId: authUser.id },
      { $addToSet: { shortlist: athleteId } },
      { upsert: true, new: true }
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

    await CoachList.findOneAndUpdate(
      { coachId: authUser.id },
      { $pull: { shortlist: athleteId } },
      { new: true }
    );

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

    await CoachList.findOneAndUpdate(
      { coachId: authUser.id },
      { $set: { shortlist: [] } },
      { new: true }
    );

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
    const exists = await AthleteProfile.exists({ _id: athleteId });
    if (!exists) {
      throw new HttpError(404, 'Athlete not found', 'NOT_FOUND');
    }

    const current = await CoachList.findOne({ coachId: authUser.id });
    const alreadyAdded = current?.compare.some((id) => id.toString() === athleteId) ?? false;

    if (!alreadyAdded && (current?.compare.length ?? 0) >= MAX_COMPARE_ATHLETES) {
      throw new HttpError(
        400,
        `You can compare up to ${MAX_COMPARE_ATHLETES} athletes at a time`,
        'COMPARE_LIMIT_REACHED'
      );
    }

    await CoachList.findOneAndUpdate(
      { coachId: authUser.id },
      { $addToSet: { compare: athleteId } },
      { upsert: true, new: true }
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

    await CoachList.findOneAndUpdate(
      { coachId: authUser.id },
      { $pull: { compare: athleteId } },
      { new: true }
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

    await CoachList.findOneAndUpdate(
      { coachId: authUser.id },
      { $set: { compare: [] } },
      { new: true }
    );

    const result = await getHydratedList(authUser.id);
    res.status(200).json(result);
  })
);
