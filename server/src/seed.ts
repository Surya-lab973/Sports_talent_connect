import bcrypt from 'bcrypt';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import {
  isValidPositionForSport,
  validateMetricsForSport,
  type AgeGroup,
  type Sport,
} from './config/sports.js';

function inferAgeGroup(graduationYear: number): AgeGroup {
  if (graduationYear >= 2028) return 'U16';
  if (graduationYear === 2027) return 'U18';
  return 'U21';
}
import { Athlete } from './models/Athlete.js';
import { User } from './models/User.js';

interface SeedAthlete {
  slug: string;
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
  metrics: Record<string, number>;
  bio: string;
  strengths: string[];
}

const FICTIONAL_ATHLETES: SeedAthlete[] = [
  // Football (5)
  {
    slug: 'sofia-morales',
    displayName: 'Sofia Morales',
    sport: 'Football',
    position: 'Midfielder',
    region: 'Southwest',
    graduationYear: 2027,
    heightCm: 168,
    weightKg: 60,
    overallRating: 92,
    speedScore: 87,
    agilityScore: 91,
    enduranceScore: 95,
    tacticalScore: 93,
    metrics: { goalsPer90: 0.35, assistsPer90: 0.62, passAccuracy: 89.4, sprintSpeed: 31.2 },
    bio: 'Box-to-box central midfielder who controls tempo with clean first touches and disciplined pressing.',
    strengths: ['Line-Breaking Passes', 'Stamina', 'Press Resistance'],
  },
  {
    slug: 'liam-shaw',
    displayName: 'Liam Shaw',
    sport: 'Football',
    position: 'Forward',
    region: 'Northeast',
    graduationYear: 2026,
    heightCm: 182,
    weightKg: 76,
    overallRating: 89,
    speedScore: 94,
    agilityScore: 90,
    enduranceScore: 84,
    tacticalScore: 82,
    metrics: { goalsPer90: 0.78, assistsPer90: 0.28, passAccuracy: 78.6, sprintSpeed: 34.4 },
    bio: 'Explosive forward who attacks space behind high defensive lines and finishes calmly with both feet.',
    strengths: ['Acceleration', '1v1 Dribbling', 'Clinical Finishing'],
  },
  {
    slug: 'amara-okafor',
    displayName: 'Amara Okafor',
    sport: 'Football',
    position: 'Defender',
    region: 'Midwest',
    graduationYear: 2028,
    heightCm: 176,
    weightKg: 68,
    overallRating: 86,
    speedScore: 85,
    agilityScore: 84,
    enduranceScore: 88,
    tacticalScore: 90,
    metrics: { goalsPer90: 0.08, assistsPer90: 0.14, passAccuracy: 87.1, sprintSpeed: 30.8 },
    bio: 'Composed center-back with commanding aerial timing, clean tackles, and crisp progressive distribution.',
    strengths: ['Aerial Timing', 'Positioning', 'Long Passing'],
  },
  {
    slug: 'mateo-silva',
    displayName: 'Mateo Silva',
    sport: 'Football',
    position: 'Winger',
    region: 'West',
    graduationYear: 2027,
    heightCm: 177,
    weightKg: 70,
    overallRating: 85,
    speedScore: 93,
    agilityScore: 92,
    enduranceScore: 83,
    tacticalScore: 80,
    metrics: { goalsPer90: 0.51, assistsPer90: 0.58, passAccuracy: 81.9, sprintSpeed: 33.9 },
    bio: 'Direct wide attacker capable of beating defenders down the touchline and cutting sharp crosses back.',
    strengths: ['Crossing', 'Close Control', 'Recovery Runs'],
  },
  {
    slug: 'nora-petrov',
    displayName: 'Nora Petrov',
    sport: 'Football',
    position: 'Goalkeeper',
    region: 'Northwest',
    graduationYear: 2026,
    heightCm: 180,
    weightKg: 72,
    overallRating: 88,
    speedScore: 76,
    agilityScore: 90,
    enduranceScore: 82,
    tacticalScore: 92,
    metrics: { goalsPer90: 0, assistsPer90: 0.04, passAccuracy: 83.2, sprintSpeed: 26.5 },
    bio: 'Vocal shot-stopper with quick lateral footwork, reliable claim timing, and calm short build-up play.',
    strengths: ['Shot Stopping', 'Distribution', 'Box Command'],
  },

  // Cricket (5)
  {
    slug: 'aarav-kulkarni',
    displayName: 'Aarav Kulkarni',
    sport: 'Cricket',
    position: 'Batter',
    region: 'South',
    graduationYear: 2026,
    heightCm: 179,
    weightKg: 73,
    overallRating: 91,
    speedScore: 83,
    agilityScore: 86,
    enduranceScore: 88,
    tacticalScore: 93,
    metrics: { battingAverage: 52.4, strikeRate: 138.2, economyRate: 7.4, bowlingSpeed: 108 },
    bio: 'Technically sound top-order batter who rotates strike cleanly against spin and accelerates late.',
    strengths: ['Cover Drive', 'Strike Rotation', 'Composure'],
  },
  {
    slug: 'tara-deshmukh',
    displayName: 'Tara Deshmukh',
    sport: 'Cricket',
    position: 'Fast Bowler',
    region: 'West',
    graduationYear: 2027,
    heightCm: 174,
    weightKg: 66,
    overallRating: 89,
    speedScore: 90,
    agilityScore: 85,
    enduranceScore: 91,
    tacticalScore: 87,
    metrics: { battingAverage: 14.8, strikeRate: 92.5, economyRate: 5.15, bowlingSpeed: 129.6 },
    bio: 'Consistent seam bowler generating late out-swing with the new ball and tight yorkers at the death.',
    strengths: ['New-Ball Swing', 'Yorkers', 'Line Discipline'],
  },
  {
    slug: 'ravi-menon',
    displayName: 'Ravi Menon',
    sport: 'Cricket',
    position: 'Spin Bowler',
    region: 'Southeast',
    graduationYear: 2028,
    heightCm: 176,
    weightKg: 69,
    overallRating: 86,
    speedScore: 78,
    agilityScore: 84,
    enduranceScore: 89,
    tacticalScore: 91,
    metrics: { battingAverage: 19.2, strikeRate: 104.0, economyRate: 4.82, bowlingSpeed: 88.4 },
    bio: 'Clever wrist-spinner who mixes flight and subtle pace changes to break middle-over partnerships.',
    strengths: ['Flight Control', 'Variations', 'Field Placement'],
  },
  {
    slug: 'isla-campbell',
    displayName: 'Isla Campbell',
    sport: 'Cricket',
    position: 'All-Rounder',
    region: 'North',
    graduationYear: 2026,
    heightCm: 172,
    weightKg: 65,
    overallRating: 90,
    speedScore: 86,
    agilityScore: 89,
    enduranceScore: 92,
    tacticalScore: 88,
    metrics: { battingAverage: 39.6, strikeRate: 144.8, economyRate: 5.75, bowlingSpeed: 121.2 },
    bio: 'Balanced seam all-rounder able to anchor chases in the middle order and bowl decisive middle spells.',
    strengths: ['Power Hitting', 'Seam Control', 'Athletic Fielding'],
  },
  {
    slug: 'dev-bhattacharya',
    displayName: 'Dev Bhattacharya',
    sport: 'Cricket',
    position: 'Wicketkeeper',
    region: 'East',
    graduationYear: 2027,
    heightCm: 173,
    weightKg: 68,
    overallRating: 84,
    speedScore: 84,
    agilityScore: 93,
    enduranceScore: 85,
    tacticalScore: 86,
    metrics: { battingAverage: 36.1, strikeRate: 129.4, economyRate: 8.5, bowlingSpeed: 96 },
    bio: 'Agile glove-man with clean footwork standing up to spin and fearless intent inside the powerplay.',
    strengths: ['Reflex Catches', 'Quick Stumpings', 'Powerplay Intent'],
  },

  // Athletics (5)
  {
    slug: 'noah-alvarez',
    displayName: 'Noah Alvarez',
    sport: 'Athletics',
    position: 'Sprinter',
    region: 'West',
    graduationYear: 2027,
    heightCm: 180,
    weightKg: 74,
    overallRating: 93,
    speedScore: 97,
    agilityScore: 89,
    enduranceScore: 78,
    tacticalScore: 83,
    metrics: { sprint100m: 10.48, run1500m: 298.5, longJump: 6.85, reactionTime: 0.132 },
    bio: 'Consistent short-distance sprinter known for explosive block starts and strong top-end mechanics.',
    strengths: ['Drive Phase', 'Top-End Speed', 'Start Reaction'],
  },
  {
    slug: 'priya-nair',
    displayName: 'Priya Nair',
    sport: 'Athletics',
    position: 'Middle Distance',
    region: 'Northeast',
    graduationYear: 2026,
    heightCm: 164,
    weightKg: 52,
    overallRating: 90,
    speedScore: 82,
    agilityScore: 80,
    enduranceScore: 97,
    tacticalScore: 91,
    metrics: { sprint100m: 13.12, run1500m: 256.4, longJump: 4.92, reactionTime: 0.178 },
    bio: 'Tactical middle-distance runner who thrives in fast final laps with disciplined negative-split pacing.',
    strengths: ['Closing Kick', 'Pacing Control', 'Aerobic Base'],
  },
  {
    slug: 'caleb-brooks',
    displayName: 'Caleb Brooks',
    sport: 'Athletics',
    position: 'Long Jumper',
    region: 'Southeast',
    graduationYear: 2028,
    heightCm: 185,
    weightKg: 75,
    overallRating: 85,
    speedScore: 91,
    agilityScore: 90,
    enduranceScore: 76,
    tacticalScore: 82,
    metrics: { sprint100m: 10.94, run1500m: 325.0, longJump: 7.42, reactionTime: 0.154 },
    bio: 'Athletic horizontal jumper with rapid runway speed and improving consistency on board accuracy.',
    strengths: ['Takeoff Power', 'Runway Speed', 'Body Control'],
  },
  {
    slug: 'nadia-benali',
    displayName: 'Nadia Benali',
    sport: 'Athletics',
    position: 'Hurdler',
    region: 'Midwest',
    graduationYear: 2027,
    heightCm: 173,
    weightKg: 61,
    overallRating: 87,
    speedScore: 90,
    agilityScore: 92,
    enduranceScore: 84,
    tacticalScore: 86,
    metrics: { sprint100m: 11.88, run1500m: 304.2, longJump: 5.95, reactionTime: 0.141 },
    bio: 'Clean three-step hurdler with tight lead-leg clearance and steady rhythm between barriers.',
    strengths: ['Hurdle Rhythm', 'Trail-Leg Speed', 'Focus'],
  },
  {
    slug: 'samuel-kibet',
    displayName: 'Samuel Kibet',
    sport: 'Athletics',
    position: 'Long Distance',
    region: 'Northwest',
    graduationYear: 2026,
    heightCm: 174,
    weightKg: 58,
    overallRating: 91,
    speedScore: 79,
    agilityScore: 78,
    enduranceScore: 98,
    tacticalScore: 90,
    metrics: { sprint100m: 12.85, run1500m: 238.9, longJump: 5.1, reactionTime: 0.189 },
    bio: 'High-mileage distance prospect with remarkably economical stride mechanics and even race splits.',
    strengths: ['Stride Economy', 'Mental Grit', 'Even Splits'],
  },

  // Basketball (5)
  {
    slug: 'maya-linwood',
    displayName: 'Maya Linwood',
    sport: 'Basketball',
    position: 'Point Guard',
    region: 'Midwest',
    graduationYear: 2027,
    heightCm: 175,
    weightKg: 66,
    overallRating: 91,
    speedScore: 89,
    agilityScore: 93,
    enduranceScore: 87,
    tacticalScore: 94,
    metrics: { pointsPerGame: 15.8, assistsPerGame: 7.4, reboundsPerGame: 4.3, threePointPct: 38.6 },
    bio: 'Composed floor general with sharp pick-and-roll reads, quick first step, and calm late-game poise.',
    strengths: ['Court Vision', 'Ball Handling', 'Perimeter Defense'],
  },
  {
    slug: 'darius-bellamy',
    displayName: 'Darius Bellamy',
    sport: 'Basketball',
    position: 'Power Forward',
    region: 'Southeast',
    graduationYear: 2026,
    heightCm: 198,
    weightKg: 91,
    overallRating: 88,
    speedScore: 84,
    agilityScore: 83,
    enduranceScore: 86,
    tacticalScore: 85,
    metrics: { pointsPerGame: 18.6, assistsPerGame: 2.9, reboundsPerGame: 9.7, threePointPct: 34.2 },
    bio: 'Versatile two-way forward capable of guarding multiple positions while stretching defenses outside.',
    strengths: ['Rim Finishing', 'Switch Defense', 'Rebounding'],
  },
  {
    slug: 'kenji-takahashi',
    displayName: 'Kenji Takahashi',
    sport: 'Basketball',
    position: 'Shooting Guard',
    region: 'West',
    graduationYear: 2028,
    heightCm: 186,
    weightKg: 77,
    overallRating: 84,
    speedScore: 86,
    agilityScore: 88,
    enduranceScore: 85,
    tacticalScore: 80,
    metrics: { pointsPerGame: 16.4, assistsPerGame: 3.1, reboundsPerGame: 3.8, threePointPct: 41.2 },
    bio: 'High-volume off-ball shooter with tireless movement around screens and improving playmaking.',
    strengths: ['Catch & Shoot', 'Off-Ball Cuts', 'Conditioning'],
  },
  {
    slug: 'zoe-henderson',
    displayName: 'Zoe Henderson',
    sport: 'Basketball',
    position: 'Small Forward',
    region: 'Northeast',
    graduationYear: 2027,
    heightCm: 183,
    weightKg: 72,
    overallRating: 87,
    speedScore: 88,
    agilityScore: 87,
    enduranceScore: 89,
    tacticalScore: 86,
    metrics: { pointsPerGame: 17.2, assistsPerGame: 4.0, reboundsPerGame: 6.4, threePointPct: 37.5 },
    bio: 'Long wing defender who sparks transition offense with deflections and finishes through contact.',
    strengths: ['Transition Pace', 'On-Ball Defense', 'Slasher'],
  },
  {
    slug: 'andre-mendez',
    displayName: 'Andre Mendez',
    sport: 'Basketball',
    position: 'Center',
    region: 'Southwest',
    graduationYear: 2026,
    heightCm: 208,
    weightKg: 103,
    overallRating: 86,
    speedScore: 74,
    agilityScore: 77,
    enduranceScore: 81,
    tacticalScore: 89,
    metrics: { pointsPerGame: 13.9, assistsPerGame: 2.2, reboundsPerGame: 11.4, threePointPct: 24.5 },
    bio: 'Disciplined rim protector who anchors help defense, sets solid screens, and secures defensive boards.',
    strengths: ['Rim Protection', 'Screen Setting', 'Box Outs'],
  },

  // Badminton (5)
  {
    slug: 'ananya-iyer',
    displayName: 'Ananya Iyer',
    sport: 'Badminton',
    position: "Women's Singles",
    region: 'South',
    graduationYear: 2027,
    heightCm: 169,
    weightKg: 58,
    overallRating: 92,
    speedScore: 91,
    agilityScore: 95,
    enduranceScore: 93,
    tacticalScore: 92,
    metrics: { winRate: 84.5, smashSpeed: 318, unforcedErrorRate: 11.2, rallyAvgSeconds: 14.6 },
    bio: 'Patient singles tactician with deceptive net dribbles and relentless corner-to-corner retrieval.',
    strengths: ['Net Control', 'Footwork', 'Rally Patience'],
  },
  {
    slug: 'ethan-wong',
    displayName: 'Ethan Wong',
    sport: 'Badminton',
    position: "Men's Singles",
    region: 'West',
    graduationYear: 2026,
    heightCm: 181,
    weightKg: 73,
    overallRating: 89,
    speedScore: 92,
    agilityScore: 90,
    enduranceScore: 88,
    tacticalScore: 87,
    metrics: { winRate: 79.2, smashSpeed: 364, unforcedErrorRate: 13.8, rallyAvgSeconds: 12.1 },
    bio: 'Aggressive jump-smash specialist who creates front-court openings with crisp half-smashes.',
    strengths: ['Jump Smash', 'Attack Transitions', 'Court Coverage'],
  },
  {
    slug: 'mei-tanaka',
    displayName: 'Mei Tanaka',
    sport: 'Badminton',
    position: 'Doubles',
    region: 'Northwest',
    graduationYear: 2028,
    heightCm: 165,
    weightKg: 56,
    overallRating: 86,
    speedScore: 89,
    agilityScore: 94,
    enduranceScore: 86,
    tacticalScore: 88,
    metrics: { winRate: 76.4, smashSpeed: 294, unforcedErrorRate: 12.5, rallyAvgSeconds: 10.8 },
    bio: 'Front-court specialist with rapid racket-up interception speed and smart flat-drive exchanges.',
    strengths: ['Interceptions', 'Flat Drives', 'Serve Placement'],
  },
  {
    slug: 'vikram-singh',
    displayName: 'Vikram Singh',
    sport: 'Badminton',
    position: 'Doubles',
    region: 'North',
    graduationYear: 2026,
    heightCm: 183,
    weightKg: 75,
    overallRating: 87,
    speedScore: 87,
    agilityScore: 88,
    enduranceScore: 89,
    tacticalScore: 86,
    metrics: { winRate: 77.8, smashSpeed: 378, unforcedErrorRate: 14.9, rallyAvgSeconds: 11.4 },
    bio: 'Powerful rear-court doubles hitter maintaining steep smash angles through sustained long sets.',
    strengths: ['Rear-Court Power', 'Rotation Timing', 'Defensive Lift'],
  },
  {
    slug: 'clara-hansen',
    displayName: 'Clara Hansen',
    sport: 'Badminton',
    position: 'Mixed Doubles',
    region: 'Midwest',
    graduationYear: 2027,
    heightCm: 171,
    weightKg: 62,
    overallRating: 85,
    speedScore: 88,
    agilityScore: 91,
    enduranceScore: 85,
    tacticalScore: 90,
    metrics: { winRate: 74.6, smashSpeed: 302, unforcedErrorRate: 11.9, rallyAvgSeconds: 11.9 },
    bio: 'Smart mixed-doubles organizer who reads opponents early and keeps pressure tight at the T-line.',
    strengths: ['Anticipation', 'Soft Touch', 'Communication'],
  },
];

const DEMO_ATHLETE_DATA: SeedAthlete = {
  slug: 'demo-athlete-jordan-rivera',
  displayName: 'Jordan Rivera',
  sport: 'Football',
  position: 'Midfielder',
  region: 'Midwest',
  graduationYear: 2027,
  heightCm: 178,
  weightKg: 71,
  overallRating: 85,
  speedScore: 86,
  agilityScore: 87,
  enduranceScore: 90,
  tacticalScore: 88,
  metrics: { goalsPer90: 0.28, assistsPer90: 0.45, passAccuracy: 85.2, sprintSpeed: 31.6 },
  bio: 'Demo fictional athlete profile linked to athlete.demo@example.com for testing self-profile edits.',
  strengths: ['Passing Range', 'Work Rate', 'Awareness'],
};

function buildSeedAchievements(item: SeedAthlete): string[] {
  return [
    `${item.graduationYear - 1} ${item.region} ${item.sport} All-Select Honor`,
    `${item.sport} ${item.position} Performance Standout`,
  ];
}

function buildSeedHighlights(item: SeedAthlete): string[] {
  const firstStrength = item.strengths[0] ?? item.position;
  return [
    `Strong ${firstStrength.toLowerCase()} showcase in regional finals`,
    `Consistent season progression rated ${item.overallRating}/100`,
  ];
}

function assertValidSeedAthlete(item: SeedAthlete): void {
  if (!isValidPositionForSport(item.sport, item.position)) {
    throw new Error(`Invalid seed position "${item.position}" for ${item.sport} (${item.slug})`);
  }
  const metricErrors = validateMetricsForSport(item.sport, item.metrics);
  if (metricErrors.length > 0) {
    throw new Error(`Invalid seed metrics for ${item.slug}: ${metricErrors.join('; ')}`);
  }
}

async function runSeed(): Promise<void> {
  const demoPassword = process.env.SEED_DEMO_PASSWORD;
  if (!demoPassword || demoPassword.length < 8) {
    throw new Error(
      'Set SEED_DEMO_PASSWORD (min 8 chars) in server/.env before running the seed script.'
    );
  }

  for (const item of [...FICTIONAL_ATHLETES, DEMO_ATHLETE_DATA]) {
    assertValidSeedAthlete(item);
  }

  await connectDatabase();
  const passwordHash = await bcrypt.hash(demoPassword, 12);

  await User.findOneAndUpdate(
    { email: 'coach.demo@example.com' },
    {
      $setOnInsert: {
        name: 'Coach Alex Mercer (Demo)',
        email: 'coach.demo@example.com',
        passwordHash,
        role: 'coach',
      },
    },
    { upsert: true, returnDocument: 'after' }
  );

  const demoAthleteUser = await User.findOneAndUpdate(
    { email: 'athlete.demo@example.com' },
    {
      $setOnInsert: {
        name: DEMO_ATHLETE_DATA.displayName,
        email: 'athlete.demo@example.com',
        passwordHash,
        role: 'athlete',
      },
    },
    { upsert: true, returnDocument: 'after' }
  );

  await Athlete.findOneAndUpdate(
    { slug: DEMO_ATHLETE_DATA.slug },
    {
      $set: {
        userId: demoAthleteUser._id,
        displayName: DEMO_ATHLETE_DATA.displayName,
        sport: DEMO_ATHLETE_DATA.sport,
        position: DEMO_ATHLETE_DATA.position,
        ageGroup: inferAgeGroup(DEMO_ATHLETE_DATA.graduationYear),
        location: DEMO_ATHLETE_DATA.region,
        graduationYear: DEMO_ATHLETE_DATA.graduationYear,
        heightCm: DEMO_ATHLETE_DATA.heightCm,
        weightKg: DEMO_ATHLETE_DATA.weightKg,
        overallRating: DEMO_ATHLETE_DATA.overallRating,
        speedScore: DEMO_ATHLETE_DATA.speedScore,
        agilityScore: DEMO_ATHLETE_DATA.agilityScore,
        enduranceScore: DEMO_ATHLETE_DATA.enduranceScore,
        tacticalScore: DEMO_ATHLETE_DATA.tacticalScore,
        metrics: DEMO_ATHLETE_DATA.metrics,
        bio: DEMO_ATHLETE_DATA.bio,
        strengths: DEMO_ATHLETE_DATA.strengths,
        achievements: buildSeedAchievements(DEMO_ATHLETE_DATA),
        highlights: buildSeedHighlights(DEMO_ATHLETE_DATA),
      },
    },
    { upsert: true, returnDocument: 'after', runValidators: true }
  );

  for (const item of FICTIONAL_ATHLETES) {
    await Athlete.findOneAndUpdate(
      { slug: item.slug },
      {
        $set: {
          displayName: item.displayName,
          sport: item.sport,
          position: item.position,
          ageGroup: inferAgeGroup(item.graduationYear),
          location: item.region,
          graduationYear: item.graduationYear,
          heightCm: item.heightCm,
          weightKg: item.weightKg,
          overallRating: item.overallRating,
          speedScore: item.speedScore,
          agilityScore: item.agilityScore,
          enduranceScore: item.enduranceScore,
          tacticalScore: item.tacticalScore,
          metrics: item.metrics,
          bio: item.bio,
          strengths: item.strengths,
          achievements: buildSeedAchievements(item),
          highlights: buildSeedHighlights(item),
        },
      },
      { upsert: true, returnDocument: 'after', runValidators: true }
    );
  }

  console.log(
    `Seed complete: ${FICTIONAL_ATHLETES.length} fictional athletes + 1 demo coach + 1 demo athlete.`
  );
}

void runSeed()
  .catch((err: unknown) => {
    console.error('Seed failed:', err instanceof Error ? err.message : 'Unknown error');
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
