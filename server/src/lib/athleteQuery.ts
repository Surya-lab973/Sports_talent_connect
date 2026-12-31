import type { SortOrder } from 'mongoose';
import { getMetricConfig } from '../config/sports.js';
import { escapeRegex } from './http.js';
import type { AthleteQuery } from './schemas.js';

export function buildAthleteFilter(query: AthleteQuery): Record<string, unknown> {
  const filter: Record<string, unknown> = {};

  if (query.sport) {
    filter.sport = query.sport;
  }

  if (query.position) {
    filter.position = new RegExp(`^${escapeRegex(query.position)}$`, 'i');
  }

  if (query.ageGroup) {
    filter.ageGroup = query.ageGroup;
  }

  if (query.location) {
    filter.location = new RegExp(escapeRegex(query.location), 'i');
  }

  if (query.graduationYear) {
    filter.graduationYear = query.graduationYear;
  }

  if (query.q) {
    const pattern = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [
      { displayName: pattern },
      { position: pattern },
      { location: pattern },
      { sport: pattern },
      { strengths: pattern },
    ];
  }

  if (query.sport && query.metricKey && query.metricValue !== undefined) {
    const metric = getMetricConfig(query.sport, query.metricKey);
    if (metric) {
      const op = metric.direction === 'lower' ? '$lte' : '$gte';
      filter[`metrics.${metric.key}`] = { [op]: query.metricValue };
    }
  }

  return filter;
}

export function buildAthleteSort(query: AthleteQuery): Record<string, SortOrder> {
  if (query.metricKey && (query.sort === 'metric_asc' || query.sort === 'metric_desc')) {
    return {
      [`metrics.${query.metricKey}`]: query.sort === 'metric_asc' ? 1 : -1,
      displayName: 1,
    };
  }

  const sortMap: Record<AthleteQuery['sort'], Record<string, SortOrder>> = {
    rating_desc: { overallRating: -1, displayName: 1 },
    rating_asc: { overallRating: 1, displayName: 1 },
    name_asc: { displayName: 1 },
    name_desc: { displayName: -1 },
    grad_asc: { graduationYear: 1, overallRating: -1 },
    grad_desc: { graduationYear: -1, overallRating: -1 },
    metric_asc: { overallRating: 1, displayName: 1 },
    metric_desc: { overallRating: -1, displayName: 1 },
  };

  return sortMap[query.sort];
}
