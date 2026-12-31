import { Router } from 'express';
import { HttpError } from '../lib/errors.js';
import { asyncHandler } from '../lib/http.js';
import { objectIdSchema, shortlistAddSchema, shortlistNoteSchema } from '../lib/schemas.js';
import { serializeShortlistItem } from '../lib/serializers.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { Athlete, type IAthlete } from '../models/Athlete.js';
import { Shortlist } from '../models/Shortlist.js';

export const shortlistRouter = Router();

shortlistRouter.use(requireAuth, requireRole('coach'));

function isPopulatedAthlete(value: unknown): value is IAthlete {
  return value !== null && typeof value === 'object' && '_id' in value && 'displayName' in value;
}

shortlistRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const authUser = req.authUser;
    if (!authUser) {
      throw new HttpError(401, 'Authentication required', 'AUTH_REQUIRED');
    }

    const entries = await Shortlist.find({ coachId: authUser.id })
      .sort({ createdAt: -1 })
      .populate<{ athleteId: IAthlete }>('athleteId');

    const items = entries
      .filter((entry) => isPopulatedAthlete(entry.athleteId))
      .map((entry) => serializeShortlistItem(entry, entry.athleteId));

    res.status(200).json({ items });
  })
);

shortlistRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const authUser = req.authUser;
    if (!authUser) {
      throw new HttpError(401, 'Authentication required', 'AUTH_REQUIRED');
    }

    const input = shortlistAddSchema.parse(req.body);
    const athlete = await Athlete.findById(input.athleteId);
    if (!athlete) {
      throw new HttpError(404, 'Athlete not found', 'NOT_FOUND');
    }

    const duplicate = await Shortlist.exists({
      coachId: authUser.id,
      athleteId: input.athleteId,
    });
    if (duplicate) {
      throw new HttpError(409, 'Athlete is already in your shortlist', 'DUPLICATE_SHORTLIST');
    }

    const entry = await Shortlist.create({
      coachId: authUser.id,
      athleteId: input.athleteId,
      note: input.note,
    });

    res.status(201).json({ item: serializeShortlistItem(entry, athlete) });
  })
);

shortlistRouter.patch(
  '/:athleteId',
  asyncHandler(async (req, res) => {
    const authUser = req.authUser;
    if (!authUser) {
      throw new HttpError(401, 'Authentication required', 'AUTH_REQUIRED');
    }

    const athleteId = objectIdSchema.parse(req.params.athleteId);
    const input = shortlistNoteSchema.parse(req.body);

    const entry = await Shortlist.findOneAndUpdate(
      { coachId: authUser.id, athleteId },
      { $set: { note: input.note } },
      { returnDocument: 'after', runValidators: true }
    ).populate<{ athleteId: IAthlete }>('athleteId');

    if (!entry || !isPopulatedAthlete(entry.athleteId)) {
      throw new HttpError(404, 'Athlete not found in your shortlist', 'NOT_FOUND');
    }

    res.status(200).json({ item: serializeShortlistItem(entry, entry.athleteId) });
  })
);

shortlistRouter.delete(
  '/:athleteId',
  asyncHandler(async (req, res) => {
    const authUser = req.authUser;
    if (!authUser) {
      throw new HttpError(401, 'Authentication required', 'AUTH_REQUIRED');
    }

    const athleteId = objectIdSchema.parse(req.params.athleteId);

    const deleted = await Shortlist.findOneAndDelete({
      coachId: authUser.id,
      athleteId,
    });

    if (!deleted) {
      throw new HttpError(404, 'Athlete not found in your shortlist', 'NOT_FOUND');
    }

    res.status(200).json({ removed: true, athleteId });
  })
);
