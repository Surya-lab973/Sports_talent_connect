import bcrypt from 'bcrypt';
import { Router } from 'express';
import { HttpError } from '../lib/errors.js';
import { asyncHandler } from '../lib/http.js';
import { loginSchema, registerSchema } from '../lib/schemas.js';
import { serializeAthlete, serializeUser } from '../lib/serializers.js';
import { requireAuth, signAuthToken } from '../middleware/auth.js';
import { authRateLimiter } from '../middleware/rateLimit.js';
import { AthleteProfile } from '../models/AthleteProfile.js';
import { User } from '../models/User.js';

const BCRYPT_ROUNDS = 12;

export const authRouter = Router();

authRouter.post(
  '/register',
  authRateLimiter,
  asyncHandler(async (req, res) => {
    const input = registerSchema.parse(req.body);

    const existing = await User.findOne({ email: input.email }).select('_id').lean();
    if (existing) {
      throw new HttpError(409, 'An account with this email already exists', 'EMAIL_TAKEN');
    }

    const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
    const user = await User.create({
      name: input.name,
      email: input.email,
      passwordHash,
      role: input.role,
    });

    const userDto = serializeUser(user);
    const token = signAuthToken(userDto);

    res.status(201).json({ token, user: userDto });
  })
);

authRouter.post(
  '/login',
  authRateLimiter,
  asyncHandler(async (req, res) => {
    const input = loginSchema.parse(req.body);

    const user = await User.findOne({ email: input.email }).select('+passwordHash');
    if (!user) {
      throw new HttpError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
    }

    const passwordMatches = await bcrypt.compare(input.password, user.passwordHash);
    if (!passwordMatches) {
      throw new HttpError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
    }

    const userDto = serializeUser(user);
    const token = signAuthToken(userDto);

    res.status(200).json({ token, user: userDto });
  })
);

authRouter.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const authUser = req.authUser;
    if (!authUser) {
      throw new HttpError(401, 'Authentication required', 'AUTH_REQUIRED');
    }

    const user = await User.findById(authUser.id);
    if (!user) {
      throw new HttpError(401, 'Account no longer exists', 'USER_NOT_FOUND');
    }

    const profile =
      user.role === 'athlete' ? await AthleteProfile.findOne({ userId: user._id }) : null;

    res.status(200).json({
      user: serializeUser(user),
      athleteProfile: profile ? serializeAthlete(profile) : null,
    });
  })
);
