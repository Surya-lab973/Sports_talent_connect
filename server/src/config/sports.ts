export const SPORTS = [
  'Football',
  'Cricket',
  'Athletics',
  'Basketball',
  'Badminton',
] as const;

export type Sport = (typeof SPORTS)[number];

export const AGE_GROUPS = ['U16', 'U18', 'U21', 'U23', 'Senior'] as const;
export type AgeGroup = (typeof AGE_GROUPS)[number];

export type MetricDirection = 'higher' | 'lower';

export interface SportMetricConfig {
  key: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  direction: MetricDirection;
}

export interface SportConfig {
  key: Sport;
  label: string;
  positions: readonly string[];
  primaryMetricKey: string;
  metrics: readonly SportMetricConfig[];
}

export const SPORT_CONFIG: Record<Sport, SportConfig> = {
  Football: {
    key: 'Football',
    label: 'Football',
    positions: ['Goalkeeper', 'Defender', 'Midfielder', 'Winger', 'Forward'],
    primaryMetricKey: 'passAccuracy',
    metrics: [
      { key: 'goalsPer90', label: 'Goals / 90', unit: 'goals', min: 0, max: 3, direction: 'higher' },
      {
        key: 'assistsPer90',
        label: 'Assists / 90',
        unit: 'assists',
        min: 0,
        max: 3,
        direction: 'higher',
      },
      {
        key: 'passAccuracy',
        label: 'Pass Accuracy',
        unit: '%',
        min: 0,
        max: 100,
        direction: 'higher',
      },
      {
        key: 'sprintSpeed',
        label: 'Top Sprint Speed',
        unit: 'km/h',
        min: 20,
        max: 40,
        direction: 'higher',
      },
    ],
  },
  Cricket: {
    key: 'Cricket',
    label: 'Cricket',
    positions: ['Batter', 'Fast Bowler', 'Spin Bowler', 'All-Rounder', 'Wicketkeeper'],
    primaryMetricKey: 'battingAverage',
    metrics: [
      {
        key: 'battingAverage',
        label: 'Batting Average',
        unit: 'runs',
        min: 0,
        max: 120,
        direction: 'higher',
      },
      {
        key: 'strikeRate',
        label: 'Strike Rate',
        unit: 'sr',
        min: 0,
        max: 250,
        direction: 'higher',
      },
      {
        key: 'economyRate',
        label: 'Economy Rate',
        unit: 'rpo',
        min: 0,
        max: 15,
        direction: 'lower',
      },
      {
        key: 'bowlingSpeed',
        label: 'Bowling Speed',
        unit: 'km/h',
        min: 70,
        max: 160,
        direction: 'higher',
      },
    ],
  },
  Athletics: {
    key: 'Athletics',
    label: 'Athletics',
    positions: ['Sprinter', 'Middle Distance', 'Long Distance', 'Long Jumper', 'Hurdler'],
    primaryMetricKey: 'sprint100m',
    metrics: [
      {
        key: 'sprint100m',
        label: '100m Personal Best',
        unit: 's',
        min: 9.5,
        max: 20,
        direction: 'lower',
      },
      {
        key: 'run1500m',
        label: '1500m Personal Best',
        unit: 's',
        min: 200,
        max: 420,
        direction: 'lower',
      },
      {
        key: 'longJump',
        label: 'Long Jump Best',
        unit: 'm',
        min: 3,
        max: 9.5,
        direction: 'higher',
      },
      {
        key: 'reactionTime',
        label: 'Start Reaction Time',
        unit: 's',
        min: 0.1,
        max: 0.4,
        direction: 'lower',
      },
    ],
  },
  Basketball: {
    key: 'Basketball',
    label: 'Basketball',
    positions: ['Point Guard', 'Shooting Guard', 'Small Forward', 'Power Forward', 'Center'],
    primaryMetricKey: 'pointsPerGame',
    metrics: [
      {
        key: 'pointsPerGame',
        label: 'Points / Game',
        unit: 'ppg',
        min: 0,
        max: 50,
        direction: 'higher',
      },
      {
        key: 'assistsPerGame',
        label: 'Assists / Game',
        unit: 'apg',
        min: 0,
        max: 20,
        direction: 'higher',
      },
      {
        key: 'reboundsPerGame',
        label: 'Rebounds / Game',
        unit: 'rpg',
        min: 0,
        max: 25,
        direction: 'higher',
      },
      {
        key: 'threePointPct',
        label: '3-Point Accuracy',
        unit: '%',
        min: 0,
        max: 100,
        direction: 'higher',
      },
    ],
  },
  Badminton: {
    key: 'Badminton',
    label: 'Badminton',
    positions: ["Men's Singles", "Women's Singles", 'Doubles', 'Mixed Doubles'],
    primaryMetricKey: 'winRate',
    metrics: [
      { key: 'winRate', label: 'Match Win Rate', unit: '%', min: 0, max: 100, direction: 'higher' },
      {
        key: 'smashSpeed',
        label: 'Smash Speed',
        unit: 'km/h',
        min: 150,
        max: 450,
        direction: 'higher',
      },
      {
        key: 'unforcedErrorRate',
        label: 'Unforced Error Rate',
        unit: '%',
        min: 0,
        max: 100,
        direction: 'lower',
      },
      {
        key: 'rallyAvgSeconds',
        label: 'Avg Rally Duration',
        unit: 's',
        min: 2,
        max: 30,
        direction: 'higher',
      },
    ],
  },
};

export function getSportConfig(sport: Sport): SportConfig {
  return SPORT_CONFIG[sport];
}

export function isValidPositionForSport(sport: Sport, position: string): boolean {
  return SPORT_CONFIG[sport].positions.includes(position);
}

export function getMetricConfig(sport: Sport, metricKey: string): SportMetricConfig | undefined {
  return SPORT_CONFIG[sport].metrics.find((metric) => metric.key === metricKey);
}

export function getPrimaryMetricSummary(
  sport: Sport,
  metrics: Record<string, number>
): { label: string; value: number; unit: string; direction: MetricDirection } {
  const config = SPORT_CONFIG[sport];
  const primaryConfig =
    config.metrics.find((m) => m.key === config.primaryMetricKey) ?? config.metrics[0];

  if (!primaryConfig) {
    return { label: 'Metric', value: 0, unit: '', direction: 'higher' };
  }

  return {
    label: primaryConfig.label,
    value: metrics[primaryConfig.key] ?? 0,
    unit: primaryConfig.unit,
    direction: primaryConfig.direction,
  };
}

export function validateMetricsForSport(
  sport: Sport,
  metrics: Record<string, number>
): string[] {
  const config = SPORT_CONFIG[sport];
  const allowed = new Map(config.metrics.map((metric) => [metric.key, metric]));
  const errors: string[] = [];

  for (const [key, value] of Object.entries(metrics)) {
    const def = allowed.get(key);
    if (!def) {
      errors.push(`Unknown metric "${key}" for ${sport}`);
      continue;
    }
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      errors.push(`Metric "${def.label}" must be a finite number`);
      continue;
    }
    if (value < def.min || value > def.max) {
      errors.push(
        `Metric "${def.label}" must be between ${def.min} and ${def.max} ${def.unit}`
      );
    }
  }

  return errors;
}
