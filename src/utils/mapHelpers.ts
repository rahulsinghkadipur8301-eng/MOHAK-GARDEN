export interface LatLngPoint {
  lat: number;
  lng: number;
}

export type PlaceCategoryId =
  | 'all'
  | 'transit'
  | 'retail'
  | 'dining'
  | 'schools'
  | 'healthcare'
  | 'parks';

export type NearbyBadgeCategory = Exclude<PlaceCategoryId, 'all'> | 'highlight';

export interface NearbyPlaceItem {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  primaryType: string;
  typeLabel: string;
  category: NearbyBadgeCategory;
  rating: number | null;
  ratingCount: number | null;
  googleMapsURI: string | null;
  straightLineMeters: number;
}

export interface LiveRouteSummary {
  distanceMeters: number;
  durationMillis: number;
  travelMode: 'DRIVING' | 'WALKING';
}

export const MOHAK_DMS_LABEL = `19°26'34.3"N 72°48'56.8"E`;

export function dmsToDecimal(
  degrees: number,
  minutes: number,
  seconds: number,
  direction: 'N' | 'S' | 'E' | 'W'
): number {
  const decimal = degrees + minutes / 60 + seconds / 3600;
  return direction === 'S' || direction === 'W' ? -decimal : decimal;
}

// Exact coordinates from 19°26'34.3"N 72°48'56.8"E
export const MOHAK_SITE_COORDS: LatLngPoint = {
  lat: Number(dmsToDecimal(19, 26, 34.3, 'N').toFixed(6)),
  lng: Number(dmsToDecimal(72, 48, 56.8, 'E').toFixed(6)),
};

/**
 * Great-circle Haversine distance in meters between two WGS-84 coordinates.
 */
export function haversineMeters(a: LatLngPoint, b: LatLngPoint): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return Math.round(2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)));
}

/**
 * Builds an indicative ~16-acre (approx. 256m x 256m) parcel boundary polygon
 * centered on Mohak Garden City's exact coordinates.
 */
export function buildSiteParcelPolygon(
  center: LatLngPoint,
  halfWidthMeters = 128,
  halfHeightMeters = 128
): LatLngPoint[] {
  const latDegPerMeter = 1 / 111320;
  const lngDegPerMeter = 1 / (111320 * Math.cos((center.lat * Math.PI) / 180));

  const dLat = halfHeightMeters * latDegPerMeter;
  const dLng = halfWidthMeters * lngDegPerMeter;

  // Subtle architectural parcel chamfer centered around the exact site pin
  return [
    { lat: center.lat + dLat * 0.96, lng: center.lng - dLng * 0.94 },
    { lat: center.lat + dLat * 1.02, lng: center.lng + dLng * 0.92 },
    { lat: center.lat - dLat * 0.94, lng: center.lng + dLng * 1.02 },
    { lat: center.lat - dLat * 1.02, lng: center.lng - dLng * 0.9 },
  ];
}

export function formatDistanceMeters(meters: number): string {
  if (!Number.isFinite(meters) || meters < 0) return '—';
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(meters < 10000 ? 1 : 0)} km`;
}

export function formatDurationMillis(millis: number): string {
  if (!Number.isFinite(millis) || millis <= 0) return '1 min';
  const totalMins = Math.max(1, Math.round(millis / 60000));
  if (totalMins < 60) return `${totalMins} min${totalMins === 1 ? '' : 's'}`;
  const hrs = Math.floor(totalMins / 60);
  const mins = totalMins % 60;
  return mins > 0 ? `${hrs} hr ${mins} min` : `${hrs} hr`;
}

export function classifyPlaceCategory(primaryType?: string | null): NearbyBadgeCategory {
  const t = (primaryType ?? '').toLowerCase();
  if (
    t.includes('train') ||
    t.includes('rail') ||
    t.includes('transit') ||
    t.includes('bus') ||
    t.includes('subway')
  ) {
    return 'transit';
  }
  if (
    t.includes('supermarket') ||
    t.includes('grocery') ||
    t.includes('mall') ||
    t.includes('store') ||
    t.includes('shop') ||
    t.includes('market') ||
    t.includes('electronics')
  ) {
    return 'retail';
  }
  if (
    t.includes('restaurant') ||
    t.includes('cafe') ||
    t.includes('bakery') ||
    t.includes('food') ||
    t.includes('meal')
  ) {
    return 'dining';
  }
  if (
    t.includes('school') ||
    t.includes('university') ||
    t.includes('college') ||
    t.includes('preschool')
  ) {
    return 'schools';
  }
  if (
    t.includes('hospital') ||
    t.includes('doctor') ||
    t.includes('clinic') ||
    t.includes('pharmacy') ||
    t.includes('medical') ||
    t.includes('dentist')
  ) {
    return 'healthcare';
  }
  if (t.includes('park') || t.includes('gym') || t.includes('garden') || t.includes('movie')) {
    return 'parks';
  }
  return 'highlight';
}

/**
 * Tier 2 Google Maps Platform quota exhaustion detection.
 * Deliberately ignores normal empty search results or generic offline errors.
 */
export function isGmpQuotaError(err: unknown): boolean {
  if (!err) return false;
  let text = '';
  if (err instanceof Error) {
    text = `${err.name} ${err.message}`;
  } else if (typeof err === 'string') {
    text = err;
  } else {
    try {
      text = JSON.stringify(err);
    } catch {
      text = String(err);
    }
  }
  return /429|RESOURCE_EXHAUSTED|OVER_QUERY_LIMIT|OverQuotaMapError|QuotaExceededError/i.test(text);
}

export function buildGoogleMapsDirectionsUrl(
  origin: LatLngPoint,
  destination: LatLngPoint,
  travelMode: 'DRIVING' | 'WALKING' = 'DRIVING'
): string {
  const mode = travelMode === 'WALKING' ? 'walking' : 'driving';
  return `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${destination.lat},${destination.lng}&travelmode=${mode}`;
}
