import type { Coordinates } from '../types';

const EARTH_RADIUS_KM = 6371;

export function haversineDistanceKm(
  from: Coordinates,
  to: Coordinates
): number {
  const lat1 = (from.latitude * Math.PI) / 180;
  const lat2 = (to.latitude * Math.PI) / 180;
  const deltaLat = ((to.latitude - from.latitude) * Math.PI) / 180;
  const deltaLng = ((to.longitude - from.longitude) * Math.PI) / 180;

  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_KM * c;
}

export function formatDistanceKm(distanceKm: number): string {
  if (!Number.isFinite(distanceKm)) return '—';
  if (distanceKm < 1) return `${Math.round(distanceKm * 1000)} m`;
  return `${distanceKm.toFixed(1)} km`;
}

export function isWithinRadius(
  from: Coordinates,
  to: Coordinates,
  radiusKm: number
): boolean {
  return haversineDistanceKm(from, to) <= radiusKm;
}

export function withDistance<T extends { latitude?: number; longitude?: number }>(
  items: T[],
  origin: Coordinates | null
): Array<T & { distanceKm: number }> {
  if (!origin) {
    return items.map((item) => ({ ...item, distanceKm: Number.POSITIVE_INFINITY }));
  }

  return items.map((item) => {
    const latitude = Number(item.latitude);
    const longitude = Number(item.longitude);
    const distanceKm =
      Number.isFinite(latitude) && Number.isFinite(longitude)
        ? haversineDistanceKm(origin, { latitude, longitude })
        : Number.POSITIVE_INFINITY;
    return { ...item, distanceKm };
  });
}

export function filterByRadius<T extends { distanceKm?: number }>(
  items: T[],
  radiusKm: number
): T[] {
  return items.filter(
    (item) =>
      item.distanceKm === undefined ||
      !Number.isFinite(item.distanceKm) ||
      item.distanceKm <= radiusKm
  );
}

export function sortByDistance<T extends { distanceKm?: number }>(items: T[]): T[] {
  return [...items].sort(
    (a, b) => Number(a.distanceKm ?? Infinity) - Number(b.distanceKm ?? Infinity)
  );
}
