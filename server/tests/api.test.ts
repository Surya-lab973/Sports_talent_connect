import assert from 'node:assert/strict';
import http from 'node:http';
import { after, before, describe, it } from 'node:test';
import mongoose from 'mongoose';

// Configure isolated test environment BEFORE importing app/env modules.
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/stc_unit_test_unused';
process.env.JWT_SECRET = 'test-only-secret-value-at-least-32-characters-long';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';

const { createApp } = await import('../src/app.js');
const { signAuthToken } = await import('../src/middleware/auth.js');
const { buildAthleteFilter, buildAthleteSort } = await import('../src/lib/athleteQuery.js');
const { athleteQuerySchema } = await import('../src/lib/schemas.js');
const { Athlete } = await import('../src/models/Athlete.js');
const { Shortlist } = await import('../src/models/Shortlist.js');
const { User } = await import('../src/models/User.js');

const COACH_ID = new mongoose.Types.ObjectId().toString();
const ATHLETE_USER_ID = new mongoose.Types.ObjectId().toString();
const OTHER_ATHLETE_USER_ID = new mongoose.Types.ObjectId().toString();
const ATHLETE_DOC_ID = new mongoose.Types.ObjectId().toString();
const OTHER_ATHLETE_DOC_ID = new mongoose.Types.ObjectId().toString();

const coachToken = signAuthToken({
  id: COACH_ID,
  name: 'Test Coach',
  email: 'coach.test@example.com',
  role: 'coach',
});

const athleteToken = signAuthToken({
  id: ATHLETE_USER_ID,
  name: 'Test Athlete',
  email: 'athlete.test@example.com',
  role: 'athlete',
});

function makeAthleteDoc(overrides: Record<string, unknown> = {}) {
  const now = new Date();
  return {
    _id: new mongoose.Types.ObjectId(ATHLETE_DOC_ID),
    userId: new mongoose.Types.ObjectId(ATHLETE_USER_ID),
    slug: 'test-athlete',
    displayName: 'Maya Linwood',
    sport: 'Basketball',
    position: 'Point Guard',
    ageGroup: 'U18',
    location: 'Midwest',
    graduationYear: 2027,
    heightCm: 175,
    weightKg: 66,
    overallRating: 91,
    speedScore: 89,
    agilityScore: 93,
    enduranceScore: 87,
    tacticalScore: 94,
    metrics: new Map<string, number>([
      ['pointsPerGame', 15.8],
      ['assistsPerGame', 7.4],
      ['reboundsPerGame', 4.3],
      ['threePointPct', 38.6],
    ]),
    bio: 'Composed floor general with sharp reads and quick first step.',
    strengths: ['Court Vision', 'Ball Handling'],
    achievements: ['2026 Midwest All-Select Guard'],
    highlights: ['Triple-double in regional semifinal'],
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

const VALID_ATHLETE_PAYLOAD = {
  displayName: 'Maya Linwood',
  sport: 'Basketball',
  position: 'Point Guard',
  ageGroup: 'U18',
  location: 'Midwest',
  graduationYear: 2027,
  heightCm: 175,
  weightKg: 66,
  overallRating: 91,
  speedScore: 89,
  agilityScore: 93,
  enduranceScore: 87,
  tacticalScore: 94,
  metrics: {
    pointsPerGame: 15.8,
    assistsPerGame: 7.4,
    reboundsPerGame: 4.3,
    threePointPct: 38.6,
  },
  bio: 'Composed floor general with sharp reads and quick first step.',
  strengths: ['Court Vision', 'Ball Handling'],
  achievements: ['2026 Midwest All-Select Guard'],
  highlights: ['Triple-double in regional semifinal'],
};

let server: http.Server;
let baseUrl = '';

async function apiFetch(
  path: string,
  options: { method?: string; token?: string; body?: unknown } = {}
): Promise<{ status: number; json: Record<string, unknown> }> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${baseUrl}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const json = (await res.json()) as Record<string, unknown>;
  return { status: res.status, json };
}

before(async () => {
  const app = createApp();
  server = http.createServer(app);
  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve());
  });
  const addr = server.address();
  if (!addr || typeof addr === 'string') {
    throw new Error('Failed to start test server');
  }
  baseUrl = `http://127.0.0.1:${addr.port}`;
});

after(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((err) => (err ? reject(err) : resolve()));
  });
});

describe('Health & Auth Validation', () => {
  it('returns health status without leaking secrets', async () => {
    const res = await apiFetch('/api/health');
    assert.equal(res.status, 503); // Not connected to Mongo in unit test
    assert.equal(res.json.status, 'degraded');
    assert.equal(res.json.database, 'disconnected');
  });

  it('returns JSON 404 for unknown /api routes', async () => {
    const res = await apiFetch('/api/does-not-exist');
    assert.equal(res.status, 404);
    assert.equal(res.json.code, 'NOT_FOUND');
  });

  it('returns all 5 sport configs from /api/sports', async () => {
    const res = await apiFetch('/api/sports');
    assert.equal(res.status, 200);
    assert.deepEqual(res.json.sports, [
      'Football',
      'Cricket',
      'Athletics',
      'Basketball',
      'Badminton',
    ]);
    assert.ok(Array.isArray(res.json.ageGroups));
    const configs = res.json.configs as Record<string, unknown>;
    assert.ok(configs.Athletics);
    assert.ok(configs.Cricket);
  });

  it('rejects malformed JSON bodies with 400', async () => {
    const raw = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{invalid-json',
    });
    assert.equal(raw.status, 400);
    const body = (await raw.json()) as Record<string, unknown>;
    assert.equal(body.code, 'INVALID_JSON');
  });

  it('rejects invalid register input with 400', async () => {
    const res = await apiFetch('/api/auth/register', {
      method: 'POST',
      body: { name: 'A', email: 'not-an-email', password: 'short', role: 'admin' },
    });
    assert.equal(res.status, 400);
    assert.equal(res.json.code, 'VALIDATION_ERROR');
  });

  it('returns 401 for /api/auth/me without or with invalid token', async () => {
    const missing = await apiFetch('/api/auth/me');
    assert.equal(missing.status, 401);

    const invalid = await apiFetch('/api/auth/me', { token: 'bad.jwt.token' });
    assert.equal(invalid.status, 401);
  });

  it('registers, prevents duplicate email, and returns current user without passwordHash', async () => {
    const originalFindOne = User.findOne;
    const originalCreate = User.create;
    const originalFindById = User.findById;
    const originalAthleteFindOne = Athlete.findOne;

    try {
      (User as unknown as { findOne: unknown }).findOne = () => ({
        select: () => ({ lean: async () => null }),
      });
      (User as unknown as { create: unknown }).create = async (data: {
        name: string;
        email: string;
        role: 'coach' | 'athlete';
      }) => ({
        _id: new mongoose.Types.ObjectId(COACH_ID),
        name: data.name,
        email: data.email,
        role: data.role,
      });

      const created = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: {
          name: 'Coach Rivera',
          email: 'newcoach@example.com',
          password: 'ValidPassword123',
          role: 'coach',
        },
      });
      assert.equal(created.status, 201);
      assert.equal(typeof created.json.token, 'string');
      assert.equal((created.json.user as Record<string, unknown>).passwordHash, undefined);

      // Duplicate email returns 409
      (User as unknown as { findOne: unknown }).findOne = () => ({
        select: () => ({ lean: async () => ({ _id: COACH_ID }) }),
      });
      const dup = await apiFetch('/api/auth/register', {
        method: 'POST',
        body: {
          name: 'Coach Rivera',
          email: 'newcoach@example.com',
          password: 'ValidPassword123',
          role: 'coach',
        },
      });
      assert.equal(dup.status, 409);

      // /api/auth/me returns sanitized user
      (User as unknown as { findById: unknown }).findById = async () => ({
        _id: new mongoose.Types.ObjectId(COACH_ID),
        name: 'Coach Rivera',
        email: 'newcoach@example.com',
        role: 'coach',
      });
      (Athlete as unknown as { findOne: unknown }).findOne = async () => null;
      const me = await apiFetch('/api/auth/me', { token: coachToken });
      assert.equal(me.status, 200);
      assert.equal((me.json.user as Record<string, unknown>).role, 'coach');
      assert.equal((me.json.user as Record<string, unknown>).passwordHash, undefined);
    } finally {
      User.findOne = originalFindOne;
      User.create = originalCreate;
      User.findById = originalFindById;
      Athlete.findOne = originalAthleteFindOne;
    }
  });
});

describe('Athlete API Validation & Permissions', () => {
  it('blocks unauthenticated access to /api/athletes with 401', async () => {
    const res = await apiFetch('/api/athletes');
    assert.equal(res.status, 401);
  });

  it('blocks athletes from listing all athletes with 403', async () => {
    const res = await apiFetch('/api/athletes', { token: athleteToken });
    assert.equal(res.status, 403);
  });

  it('blocks coaches from creating or updating athlete profiles with 403', async () => {
    const createRes = await apiFetch('/api/athletes', {
      method: 'POST',
      token: coachToken,
      body: VALID_ATHLETE_PAYLOAD,
    });
    assert.equal(createRes.status, 403);

    const updateRes = await apiFetch(`/api/athletes/${ATHLETE_DOC_ID}`, {
      method: 'PUT',
      token: coachToken,
      body: VALID_ATHLETE_PAYLOAD,
    });
    assert.equal(updateRes.status, 403);
  });

  it('rejects invalid position, ageGroup, or out-of-range metric with 400', async () => {
    const badPos = await apiFetch('/api/athletes', {
      method: 'POST',
      token: athleteToken,
      body: { ...VALID_ATHLETE_PAYLOAD, position: 'Goalkeeper' },
    });
    assert.equal(badPos.status, 400);

    const badMetric = await apiFetch('/api/athletes', {
      method: 'POST',
      token: athleteToken,
      body: {
        ...VALID_ATHLETE_PAYLOAD,
        metrics: { ...VALID_ATHLETE_PAYLOAD.metrics, threePointPct: 120 },
      },
    });
    assert.equal(badMetric.status, 400);

    const badAge = await apiFetch('/api/athletes', {
      method: 'POST',
      token: athleteToken,
      body: { ...VALID_ATHLETE_PAYLOAD, ageGroup: 'U99' },
    });
    assert.equal(badAge.status, 400);

    const tooManyAchievements = await apiFetch('/api/athletes', {
      method: 'POST',
      token: athleteToken,
      body: {
        ...VALID_ATHLETE_PAYLOAD,
        achievements: ['A1', 'A2', 'A3', 'A4', 'A5', 'A6', 'A7'],
      },
    });
    assert.equal(tooManyAchievements.status, 400);

    const shortHighlight = await apiFetch('/api/athletes', {
      method: 'POST',
      token: athleteToken,
      body: {
        ...VALID_ATHLETE_PAYLOAD,
        highlights: ['x'],
      },
    });
    assert.equal(shortHighlight.status, 400);
  });

  it('rejects invalid ObjectId parameter with 400', async () => {
    const res = await apiFetch('/api/athletes/not-an-object-id', { token: coachToken });
    assert.equal(res.status, 400);
  });

  it('prevents athletes from reading or updating another athlete profile (403)', async () => {
    const originalFindById = Athlete.findById;
    try {
      (Athlete as unknown as { findById: unknown }).findById = async () =>
        makeAthleteDoc({
          _id: new mongoose.Types.ObjectId(OTHER_ATHLETE_DOC_ID),
          userId: new mongoose.Types.ObjectId(OTHER_ATHLETE_USER_ID),
        });

      const readRes = await apiFetch(`/api/athletes/${OTHER_ATHLETE_DOC_ID}`, {
        token: athleteToken,
      });
      assert.equal(readRes.status, 403);

      const updateRes = await apiFetch(`/api/athletes/${OTHER_ATHLETE_DOC_ID}`, {
        method: 'PUT',
        token: athleteToken,
        body: VALID_ATHLETE_PAYLOAD,
      });
      assert.equal(updateRes.status, 403);
    } finally {
      Athlete.findById = originalFindById;
    }
  });

  it('allows an athlete to create once (201), rejects duplicate (409), and update own profile (200)', async () => {
    const originalFindOne = Athlete.findOne;
    const originalCreate = Athlete.create;
    const originalFindById = Athlete.findById;
    const originalFindByIdAndUpdate = Athlete.findByIdAndUpdate;

    try {
      (Athlete as unknown as { findOne: unknown }).findOne = () => ({
        select: () => ({ lean: async () => null }),
      });
      (Athlete as unknown as { create: unknown }).create = async () => makeAthleteDoc();

      const createRes = await apiFetch('/api/athletes', {
        method: 'POST',
        token: athleteToken,
        body: VALID_ATHLETE_PAYLOAD,
      });
      assert.equal(createRes.status, 201);
      assert.equal((createRes.json.athlete as Record<string, unknown>).ageGroup, 'U18');

      (Athlete as unknown as { findOne: unknown }).findOne = () => ({
        select: () => ({ lean: async () => ({ _id: ATHLETE_DOC_ID }) }),
      });
      const dupRes = await apiFetch('/api/athletes', {
        method: 'POST',
        token: athleteToken,
        body: VALID_ATHLETE_PAYLOAD,
      });
      assert.equal(dupRes.status, 409);

      (Athlete as unknown as { findById: unknown }).findById = async () => makeAthleteDoc();
      (Athlete as unknown as { findByIdAndUpdate: unknown }).findByIdAndUpdate = async () =>
        makeAthleteDoc({ location: 'West' });

      const updateRes = await apiFetch(`/api/athletes/${ATHLETE_DOC_ID}`, {
        method: 'PUT',
        token: athleteToken,
        body: { ...VALID_ATHLETE_PAYLOAD, location: 'West' },
      });
      assert.equal(updateRes.status, 200);
      assert.equal((updateRes.json.athlete as Record<string, unknown>).location, 'West');
    } finally {
      Athlete.findOne = originalFindOne;
      Athlete.create = originalCreate;
      Athlete.findById = originalFindById;
      Athlete.findByIdAndUpdate = originalFindByIdAndUpdate;
    }
  });
});

describe('Athlete Filtering, Metric Benchmarks, Sorting & Pagination', () => {
  it('uses $gte for higher-is-better metrics and $lte for lower-is-better metrics', () => {
    const higherQuery = athleteQuerySchema.parse({
      sport: 'Basketball',
      ageGroup: 'U18',
      location: 'Midwest',
      metricKey: 'pointsPerGame',
      metricValue: 15,
      sort: 'metric_desc',
      page: 2,
      limit: 10,
    });
    const higherFilter = buildAthleteFilter(higherQuery);
    assert.equal(higherFilter.sport, 'Basketball');
    assert.equal(higherFilter.ageGroup, 'U18');
    assert.deepEqual(higherFilter['metrics.pointsPerGame'], { $gte: 15 });
    assert.deepEqual(buildAthleteSort(higherQuery), {
      'metrics.pointsPerGame': -1,
      displayName: 1,
    });

    const lowerQuery = athleteQuerySchema.parse({
      sport: 'Athletics',
      metricKey: 'sprint100m',
      metricValue: 11.0,
      sort: 'metric_asc',
    });
    const lowerFilter = buildAthleteFilter(lowerQuery);
    assert.deepEqual(lowerFilter['metrics.sprint100m'], { $lte: 11.0 });
    assert.deepEqual(buildAthleteSort(lowerQuery), {
      'metrics.sprint100m': 1,
      displayName: 1,
    });
  });

  it('escapes regex metacharacters in name search queries', () => {
    const query = athleteQuerySchema.parse({ q: 'Maya (PG)+.*' });
    const filter = buildAthleteFilter(query);
    const orClauses = filter.$or as { displayName: RegExp }[];
    assert.ok(orClauses[0]);
    assert.equal(orClauses[0].displayName.source, 'Maya \\(PG\\)\\+\\.\\*');
  });

  it('rejects metricKey without sport, out-of-range benchmark, or invalid metric sort via HTTP', async () => {
    const missingSport = await apiFetch('/api/athletes?metricKey=sprint100m&metricValue=11', {
      token: coachToken,
    });
    assert.equal(missingSport.status, 400);

    const outOfRange = await apiFetch(
      '/api/athletes?sport=Athletics&metricKey=sprint100m&metricValue=3.2',
      { token: coachToken }
    );
    assert.equal(outOfRange.status, 400);

    const badSort = await apiFetch('/api/athletes?sort=metric_desc', { token: coachToken });
    assert.equal(badSort.status, 400);
  });

  it('returns filtered list with pagination metadata for coaches', async () => {
    const originalFind = Athlete.find;
    const originalCountDocuments = Athlete.countDocuments;
    const originalDistinct = Athlete.distinct;

    let capturedSkip = -1;
    let capturedLimit = -1;

    try {
      (Athlete as unknown as { find: unknown }).find = () => ({
        sort: () => ({
          skip: (s: number) => {
            capturedSkip = s;
            return {
              limit: async (l: number) => {
                capturedLimit = l;
                return [makeAthleteDoc()];
              },
            };
          },
        }),
      });
      (Athlete as unknown as { countDocuments: unknown }).countDocuments = async () => 14;
      (Athlete as unknown as { distinct: unknown }).distinct = async () => [];

      const res = await apiFetch(
        '/api/athletes?sport=Basketball&ageGroup=U18&location=Midwest&metricKey=pointsPerGame&metricValue=15&page=2&limit=5',
        { token: coachToken }
      );
      assert.equal(res.status, 200);
      assert.equal(capturedSkip, 5);
      assert.equal(capturedLimit, 5);
      const pagination = res.json.pagination as Record<string, number>;
      assert.equal(pagination.total, 14);
      assert.equal(pagination.totalPages, 3);
    } finally {
      Athlete.find = originalFind;
      Athlete.countDocuments = originalCountDocuments;
      Athlete.distinct = originalDistinct;
    }
  });
});

describe('Shortlist API (Coach Only, No Duplicates, Notes)', () => {
  it('blocks athletes from accessing any shortlist endpoint with 403', async () => {
    assert.equal((await apiFetch('/api/shortlist', { token: athleteToken })).status, 403);
    assert.equal(
      (
        await apiFetch('/api/shortlist', {
          method: 'POST',
          token: athleteToken,
          body: { athleteId: ATHLETE_DOC_ID },
        })
      ).status,
      403
    );
    assert.equal(
      (
        await apiFetch(`/api/shortlist/${ATHLETE_DOC_ID}`, {
          method: 'PATCH',
          token: athleteToken,
          body: { note: 'Strong prospect' },
        })
      ).status,
      403
    );
    assert.equal(
      (
        await apiFetch(`/api/shortlist/${ATHLETE_DOC_ID}`, {
          method: 'DELETE',
          token: athleteToken,
        })
      ).status,
      403
    );
  });

  it('validates add and note payloads', async () => {
    const badId = await apiFetch('/api/shortlist', {
      method: 'POST',
      token: coachToken,
      body: { athleteId: 'bad-id' },
    });
    assert.equal(badId.status, 400);

    const longNote = await apiFetch(`/api/shortlist/${ATHLETE_DOC_ID}`, {
      method: 'PATCH',
      token: coachToken,
      body: { note: 'x'.repeat(501) },
    });
    assert.equal(longNote.status, 400);
  });

  it('allows PATCH in CORS preflight for shortlist note updates', async () => {
    const res = await fetch(`${baseUrl}/api/shortlist/${ATHLETE_DOC_ID}`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'http://localhost:5173',
        'Access-Control-Request-Method': 'PATCH',
        'Access-Control-Request-Headers': 'authorization,content-type',
      },
    });
    assert.equal(res.status, 204);
    assert.equal(res.headers.get('access-control-allow-origin'), 'http://localhost:5173');
    const allowedMethods = res.headers.get('access-control-allow-methods') ?? '';
    assert.match(allowedMethods, /\bPATCH\b/);
  });

  it('adds, prevents duplicates (409), updates note, lists, and removes', async () => {
    const originalAthleteFindById = Athlete.findById;
    const originalExists = Shortlist.exists;
    const originalCreate = Shortlist.create;
    const originalFindOneAndUpdate = Shortlist.findOneAndUpdate;
    const originalFind = Shortlist.find;
    const originalFindOneAndDelete = Shortlist.findOneAndDelete;

    const athleteDoc = makeAthleteDoc();
    const now = new Date();
    const entryDoc = {
      _id: new mongoose.Types.ObjectId(),
      coachId: new mongoose.Types.ObjectId(COACH_ID),
      athleteId: athleteDoc._id,
      note: 'Watch tournament film',
      createdAt: now,
      updatedAt: now,
    };

    try {
      (Athlete as unknown as { findById: unknown }).findById = async () => athleteDoc;
      (Shortlist as unknown as { exists: unknown }).exists = async () => null;
      (Shortlist as unknown as { create: unknown }).create = async () => entryDoc;

      const added = await apiFetch('/api/shortlist', {
        method: 'POST',
        token: coachToken,
        body: { athleteId: ATHLETE_DOC_ID, note: 'Watch tournament film' },
      });
      assert.equal(added.status, 201);
      assert.equal((added.json.item as Record<string, unknown>).note, 'Watch tournament film');

      // Duplicate add rejected with 409
      (Shortlist as unknown as { exists: unknown }).exists = async () => ({ _id: entryDoc._id });
      const dup = await apiFetch('/api/shortlist', {
        method: 'POST',
        token: coachToken,
        body: { athleteId: ATHLETE_DOC_ID },
      });
      assert.equal(dup.status, 409);
      assert.equal(dup.json.code, 'DUPLICATE_SHORTLIST');

      // Update note succeeds
      (Shortlist as unknown as { findOneAndUpdate: unknown }).findOneAndUpdate = () => ({
        populate: async () => ({ ...entryDoc, athleteId: athleteDoc, note: 'Priority target' }),
      });
      const patched = await apiFetch(`/api/shortlist/${ATHLETE_DOC_ID}`, {
        method: 'PATCH',
        token: coachToken,
        body: { note: 'Priority target' },
      });
      assert.equal(patched.status, 200);
      assert.equal((patched.json.item as Record<string, unknown>).note, 'Priority target');

      // List returns entries
      (Shortlist as unknown as { find: unknown }).find = () => ({
        sort: () => ({
          populate: async () => [{ ...entryDoc, athleteId: athleteDoc }],
        }),
      });
      const listRes = await apiFetch('/api/shortlist', { token: coachToken });
      assert.equal(listRes.status, 200);
      assert.equal((listRes.json.items as unknown[]).length, 1);

      // Remove succeeds, missing returns 404
      (Shortlist as unknown as { findOneAndDelete: unknown }).findOneAndDelete = async () =>
        entryDoc;
      const delRes = await apiFetch(`/api/shortlist/${ATHLETE_DOC_ID}`, {
        method: 'DELETE',
        token: coachToken,
      });
      assert.equal(delRes.status, 200);
      assert.equal(delRes.json.removed, true);

      (Shortlist as unknown as { findOneAndDelete: unknown }).findOneAndDelete = async () => null;
      const missingDel = await apiFetch(`/api/shortlist/${ATHLETE_DOC_ID}`, {
        method: 'DELETE',
        token: coachToken,
      });
      assert.equal(missingDel.status, 404);
    } finally {
      Athlete.findById = originalAthleteFindById;
      Shortlist.exists = originalExists;
      Shortlist.create = originalCreate;
      Shortlist.findOneAndUpdate = originalFindOneAndUpdate;
      Shortlist.find = originalFind;
      Shortlist.findOneAndDelete = originalFindOneAndDelete;
    }
  });
});
