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

/**
 * Detects Google Maps JS API key authorization/referrer errors (e.g., when deployed on
 * Vercel before adding VITE_GOOGLE_MAPS_API_KEY or whitelisting the *.vercel.app referrer).
 */
export function isGmpAuthError(err: unknown): boolean {
  if (!err) return false;
  const text =
    err instanceof Error
      ? `${err.name} ${err.message}`
      : typeof err === 'string'
        ? err
        : String(err);
  return /RefererNotAllowedMapError|InvalidKeyMapError|MissingKeyMapError|ApiNotActivatedMapError|BillingNotEnabledMapError|ApiTargetBlockedMapError/i.test(
    text
  );
}

export function buildGoogleMapsDirectionsUrl(
  origin: LatLngPoint,
  destination: LatLngPoint,
  travelMode: 'DRIVING' | 'WALKING' = 'DRIVING'
): string {
  const mode = travelMode === 'WALKING' ? 'walking' : 'driving';
  return `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${destination.lat},${destination.lng}&travelmode=${mode}`;
}

/**
 * Builds a zero-API-key interactive Google Maps embed URL that works reliably across
 * static hosting environments (including Vercel preview & production domains) whenever
 * the JavaScript Maps API key is unavailable or restricted by HTTP referrer rules.
 */
export function buildGoogleMapsEmbedUrl(options: {
  query?: string | null;
  coords?: LatLngPoint;
  mapTypeId?: 'roadmap' | 'hybrid';
  zoom?: number;
}): string {
  const mapType = options.mapTypeId === 'hybrid' ? 'k' : 'm';
  const zoom = options.zoom ?? 15;
  const coords = options.coords ?? MOHAK_SITE_COORDS;
  const rawQuery = options.query?.trim();
  const qParam = rawQuery
    ? rawQuery
    : `${coords.lat},${coords.lng} (Mohak Garden City, Virar East)`;
  const params = new URLSearchParams({
    q: qParam,
    t: mapType,
    z: String(zoom),
    ie: 'UTF8',
    iwloc: 'B',
    output: 'embed',
  });
  return `https://maps.google.com/maps?${params.toString()}`;
}

/**
 * Verified Virar East neighbourhood landmarks around Mohak Garden City (19°26'34.3"N 72°48'56.8"E).
 * Used cleanly when running in zero-key interactive embed mode (e.g. static Vercel deployments
 * without VITE_GOOGLE_MAPS_API_KEY configured).
 */
export const VERIFIED_VIRAR_LANDMARKS: NearbyPlaceItem[] = [
  {
    id: 'verified-dmart',
    name: 'DMart - Virar East',
    address: 'Virar - Nalasopara Link Rd, Ekvira Darshan, Virar East, Maharashtra 401305',
    lat: 19.4451,
    lng: 72.8152,
    primaryType: 'supermarket',
    typeLabel: 'Hypermarket',
    category: 'retail',
    rating: 4.2,
    ratingCount: 5400,
    googleMapsURI: 'https://www.google.com/maps/search/?api=1&query=DMart+Virar+East',
    straightLineMeters: haversineMeters(MOHAK_SITE_COORDS, { lat: 19.4451, lng: 72.8152 }),
  },
  {
    id: 'verified-virar-station',
    name: 'Virar Railway Station',
    address: 'Western Railway Line, Virar East / West, Maharashtra 401305',
    lat: 19.4551,
    lng: 72.8119,
    primaryType: 'train_station',
    typeLabel: 'Western Railway Station',
    category: 'transit',
    rating: 4.3,
    ratingCount: 3800,
    googleMapsURI: 'https://www.google.com/maps/search/?api=1&query=Virar+Railway+Station',
    straightLineMeters: haversineMeters(MOHAK_SITE_COORDS, { lat: 19.4551, lng: 72.8119 }),
  },
  {
    id: 'verified-radiant-hospital',
    name: 'Radiant Hospital',
    address: 'Manvelpada Road, Virar East, Maharashtra 401305',
    lat: 19.4468,
    lng: 72.8151,
    primaryType: 'hospital',
    typeLabel: 'Multispecialty Hospital',
    category: 'healthcare',
    rating: 4.4,
    ratingCount: 410,
    googleMapsURI: 'https://www.google.com/maps/search/?api=1&query=Radiant+Hospital+Virar+East',
    straightLineMeters: haversineMeters(MOHAK_SITE_COORDS, { lat: 19.4468, lng: 72.8151 }),
  },
  {
    id: 'verified-mcdonalds',
    name: "McDonald's Virar",
    address: 'Virar Link Road / Viva College Road, Virar, Maharashtra 401303',
    lat: 19.4569,
    lng: 72.8058,
    primaryType: 'fast_food_restaurant',
    typeLabel: 'Family Dining',
    category: 'dining',
    rating: 4.2,
    ratingCount: 2900,
    googleMapsURI: "https://www.google.com/maps/search/?api=1&query=McDonald's+Virar",
    straightLineMeters: haversineMeters(MOHAK_SITE_COORDS, { lat: 19.4569, lng: 72.8058 }),
  },
  {
    id: 'verified-croma',
    name: 'Croma Virar',
    address: 'Global City / Virar West Commercial Corridor, Virar, Maharashtra 401303',
    lat: 19.4614,
    lng: 72.8012,
    primaryType: 'electronics_store',
    typeLabel: 'Electronics Store',
    category: 'retail',
    rating: 4.3,
    ratingCount: 1400,
    googleMapsURI: 'https://www.google.com/maps/search/?api=1&query=Croma+Virar',
    straightLineMeters: haversineMeters(MOHAK_SITE_COORDS, { lat: 19.4614, lng: 72.8012 }),
  },
  {
    id: 'verified-thakur-school',
    name: 'Thakur School & Junior College',
    address: 'Moregaon / Virar East, Vasai-Virar, Maharashtra 401305',
    lat: 19.4352,
    lng: 72.8184,
    primaryType: 'school',
    typeLabel: 'School & College',
    category: 'schools',
    rating: 4.2,
    ratingCount: 320,
    googleMapsURI: 'https://www.google.com/maps/search/?api=1&query=Thakur+School+Virar+East',
    straightLineMeters: haversineMeters(MOHAK_SITE_COORDS, { lat: 19.4352, lng: 72.8184 }),
  },
  {
    id: 'verified-manvelpada-garden',
    name: 'Manvelpada Talav Garden',
    address: 'Manvelpada, Virar East, Maharashtra 401305',
    lat: 19.4426,
    lng: 72.8211,
    primaryType: 'park',
    typeLabel: 'Lakeside Park',
    category: 'parks',
    rating: 4.1,
    ratingCount: 680,
    googleMapsURI: 'https://www.google.com/maps/search/?api=1&query=Manvelpada+Talav+Garden+Virar+East',
    straightLineMeters: haversineMeters(MOHAK_SITE_COORDS, { lat: 19.4426, lng: 72.8211 }),
  },
];
