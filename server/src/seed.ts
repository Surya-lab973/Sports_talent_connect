import bcrypt from 'bcrypt';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { AthleteProfile, type Sport } from './models/AthleteProfile.js';
import { User } from './models/User.js';

interface SeedAthlete {
  name: string;
  email: string;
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
}

const FICTIONAL_ATHLETES: SeedAthlete[] = [
  {
    name: 'Maya Linwood',
    email: 'maya.linwood@example.com',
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
    primaryStatLabel: 'Assists / Game',
    primaryStatValue: 7.4,
    primaryStatUnit: 'apg',
    bio: 'Composed floor general with sharp pick-and-roll reads, quick first step, and reliable late-game decision making.',
    strengths: ['Court Vision', 'Ball Handling', 'Perimeter Defense'],
  },
  {
    name: 'Darius Bellamy',
    email: 'darius.bellamy@example.com',
    sport: 'Basketball',
    position: 'Forward',
    region: 'Southeast',
    graduationYear: 2026,
    heightCm: 198,
    weightKg: 91,
    overallRating: 88,
    speedScore: 84,
    agilityScore: 83,
    enduranceScore: 86,
    tacticalScore: 85,
    primaryStatLabel: 'Points / Game',
    primaryStatValue: 18.6,
    primaryStatUnit: 'ppg',
    bio: 'Versatile two-way wing capable of guarding multiple positions while stretching defenses from the corner.',
    strengths: ['Rim Finishing', 'Switch Defense', 'Rebounding'],
  },
  {
    name: 'Kenji Takahashi',
    email: 'kenji.takahashi@example.com',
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
    primaryStatLabel: '3PT Accuracy',
    primaryStatValue: 41.2,
    primaryStatUnit: '%',
    bio: 'High-volume off-ball shooter with tireless movement around screens and improving secondary playmaking.',
    strengths: ['Catch & Shoot', 'Off-Ball Cuts', 'Conditioning'],
  },
  {
    name: 'Sofia Morales',
    email: 'sofia.morales@example.com',
    sport: 'Soccer',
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
    primaryStatLabel: 'Pass Completion',
    primaryStatValue: 88.5,
    primaryStatUnit: '%',
    bio: 'Box-to-box central midfielder who dictates tempo through clean first touches and disciplined pressing.',
    strengths: ['Line-Breaking Passes', 'Stamina', 'Press Resistance'],
  },
  {
    name: 'Liam Gallagher-Shaw',
    email: 'liam.shaw@example.com',
    sport: 'Soccer',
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
    primaryStatLabel: 'Goals / Season',
    primaryStatValue: 19,
    primaryStatUnit: 'goals',
    bio: 'Explosive wide forward who attacks space behind high defensive lines and finishes calmly with both feet.',
    strengths: ['Acceleration', '1v1 Dribbling', 'Clinical Finishing'],
  },
  {
    name: 'Amara Okafor',
    email: 'amara.okafor@example.com',
    sport: 'Soccer',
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
    primaryStatLabel: 'Duels Won',
    primaryStatValue: 74.3,
    primaryStatUnit: '%',
    bio: 'Calm center-back with commanding aerial timing, clean tackles, and crisp progressive distribution.',
    strengths: ['Aerial Timing', 'Positioning', 'Long Passing'],
  },
  {
    name: 'Noah Alvarez',
    email: 'noah.alvarez@example.com',
    sport: 'Track & Field',
    position: 'Sprinter (100m/200m)',
    region: 'West',
    graduationYear: 2027,
    heightCm: 180,
    weightKg: 74,
    overallRating: 93,
    speedScore: 97,
    agilityScore: 89,
    enduranceScore: 78,
    tacticalScore: 83,
    primaryStatLabel: '100m Personal Best',
    primaryStatValue: 10.48,
    primaryStatUnit: 's',
    bio: 'Consistent short-distance sprinter known for explosive block starts and strong top-end mechanics.',
    strengths: ['Drive Phase', 'Top-End Speed', 'Start Reaction'],
  },
  {
    name: 'Priya Nair',
    email: 'priya.nair@example.com',
    sport: 'Track & Field',
    position: 'Distance (1500m)',
    region: 'Northeast',
    graduationYear: 2026,
    heightCm: 164,
    weightKg: 52,
    overallRating: 90,
    speedScore: 82,
    agilityScore: 80,
    enduranceScore: 97,
    tacticalScore: 91,
    primaryStatLabel: '1500m Personal Best',
    primaryStatValue: 263.4,
    primaryStatUnit: 's',
    bio: 'Tactical middle-distance runner who thrives in fast final laps with disciplined negative-split pacing.',
    strengths: ['Closing Kick', 'Pacing Control', 'Aerobic Base'],
  },
  {
    name: 'Caleb Brooks',
    email: 'caleb.brooks@example.com',
    sport: 'Track & Field',
    position: 'Long Jump',
    region: 'Southeast',
    graduationYear: 2028,
    heightCm: 185,
    weightKg: 75,
    overallRating: 85,
    speedScore: 91,
    agilityScore: 90,
    enduranceScore: 76,
    tacticalScore: 82,
    primaryStatLabel: 'Best Jump',
    primaryStatValue: 7.42,
    primaryStatUnit: 'm',
    bio: 'Athletic horizontal jumper with rapid runway speed and improving consistency on board accuracy.',
    strengths: ['Takeoff Power', 'Runway Speed', 'Body Control'],
  },
  {
    name: 'Hannah Lindstrom',
    email: 'hannah.lindstrom@example.com',
    sport: 'Swimming',
    position: 'Freestyle (100m)',
    region: 'Northwest',
    graduationYear: 2027,
    heightCm: 179,
    weightKg: 67,
    overallRating: 90,
    speedScore: 91,
    agilityScore: 84,
    enduranceScore: 92,
    tacticalScore: 88,
    primaryStatLabel: '100m Free PB',
    primaryStatValue: 55.12,
    primaryStatUnit: 's',
    bio: 'Smooth freestyle sprinter with efficient underwater dolphin kicks and disciplined turn execution.',
    strengths: ['Flip Turns', 'Underwater Phase', 'Stroke Length'],
  },
  {
    name: 'Mateo Herrera',
    email: 'mateo.herrera@example.com',
    sport: 'Swimming',
    position: 'Butterfly (200m)',
    region: 'Southwest',
    graduationYear: 2026,
    heightCm: 188,
    weightKg: 81,
    overallRating: 87,
    speedScore: 85,
    agilityScore: 82,
    enduranceScore: 94,
    tacticalScore: 86,
    primaryStatLabel: '200m Fly PB',
    primaryStatValue: 118.9,
    primaryStatUnit: 's',
    bio: 'Resilient butterfly specialist who maintains balanced tempo through the demanding third 50-meter split.',
    strengths: ['Core Strength', 'Race Rhythm', 'Third-Lap Split'],
  },
  {
    name: 'Chloe Mensah',
    email: 'chloe.mensah@example.com',
    sport: 'Swimming',
    position: 'Backstroke (100m)',
    region: 'Mid-Atlantic',
    graduationYear: 2028,
    heightCm: 174,
    weightKg: 64,
    overallRating: 83,
    speedScore: 86,
    agilityScore: 87,
    enduranceScore: 85,
    tacticalScore: 81,
    primaryStatLabel: '100m Back PB',
    primaryStatValue: 61.45,
    primaryStatUnit: 's',
    bio: 'Technical backstroker with clean hip rotation, sharp breakouts, and steady progression across seasons.',
    strengths: ['Breakout Speed', 'Hip Rotation', 'Consistency'],
  },
];

async function runSeed(): Promise<void> {
  const demoPassword = process.env.SEED_DEMO_PASSWORD;
  if (!demoPassword || demoPassword.length < 8) {
    throw new Error(
      'Set SEED_DEMO_PASSWORD (min 8 chars) in server/.env before running the seed script.'
    );
  }

  await connectDatabase();
  const passwordHash = await bcrypt.hash(demoPassword, 12);

  await User.findOneAndUpdate(
    { email: 'coach.demo@example.com' },
    {
      $setOnInsert: {
        name: 'Jordan Mercer (Demo Coach)',
        email: 'coach.demo@example.com',
        passwordHash,
        role: 'coach',
      },
    },
    { upsert: true, new: true }
  );

  for (const item of FICTIONAL_ATHLETES) {
    const user = await User.findOneAndUpdate(
      { email: item.email },
      {
        $setOnInsert: {
          name: item.name,
          email: item.email,
          passwordHash,
          role: 'athlete',
        },
      },
      { upsert: true, new: true }
    );

    await AthleteProfile.findOneAndUpdate(
      { userId: user._id },
      {
        $set: {
          displayName: item.name,
          sport: item.sport,
          position: item.position,
          region: item.region,
          graduationYear: item.graduationYear,
          heightCm: item.heightCm,
          weightKg: item.weightKg,
          overallRating: item.overallRating,
          speedScore: item.speedScore,
          agilityScore: item.agilityScore,
          enduranceScore: item.enduranceScore,
          tacticalScore: item.tacticalScore,
          primaryStatLabel: item.primaryStatLabel,
          primaryStatValue: item.primaryStatValue,
          primaryStatUnit: item.primaryStatUnit,
          bio: item.bio,
          strengths: item.strengths,
        },
      },
      { upsert: true, new: true, runValidators: true }
    );
  }

  console.log(`Seeded 1 demo coach and ${FICTIONAL_ATHLETES.length} fictional athletes.`);
}

void runSeed()
  .catch((err: unknown) => {
    console.error('Seed failed:', err instanceof Error ? err.message : 'Unknown error');
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
