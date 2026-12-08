import { useCallback, useEffect, useRef, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Building2,
  Car,
  Compass,
  Crosshair,
  ExternalLink,
  Footprints,
  GraduationCap,
  HeartPulse,
  Layers,
  Loader2,
  MapPin,
  Navigation,
  Search,
  ShoppingCart,
  Star,
  TrainFront,
  Trees,
  Tv,
  Utensils,
  X,
} from 'lucide-react';
import {
  MOHAK_DMS_LABEL,
  MOHAK_SITE_COORDS,
  VERIFIED_VIRAR_LANDMARKS,
  buildGoogleMapsDirectionsUrl,
  buildGoogleMapsEmbedUrl,
  buildSiteParcelPolygon,
  classifyPlaceCategory,
  formatDistanceMeters,
  formatDurationMillis,
  haversineMeters,
  isGmpQuotaError,
  type LiveRouteSummary,
  type NearbyBadgeCategory,
  type NearbyPlaceItem,
  type PlaceCategoryId,
} from '../utils/mapHelpers';
import { RoyalSectionHeader } from './RoyalSectionHeader';
import { GlassScrollReveal } from './LuxuryGlassScroll';

const GMP_ATTRIBUTION_ID = 'gmp_mcp_codeassist_v1_aistudio';

interface CategoryConfig {
  id: PlaceCategoryId;
  label: string;
  includedPrimaryTypes: string[];
  radius: number;
  preferDistance: boolean;
}

const NEARBY_CATEGORIES: CategoryConfig[] = [
  {
    id: 'all',
    label: 'All Nearby',
    includedPrimaryTypes: [
      'train_station',
      'supermarket',
      'shopping_mall',
      'restaurant',
      'school',
      'hospital',
      'park',
    ],
    radius: 2200,
    preferDistance: false,
  },
  {
    id: 'transit',
    label: 'Transit & Rail',
    includedPrimaryTypes: ['train_station', 'bus_station', 'transit_station'],
    radius: 3000,
    preferDistance: true,
  },
  {
    id: 'retail',
    label: 'Shopping & Marts',
    includedPrimaryTypes: [
      'supermarket',
      'grocery_store',
      'shopping_mall',
      'electronics_store',
      'department_store',
    ],
    radius: 2600,
    preferDistance: false,
  },
  {
    id: 'dining',
    label: 'Dining & Cafes',
    includedPrimaryTypes: ['restaurant', 'fast_food_restaurant', 'cafe'],
    radius: 2200,
    preferDistance: false,
  },
  {
    id: 'schools',
    label: 'Schools',
    includedPrimaryTypes: ['school', 'primary_school', 'secondary_school', 'university'],
    radius: 2600,
    preferDistance: true,
  },
  {
    id: 'healthcare',
    label: 'Healthcare',
    includedPrimaryTypes: ['hospital', 'pharmacy', 'doctor', 'medical_lab'],
    radius: 2600,
    preferDistance: true,
  },
  {
    id: 'parks',
    label: 'Parks & Leisure',
    includedPrimaryTypes: ['park', 'gym', 'movie_theater'],
    radius: 2800,
    preferDistance: false,
  },
];

interface QuickFindHighlight {
  id: string;
  label: string;
  subtitle: string;
  query: string;
  icon: 'dmart' | 'macd' | 'croma' | 'station';
}

const SIGNATURE_HIGHLIGHTS: QuickFindHighlight[] = [
  {
    id: 'dmart',
    label: 'D-Mart',
    subtitle: 'Daily Hypermarket',
    query: 'DMart Virar East',
    icon: 'dmart',
  },
  {
    id: 'macd',
    label: "McDonald's",
    subtitle: 'Family Dining',
    query: "McDonald's Virar",
    icon: 'macd',
  },
  {
    id: 'croma',
    label: 'Croma',
    subtitle: 'Electronics Store',
    query: 'Croma Virar',
    icon: 'croma',
  },
  {
    id: 'station',
    label: 'Virar Station',
    subtitle: 'Western Railway',
    query: 'Virar Railway Station',
    icon: 'station',
  },
];

function getBadgeStyle(category: NearbyBadgeCategory, isSelected: boolean): string {
  if (isSelected) {
    return 'bg-[#1A1714] text-[#FFF3D6] border-[#F2C97D] ring-2 ring-[#F2C97D]/60 scale-110 shadow-xl';
  }
  switch (category) {
    case 'transit':
      return 'bg-[#1E3A8A] text-white border-white/90 hover:scale-105';
    case 'retail':
      return 'bg-[#166534] text-white border-white/90 hover:scale-105';
    case 'dining':
      return 'bg-[#991B1B] text-white border-white/90 hover:scale-105';
    case 'schools':
      return 'bg-[#3730A3] text-white border-white/90 hover:scale-105';
    case 'healthcare':
      return 'bg-[#9F1239] text-white border-white/90 hover:scale-105';
    case 'parks':
      return 'bg-[#115E59] text-white border-white/90 hover:scale-105';
    default:
      return 'bg-[#785323] text-white border-white/90 hover:scale-105';
  }
}

function getCategoryIcon(category: NearbyBadgeCategory) {
  switch (category) {
    case 'transit':
      return TrainFront;
    case 'retail':
      return ShoppingCart;
    case 'dining':
      return Utensils;
    case 'schools':
      return GraduationCap;
    case 'healthcare':
      return HeartPulse;
    case 'parks':
      return Trees;
    default:
      return MapPin;
  }
}

function getQuickHighlightIcon(icon: QuickFindHighlight['icon']) {
  switch (icon) {
    case 'dmart':
      return ShoppingCart;
    case 'macd':
      return Utensils;
    case 'croma':
      return Tv;
    case 'station':
      return TrainFront;
  }
}

function normalizeGooglePlace(place: google.maps.places.Place): NearbyPlaceItem | null {
  const loc = place.location;
  if (!loc) return null;
  const lat = typeof loc.lat === 'function' ? loc.lat() : Number(loc.lat);
  const lng = typeof loc.lng === 'function' ? loc.lng() : Number(loc.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

  const primaryType = place.primaryType ?? '';
  const typeLabel =
    place.primaryTypeDisplayName ||
    (primaryType ? primaryType.replace(/_/g, ' ') : 'Nearby Landmark');

  return {
    id: place.id || `${lat.toFixed(5)},${lng.toFixed(5)}`,
    name: place.displayName || 'Virar East Place',
    address: place.formattedAddress || 'Virar East, Maharashtra',
    lat,
    lng,
    primaryType,
    typeLabel,
    category: classifyPlaceCategory(primaryType),
    rating: typeof place.rating === 'number' ? place.rating : null,
    ratingCount: typeof place.userRatingCount === 'number' ? place.userRatingCount : null,
    googleMapsURI: place.googleMapsURI ?? null,
    straightLineMeters: haversineMeters(MOHAK_SITE_COORDS, { lat, lng }),
  };
}

/**
 * Renders the golden 16-acre Mohak Garden City parcel boundary polygon and
 * concentric 500m / 1.5km proximity circles using imperative Google Maps overlays.
 */
function ProjectParcelOverlay({ visible }: { visible: boolean }) {
  const map = useMap();
  const mapsLib = useMapsLibrary('maps');
  const overlaysRef = useRef<Array<google.maps.Polygon | google.maps.Circle>>([]);

  useEffect(() => {
    if (!map || !mapsLib) return;

    // Clean up any existing overlays first
    overlaysRef.current.forEach((ov) => ov.setMap(null));
    overlaysRef.current = [];

    if (!visible) return;

    const parcelPolygon = new mapsLib.Polygon({
      paths: buildSiteParcelPolygon(MOHAK_SITE_COORDS),
      strokeColor: '#F5CF7E',
      strokeOpacity: 0.95,
      strokeWeight: 2.5,
      fillColor: '#C9963B',
      fillOpacity: 0.28,
      clickable: false,
      zIndex: 10,
      map,
    });

    const walkRing = new mapsLib.Circle({
      center: MOHAK_SITE_COORDS,
      radius: 500,
      strokeColor: '#B68D58',
      strokeOpacity: 0.65,
      strokeWeight: 1.5,
      fillColor: '#D4A24E',
      fillOpacity: 0.06,
      clickable: false,
      zIndex: 5,
      map,
    });

    const neighbourhoodRing = new mapsLib.Circle({
      center: MOHAK_SITE_COORDS,
      radius: 1500,
      strokeColor: '#8B6532',
      strokeOpacity: 0.35,
      strokeWeight: 1.25,
      fillColor: '#D4A24E',
      fillOpacity: 0.02,
      clickable: false,
      zIndex: 4,
      map,
    });

    overlaysRef.current = [parcelPolygon, walkRing, neighbourhoodRing];

    return () => {
      overlaysRef.current.forEach((ov) => ov.setMap(null));
      overlaysRef.current = [];
    };
  }, [map, mapsLib, visible]);

  return null;
}

/**
 * Smooth camera controller for re-centering on Mohak Garden City or panning to a selected marker.
 */
function MapCameraController({
  recenterSeq,
  panTargetLat,
  panTargetLng,
  mapTypeId,
}: {
  recenterSeq: number;
  panTargetLat: number | null;
  panTargetLng: number | null;
  mapTypeId: 'roadmap' | 'hybrid';
}) {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    map.setMapTypeId(mapTypeId);
  }, [map, mapTypeId]);

  useEffect(() => {
    if (!map || recenterSeq === 0) return;
    map.panTo(MOHAK_SITE_COORDS);
    map.setZoom(15);
  }, [map, recenterSeq]);

  useEffect(() => {
    if (!map || panTargetLat == null || panTargetLng == null) return;
    map.panTo({ lat: panTargetLat, lng: panTargetLng });
  }, [map, panTargetLat, panTargetLng]);

  return null;
}

/**
 * Computes and renders real-time routes using the modern Routes API (`Route.computeRoutes`)
 * via `useMapsLibrary('routes')`, storing polylines in `useRef` with full StrictMode deduplication.
 * Ref: https://developers.google.com/maps/documentation/javascript/routes?utm_campaign=gmp_mcp_codeassist_v1_aistudio
 */
function RoutePolylineLayer({
  destinationLat,
  destinationLng,
  travelMode,
  onRouteResolved,
  onRouteLoading,
  onRouteError,
}: {
  destinationLat: number | null;
  destinationLng: number | null;
  travelMode: 'DRIVING' | 'WALKING';
  onRouteResolved: (summary: LiveRouteSummary | null) => void;
  onRouteLoading: (loading: boolean) => void;
  onRouteError: (message: string | null) => void;
}) {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');

  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{
    key: string;
    promise: ReturnType<typeof google.maps.routes.Route.computeRoutes>;
  } | null>(null);

  const onResolvedRef = useRef(onRouteResolved);
  const onLoadingRef = useRef(onRouteLoading);
  const onErrorRef = useRef(onRouteError);

  useEffect(() => {
    onResolvedRef.current = onRouteResolved;
    onLoadingRef.current = onRouteLoading;
    onErrorRef.current = onRouteError;
  });

  useEffect(() => {
    if (destinationLat == null || destinationLng == null) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;
      inFlightRef.current = null;
      onResolvedRef.current(null);
      onErrorRef.current(null);
      onLoadingRef.current(false);
      return;
    }

    if (!routesLib || !map) {
      onLoadingRef.current(false);
      return;
    }

    const requestKey = `${MOHAK_SITE_COORDS.lat},${MOHAK_SITE_COORDS.lng}->${destinationLat.toFixed(6)},${destinationLng.toFixed(6)}:${travelMode}`;

    if (lastFetchedKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      onLoadingRef.current(false);
      return;
    }

    let cancelled = false;
    let activePromise: ReturnType<typeof google.maps.routes.Route.computeRoutes>;

    if (inFlightRef.current?.key === requestKey) {
      activePromise = inFlightRef.current.promise;
    } else {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;

      const request = {
        origin: MOHAK_SITE_COORDS,
        destination: { lat: destinationLat, lng: destinationLng },
        travelMode,
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport'],
      } as google.maps.routes.ComputeRoutesRequest;

      activePromise = routesLib.Route.computeRoutes(request);
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    onErrorRef.current(null);
    onLoadingRef.current(true);

    activePromise
      .then((res) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;
        onLoadingRef.current(false);

        const primaryRoute = res?.routes?.[0];
        if (!primaryRoute) {
          onResolvedRef.current(null);
          onErrorRef.current('No direct road route returned for this destination.');
          return;
        }

        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline: google.maps.Polyline) => {
          polyline.setOptions({
            strokeColor: travelMode === 'WALKING' ? '#15803D' : '#C98A2B',
            strokeOpacity: 0.94,
            strokeWeight: 6,
            zIndex: 40,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, {
            top: 115,
            right: 48,
            bottom: 72,
            left: 48,
          });
        }

        onResolvedRef.current({
          distanceMeters: primaryRoute.distanceMeters ?? 0,
          durationMillis: primaryRoute.durationMillis ?? 0,
          travelMode,
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;
        onLoadingRef.current(false);
        onResolvedRef.current(null);

        if (isGmpQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          onErrorRef.current('Route calculation temporarily paused due to Maps API quota.');
        } else {
          onErrorRef.current('Could not compute live road route right now. Use Google Maps link below.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [map, routesLib, destinationLat, destinationLng, travelMode]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
}

/**
 * Queries Places API (New) via `useMapsLibrary('places')` (`Place.searchNearby` and `Place.searchByText`),
 * with strict caching and deduplication to preserve Demo Key quota.
 * Ref: https://developers.google.com/maps/documentation/javascript/place-search?utm_campaign=gmp_mcp_codeassist_v1_aistudio
 */
function PlacesDiscoveryEngine({
  isSectionVisible,
  activeCategory,
  textSearchTrigger,
  textSearchQuery,
  autoSelectFirst,
  onPlacesLoaded,
  onLoadingChange,
  onErrorChange,
}: {
  isSectionVisible: boolean;
  activeCategory: PlaceCategoryId;
  textSearchTrigger: number;
  textSearchQuery: string;
  autoSelectFirst: boolean;
  onPlacesLoaded: (places: NearbyPlaceItem[], selectFirst: boolean) => void;
  onLoadingChange: (loading: boolean) => void;
  onErrorChange: (error: string | null) => void;
}) {
  const placesLib = useMapsLibrary('places');

  const nearbyCacheRef = useRef<Record<string, NearbyPlaceItem[]>>({});
  const textCacheRef = useRef<Record<string, NearbyPlaceItem[]>>({});
  const lastNearbyKeyRef = useRef<string | null>(null);
  const lastTextTriggerRef = useRef<number>(0);

  const onLoadedRef = useRef(onPlacesLoaded);
  const onLoadingRef = useRef(onLoadingChange);
  const onErrorRef = useRef(onErrorChange);

  useEffect(() => {
    onLoadedRef.current = onPlacesLoaded;
    onLoadingRef.current = onLoadingChange;
    onErrorRef.current = onErrorChange;
  });

  // 1. Category Nearby Search (runs lazily only once section is visible, cached per category)
  useEffect(() => {
    if (!isSectionVisible || !placesLib) return;
    if (textSearchQuery.trim() !== '') return;

    const cacheKey = `cat:${activeCategory}`;
    const cached = nearbyCacheRef.current[cacheKey];
    if (cached) {
      lastNearbyKeyRef.current = cacheKey;
      onErrorRef.current(null);
      onLoadingRef.current(false);
      onLoadedRef.current(cached, false);
      return;
    }

    if (lastNearbyKeyRef.current === cacheKey) return;
    lastNearbyKeyRef.current = cacheKey;

    const categoryConfig =
      NEARBY_CATEGORIES.find((c) => c.id === activeCategory) ?? NEARBY_CATEGORIES[0];

    let cancelled = false;
    onLoadingRef.current(true);
    onErrorRef.current(null);

    const request = {
      fields: [
        'id',
        'displayName',
        'location',
        'formattedAddress',
        'primaryType',
        'primaryTypeDisplayName',
        'rating',
        'userRatingCount',
        'googleMapsURI',
      ],
      locationRestriction: {
        center: MOHAK_SITE_COORDS,
        radius: categoryConfig.radius,
      },
      includedPrimaryTypes: categoryConfig.includedPrimaryTypes,
      maxResultCount: 16,
      rankPreference: categoryConfig.preferDistance
        ? placesLib.SearchNearbyRankPreference.DISTANCE
        : placesLib.SearchNearbyRankPreference.POPULARITY,
      language: 'en',
      region: 'IN',
      internalUsageAttributionIds: [GMP_ATTRIBUTION_ID],
    } as google.maps.places.SearchNearbyRequest & {
      internalUsageAttributionIds?: string[];
    };

    placesLib.Place.searchNearby(request)
      .then((res) => {
        if (cancelled) return;
        const normalized = (res?.places ?? [])
          .map(normalizeGooglePlace)
          .filter((item): item is NearbyPlaceItem => item !== null)
          .sort((a, b) => a.straightLineMeters - b.straightLineMeters);

        nearbyCacheRef.current[cacheKey] = normalized;
        onLoadingRef.current(false);
        onLoadedRef.current(normalized, false);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        onLoadingRef.current(false);
        if (isGmpQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          onErrorRef.current('Nearby places search reached the current API quota.');
        } else {
          onErrorRef.current('Unable to fetch nearby landmarks right now. Please try another filter.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isSectionVisible, placesLib, activeCategory, textSearchQuery]);

  // 2. On-demand Text Search for Signature Highlights (D-Mart, McDonald's, Croma, Virar Station) & Custom Search
  useEffect(() => {
    const trimmed = textSearchQuery.trim();
    if (!placesLib || !trimmed || textSearchTrigger === 0) return;
    if (lastTextTriggerRef.current === textSearchTrigger) return;
    lastTextTriggerRef.current = textSearchTrigger;

    const cacheKey = trimmed.toLowerCase();
    const cached = textCacheRef.current[cacheKey];
    if (cached) {
      onErrorRef.current(null);
      onLoadingRef.current(false);
      onLoadedRef.current(cached, autoSelectFirst);
      return;
    }

    let cancelled = false;
    onLoadingRef.current(true);
    onErrorRef.current(null);

    const request = {
      textQuery: trimmed,
      fields: [
        'id',
        'displayName',
        'location',
        'formattedAddress',
        'primaryType',
        'primaryTypeDisplayName',
        'rating',
        'userRatingCount',
        'googleMapsURI',
      ],
      locationBias: {
        center: MOHAK_SITE_COORDS,
        radius: 4000,
      },
      maxResultCount: 6,
      language: 'en',
      region: 'IN',
      internalUsageAttributionIds: [GMP_ATTRIBUTION_ID],
    } as google.maps.places.SearchByTextRequest & {
      internalUsageAttributionIds?: string[];
    };

    placesLib.Place.searchByText(request)
      .then((res) => {
        if (cancelled) return;
        const normalized = (res?.places ?? [])
          .map(normalizeGooglePlace)
          .filter((item): item is NearbyPlaceItem => item !== null)
          .sort((a, b) => a.straightLineMeters - b.straightLineMeters);

        textCacheRef.current[cacheKey] = normalized;
        onLoadingRef.current(false);
        onLoadedRef.current(normalized, autoSelectFirst);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        onLoadingRef.current(false);
        if (isGmpQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
          onErrorRef.current('Place search reached the current API quota.');
        } else {
          onErrorRef.current('Could not search places right now. Please try again.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [placesLib, textSearchTrigger, textSearchQuery, autoSelectFirst]);

  return null;
}

export function LocationAtlas() {
  const buildTimeApiKey = (import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined)?.trim() ?? '';
  const [runtimeApiKey, setRuntimeApiKey] = useState<string>('');
  const [checkingRuntimeKey, setCheckingRuntimeKey] = useState<boolean>(!buildTimeApiKey);
  const [authFailed, setAuthFailed] = useState<boolean>(false);
  const apiKey = buildTimeApiKey || runtimeApiKey;
  const useInteractiveEmbed = !checkingRuntimeKey && (!apiKey || authFailed);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onAuthFailure = () => setAuthFailed(true);
    window.addEventListener('gmp-auth-failure', onAuthFailure);
    return () => window.removeEventListener('gmp-auth-failure', onAuthFailure);
  }, []);

  useEffect(() => {
    if (buildTimeApiKey) return;
    let active = true;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 1800);

    fetch('/api/public-config', { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) return null;
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json')) return null;
        return (await res.json()) as { googleMapsApiKey?: string };
      })
      .then((data) => {
        if (!active) return;
        const key = data?.googleMapsApiKey?.trim();
        if (key) {
          setRuntimeApiKey(key);
        }
      })
      .catch(() => {
        // Static hosting (e.g. Vercel without Express backend): fall back cleanly to interactive Google Maps Embed
      })
      .finally(() => {
        window.clearTimeout(timeoutId);
        if (active) setCheckingRuntimeKey(false);
      });

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [buildTimeApiKey]);

  const [isSectionVisible, setIsSectionVisible] = useState(false);
  const [mapTypeId, setMapTypeId] = useState<'roadmap' | 'hybrid'>('roadmap');
  const [showParcelRings, setShowParcelRings] = useState(true);
  const [recenterSeq, setRecenterSeq] = useState(0);

  const [activeCategory, setActiveCategory] = useState<PlaceCategoryId>('all');
  const [activeHighlightId, setActiveHighlightId] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [submittedSearch, setSubmittedSearch] = useState('');
  const [searchTrigger, setSearchTrigger] = useState(0);
  const [autoSelectFirst, setAutoSelectFirst] = useState(false);

  const [places, setPlaces] = useState<NearbyPlaceItem[]>([]);
  const [placesLoading, setPlacesLoading] = useState(false);
  const [placesError, setPlacesError] = useState<string | null>(null);

  const [selectedPlace, setSelectedPlace] = useState<NearbyPlaceItem | null>(null);
  const [showProjectInfo, setShowProjectInfo] = useState(false);

  const [travelMode, setTravelMode] = useState<'DRIVING' | 'WALKING'>('DRIVING');
  const [routeSummary, setRouteSummary] = useState<LiveRouteSummary | null>(null);
  const [routeLoading, setRouteLoading] = useState(false);
  const [routeError, setRouteError] = useState<string | null>(null);

  // Lazy-activate nearby place discovery only when the #location section approaches viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || isSectionVisible) return;

    if (typeof IntersectionObserver === 'undefined') {
      setIsSectionVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsSectionVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '240px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isSectionVisible]);

  const handlePlacesLoaded = useCallback(
    (nextPlaces: NearbyPlaceItem[], shouldSelectFirst: boolean) => {
      setPlaces(nextPlaces);
      if (shouldSelectFirst && nextPlaces.length > 0) {
        setSelectedPlace(nextPlaces[0]);
        setShowProjectInfo(false);
      }
    },
    []
  );

  const handleCategoryChange = (cat: PlaceCategoryId) => {
    setActiveCategory(cat);
    setActiveHighlightId(null);
    setSubmittedSearch('');
    setSearchInput('');
    setAutoSelectFirst(false);
    setSelectedPlace(null);
    setRouteSummary(null);
    setRouteError(null);
  };

  const handleSignatureHighlightClick = (item: QuickFindHighlight) => {
    setIsSectionVisible(true);
    setActiveHighlightId(item.id);
    setSearchInput(item.label);
    setSubmittedSearch(item.query);
    setAutoSelectFirst(true);
    setShowProjectInfo(false);
    setSearchTrigger((n) => n + 1);
  };

  const handleCustomSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchInput.trim();
    if (!q) {
      handleCategoryChange(activeCategory);
      return;
    }
    setIsSectionVisible(true);
    setActiveHighlightId(null);
    setSubmittedSearch(`${q} near Virar East`);
    setAutoSelectFirst(true);
    setShowProjectInfo(false);
    setSearchTrigger((n) => n + 1);
  };

  const handleSelectPlace = (place: NearbyPlaceItem) => {
    setSelectedPlace(place);
    setShowProjectInfo(false);
  };

  const handleRecenter = () => {
    setSelectedPlace(null);
    setActiveHighlightId(null);
    setSubmittedSearch('');
    setSearchInput('');
    setRouteSummary(null);
    setRouteError(null);
    setShowProjectInfo(true);
    setRecenterSeq((n) => n + 1);
  };

  // In zero-key Interactive Embed mode (e.g. static Vercel without VITE_GOOGLE_MAPS_API_KEY),
  // keep the neighbourhood directory & quick-find cards 100% live and synchronized with the Google Map embed.
  const displayedPlaces: NearbyPlaceItem[] = useInteractiveEmbed
    ? (() => {
        const q = submittedSearch.trim().toLowerCase();
        if (q) {
          const matched = VERIFIED_VIRAR_LANDMARKS.filter(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              p.typeLabel.toLowerCase().includes(q) ||
              q.includes(p.name.split(' ')[0].toLowerCase()) ||
              (q.includes('dmart') && p.id === 'verified-dmart') ||
              (q.includes('d-mart') && p.id === 'verified-dmart') ||
              (q.includes('mcdonald') && p.id === 'verified-mcdonalds') ||
              (q.includes('croma') && p.id === 'verified-croma') ||
              (q.includes('station') && p.id === 'verified-virar-station')
          );
          return matched.length > 0 ? matched : VERIFIED_VIRAR_LANDMARKS;
        }
        if (activeCategory === 'all') return VERIFIED_VIRAR_LANDMARKS;
        return VERIFIED_VIRAR_LANDMARKS.filter((p) => p.category === activeCategory);
      })()
    : places;

  const embedMapUrl = buildGoogleMapsEmbedUrl({
    query: selectedPlace
      ? `${selectedPlace.name}, Virar East, Maharashtra`
      : submittedSearch.trim() || null,
    coords: selectedPlace ? { lat: selectedPlace.lat, lng: selectedPlace.lng } : MOHAK_SITE_COORDS,
    mapTypeId,
    zoom: selectedPlace || submittedSearch.trim() ? 15 : 16,
  });

  const mohakDirectMapsUrl = `https://www.google.com/maps/search/?api=1&query=${MOHAK_SITE_COORDS.lat},${MOHAK_SITE_COORDS.lng}`;

  return (
    <section
      id="location"
      ref={sectionRef}
      className="scroll-mt-24 border-t border-[#E6DDD0] bg-[#F8F5F0] py-12 sm:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8">
        {/* Centered Editorial Section Header */}
        <RoyalSectionHeader
          eyebrow={`Location · ${MOHAK_DMS_LABEL}`}
          title="Mohak Garden City & everything around it."
          subtitle="Pinned at exact project coordinates in Virar East — inspect our highlighted 16-acre parcel, explore live surrounding transit, retail, schools, and healthcare on Google Maps, and trace real-time drive or walk routes."
          className="mb-6 sm:mb-10"
        >
          <button
            type="button"
            data-testid="map-satellite-toggle"
            onClick={() => setMapTypeId((m) => (m === 'roadmap' ? 'hybrid' : 'roadmap'))}
            aria-pressed={mapTypeId === 'hybrid'}
            className={`inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-[42px] rounded-full border px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              mapTypeId === 'hybrid'
                ? 'border-[#161412] bg-[#161412] text-[#F8F5F0]'
                : 'border-[#D5C9B8] bg-white/75 backdrop-blur-md text-[#161412] hover:border-[#161412]'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-[#C9A96E]" />
            {mapTypeId === 'hybrid' ? 'Satellite On' : 'Satellite'}
          </button>

          <button
            type="button"
            data-testid="map-parcel-toggle"
            onClick={() => setShowParcelRings((v) => !v)}
            aria-pressed={showParcelRings}
            className={`inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-[42px] rounded-full border px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
              showParcelRings
                ? 'border-[#C9A96E]/60 bg-[#EFEAE1] text-[#161412]'
                : 'border-[#D5C9B8] bg-white/75 backdrop-blur-md text-[#524940] hover:border-[#161412]'
            }`}
          >
            <Compass className="w-3.5 h-3.5 text-[#8A6D3B]" />
            {showParcelRings ? '16-Acre Parcel' : 'Show Parcel'}
          </button>

          <a
            href={mohakDirectMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-[42px] rounded-full bg-[#161412] px-4 sm:px-5 py-1.5 sm:py-2 text-xs sm:text-sm font-medium tracking-wide text-[#F8F5F0] hover:bg-[#2C2722] transition-colors whitespace-nowrap"
          >
            <Navigation className="w-3.5 h-3.5 text-[#E6CFA3]" />
            Google Maps
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </RoyalSectionHeader>

        {/* Quick-Highlight Signature Landmark Search Bar (D-Mart, McDonald's, Croma, Virar Station) */}
        <GlassScrollReveal yOffset={18}>
          <div
            className="mb-4 sm:mb-6 grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3"
            role="group"
            aria-label="Quick-Find Landmarks Near Mohak Garden City"
          >
            {SIGNATURE_HIGHLIGHTS.map((item) => {
              const Icon = getQuickHighlightIcon(item.icon);
              const isActive = activeHighlightId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`quick-find-${item.id}`}
                  onClick={() => handleSignatureHighlightClick(item)}
                  className={`flex items-center justify-between gap-2 sm:gap-3 rounded-2xl border px-3 py-2.5 sm:px-4 sm:py-3 text-left transition-all ${
                    isActive
                      ? 'border-[#161412] bg-[#161412] text-[#F8F5F0] shadow-md'
                      : 'glass-light-elevated glass-optical-rim text-[#161412] hover:border-[#8A6D3B]'
                  }`}
                >
                  <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
                    <span
                      className={`inline-flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-xl ${
                        isActive ? 'bg-[#C9A96E] text-[#161412]' : 'bg-[#EFEAE1] text-[#8A6D3B]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold leading-snug">{item.label}</p>
                      <p className={`hidden sm:block text-[11px] leading-snug ${isActive ? 'text-[#E6CFA3]' : 'text-[#6D655C]'}`}>
                        {item.subtitle} · Live Route
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </GlassScrollReveal>

        {/* Main 12-Column Live Google Map + Neighbourhood Route Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Live Google Maps Platform Canvas (7 cols) */}
          <div
            data-testid="virar-interactive-map"
            className="lg:col-span-7 relative h-[460px] sm:h-[560px] w-full rounded-3xl border border-[#D8CBB8] bg-[#EAE3D7] overflow-hidden shadow-[0_24px_60px_rgba(22,20,18,0.1)]"
          >
            {!useInteractiveEmbed && apiKey && isSectionVisible ? (
              <APIProvider apiKey={apiKey} language="en" region="IN">
                <GoogleMap
                  defaultCenter={MOHAK_SITE_COORDS}
                  defaultZoom={15}
                  mapId="DEMO_MAP_ID"
                  mapTypeId={mapTypeId}
                  gestureHandling="cooperative"
                  mapTypeControl={false}
                  streetViewControl={true}
                  fullscreenControl={true}
                  internalUsageAttributionIds={[GMP_ATTRIBUTION_ID]}
                  style={{ width: '100%', height: '100%' }}
                >
                  {/* 16-Acre Highlighted Site Boundary & Proximity Rings */}
                  <ProjectParcelOverlay visible={showParcelRings} />

                  {/* Camera Controller */}
                  <MapCameraController
                    recenterSeq={recenterSeq}
                    panTargetLat={selectedPlace ? selectedPlace.lat : null}
                    panTargetLng={selectedPlace ? selectedPlace.lng : null}
                    mapTypeId={mapTypeId}
                  />

                  {/* Live Places API (New) Discovery Engine */}
                  <PlacesDiscoveryEngine
                    isSectionVisible={isSectionVisible}
                    activeCategory={activeCategory}
                    textSearchTrigger={searchTrigger}
                    textSearchQuery={submittedSearch}
                    autoSelectFirst={autoSelectFirst}
                    onPlacesLoaded={handlePlacesLoaded}
                    onLoadingChange={setPlacesLoading}
                    onErrorChange={setPlacesError}
                  />

                  {/* Live Routes API Polyline & Travel Time Layer */}
                  <RoutePolylineLayer
                    destinationLat={selectedPlace ? selectedPlace.lat : null}
                    destinationLng={selectedPlace ? selectedPlace.lng : null}
                    travelMode={travelMode}
                    onRouteResolved={setRouteSummary}
                    onRouteLoading={setRouteLoading}
                    onRouteError={setRouteError}
                  />

                  {/* PRIMARY PIN: MOHAK GARDEN CITY AT EXACT COORDINATES 19°26'34.3"N 72°48'56.8"E */}
                  <AdvancedMarker
                    position={MOHAK_SITE_COORDS}
                    zIndex={250}
                    title={`Mohak Garden City (${MOHAK_DMS_LABEL})`}
                    onClick={() => {
                      setShowProjectInfo(true);
                      setSelectedPlace(null);
                    }}
                  >
                    <div
                      data-testid="map-project-section"
                      className="flex flex-col items-center cursor-pointer select-none"
                    >
                      <div className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#F5CF7E] bg-[#1A1714] px-3 py-1.5 text-[11px] font-bold tracking-wide text-[#FFF3D6] shadow-[0_10px_24px_rgba(0,0,0,0.45)] whitespace-nowrap">
                        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#8B1E1E] border border-[#F5CF7E]">
                          <Building2 className="w-2.5 h-2.5 text-[#FFF3D6]" />
                        </span>
                        MOHAK GARDEN CITY · 16 ACRES
                      </div>
                      <div className="h-2.5 w-2.5 -mt-1 rotate-45 bg-[#1A1714] border-r-2 border-b-2 border-[#F5CF7E]" />
                    </div>
                  </AdvancedMarker>

                  {/* MOHAK GARDEN CITY INFO WINDOW */}
                  {showProjectInfo && (
                    <InfoWindow
                      position={MOHAK_SITE_COORDS}
                      pixelOffset={[0, -44]}
                      onCloseClick={() => setShowProjectInfo(false)}
                    >
                      <div className="max-w-[240px] text-[#1A1714] p-0.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#9C7444]">
                          MahaRERA PR1240002600967
                        </p>
                        <h4 className="font-display text-lg font-semibold leading-tight mt-0.5">
                          Mohak Garden City
                        </h4>
                        <p className="text-xs text-[#524940] mt-1">
                          16-Acre Gated Township · 7 Iconic 22-Storey Towers · 1, 2 &amp; 3 BHK
                        </p>
                        <p className="font-mono text-[11px] text-[#74695D] mt-1.5">
                          {MOHAK_DMS_LABEL}
                        </p>
                        <a
                          href={`https://www.google.com/maps/dir/?api=1&destination=${MOHAK_SITE_COORDS.lat},${MOHAK_SITE_COORDS.lng}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#9C7444] underline underline-offset-2 hover:text-[#1A1714]"
                        >
                          Navigate to Site Gate
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                    </InfoWindow>
                  )}

                  {/* LIVE SURROUNDING PLACES MARKERS FROM PLACES API (NEW) */}
                  {places.map((place) => {
                    const isSelected = selectedPlace?.id === place.id;
                    const Icon = getCategoryIcon(place.category);
                    return (
                      <AdvancedMarker
                        key={place.id}
                        position={{ lat: place.lat, lng: place.lng }}
                        zIndex={isSelected ? 220 : 120}
                        title={place.name}
                        onClick={() => handleSelectPlace(place)}
                      >
                        <div
                          className={`inline-flex items-center gap-1.5 rounded-full border-2 px-2.5 py-1 text-[11px] font-semibold shadow-md transition-transform cursor-pointer ${getBadgeStyle(
                            place.category,
                            isSelected
                          )}`}
                        >
                          <Icon className="w-3 h-3 shrink-0" />
                          <span className="max-w-[155px] truncate whitespace-nowrap">{place.name}</span>
                        </div>
                      </AdvancedMarker>
                    );
                  })}

                  {/* SELECTED NEARBY PLACE INFO WINDOW */}
                  {selectedPlace && (
                    <InfoWindow
                      position={{ lat: selectedPlace.lat, lng: selectedPlace.lng }}
                      pixelOffset={[0, -34]}
                      onCloseClick={() => setSelectedPlace(null)}
                    >
                      <div className="max-w-[250px] text-[#1A1714] p-0.5">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[#9C7444] capitalize">
                          {selectedPlace.typeLabel}
                        </p>
                        <h4 className="font-semibold text-sm leading-snug mt-0.5">
                          {selectedPlace.name}
                        </h4>
                        {selectedPlace.rating != null && (
                          <p className="text-xs text-[#524940] mt-1 flex items-center gap-1">
                            <Star className="w-3 h-3 fill-[#D49B38] text-[#D49B38]" />
                            <span className="font-semibold">{selectedPlace.rating.toFixed(1)}</span>
                            {selectedPlace.ratingCount != null && (
                              <span className="text-[#74695D]">
                                ({selectedPlace.ratingCount.toLocaleString('en-IN')})
                              </span>
                            )}
                          </p>
                        )}
                        <p className="text-[11px] text-[#5C5349] mt-1 leading-snug">
                          {selectedPlace.address}
                        </p>
                        <div className="mt-2 pt-1.5 border-t border-[#EAE0D2] flex items-center justify-between gap-2 text-[11px]">
                          <span className="font-mono font-semibold text-[#1A1714]">
                            {routeSummary
                              ? `${formatDurationMillis(routeSummary.durationMillis)} · ${formatDistanceMeters(routeSummary.distanceMeters)}`
                              : `${formatDistanceMeters(selectedPlace.straightLineMeters)} away`}
                          </span>
                          <a
                            href={
                              selectedPlace.googleMapsURI ||
                              buildGoogleMapsDirectionsUrl(
                                MOHAK_SITE_COORDS,
                                { lat: selectedPlace.lat, lng: selectedPlace.lng },
                                travelMode
                              )
                            }
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#9C7444] underline hover:text-[#1A1714]"
                          >
                            Google Maps
                          </a>
                        </div>
                      </div>
                    </InfoWindow>
                  )}
                </GoogleMap>
              </APIProvider>
            ) : checkingRuntimeKey || (!useInteractiveEmbed && !isSectionVisible) ? (
              <div className="flex h-full w-full flex-col items-center justify-center p-8 text-center text-[#524940]">
                <Loader2 className="w-7 h-7 text-[#9C7444] animate-spin mb-3" />
                <p className="font-display text-xl font-semibold text-[#1A1714]">
                  Loading Interactive Virar East Map…
                </p>
                <p className="mt-1 font-mono text-xs text-[#74695D]">{MOHAK_DMS_LABEL}</p>
              </div>
            ) : (
              <iframe
                key={embedMapUrl}
                data-testid="google-maps-embed-frame"
                title="Mohak Garden City, Virar East — Interactive Google Map"
                src={embedMapUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="h-full w-full border-0"
              />
            )}

            {/* Floating Top-Left GPS & Re-Center Pill */}
            <div className="absolute top-3 left-3 z-20 flex items-center gap-2 pointer-events-none">
              <div className="hidden sm:inline-flex pointer-events-auto items-center gap-2 rounded-lg bg-[#141210]/90 border border-white/15 px-3 py-1.5 text-xs text-[#FAF7F2] shadow-md">
                <span className="h-2 w-2 rounded-full bg-[#E6C07B]" />
                <span className="font-mono tabular-nums">{MOHAK_DMS_LABEL}</span>
              </div>
              <button
                type="button"
                data-testid="map-recenter-btn"
                onClick={handleRecenter}
                className="pointer-events-auto inline-flex items-center gap-1.5 rounded-lg bg-white/95 border border-[#CFC2AE] px-2.5 py-1.5 text-xs font-semibold text-[#1A1714] shadow-md hover:bg-[#1A1714] hover:text-[#FAF7F2] transition-colors"
              >
                <Crosshair className="w-3.5 h-3.5 text-[#9C7444]" />
                Site Pin
              </button>
            </div>

            {/* Subtle Bottom-Left Overlay Legend */}
            {showParcelRings && (
              <div className="hidden sm:inline-flex absolute bottom-7 left-3 z-20 items-center gap-3 rounded-lg bg-[#141210]/88 border border-white/15 px-3 py-1.5 text-[11px] text-[#E6DCCD] pointer-events-none shadow">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#D4A24E] border border-[#F5CF7E]" />
                  16-Acre Parcel
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full border border-[#D4A24E]" />
                  500m / 1.5km Radii
                </span>
              </div>
            )}
          </div>

          {/* Right: Live Route Inspector + Categorized Surrounding Places Directory (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl glass-light-elevated glass-optical-rim p-5 sm:p-6">
            <div>
              {/* Active Project / Live Route Spotlight Card */}
              <div
                data-testid="map-route-inspector"
                className="rounded-2xl bg-[#161412] p-5 text-[#F8F5F0] mb-5"
              >
                {selectedPlace ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#D4C7B5]">
                      <span className="capitalize">
                        Mohak Garden City → {selectedPlace.typeLabel}
                      </span>
                      <div className="inline-flex rounded-md bg-white/10 p-0.5">
                        <button
                          type="button"
                          onClick={() => setTravelMode('DRIVING')}
                          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                            travelMode === 'DRIVING'
                              ? 'bg-[#E6C07B] text-[#1A1714]'
                              : 'text-[#D4C7B5] hover:text-white'
                          }`}
                        >
                          <Car className="w-3 h-3" />
                          Drive
                        </button>
                        <button
                          type="button"
                          onClick={() => setTravelMode('WALKING')}
                          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                            travelMode === 'WALKING'
                              ? 'bg-[#E6C07B] text-[#1A1714]'
                              : 'text-[#D4C7B5] hover:text-white'
                          }`}
                        >
                          <Footprints className="w-3 h-3" />
                          Walk
                        </button>
                      </div>
                    </div>

                    <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white mt-2 leading-tight">
                      {selectedPlace.name}
                    </h3>

                    <p className="text-xs text-[#D8CBB8] mt-1.5 leading-relaxed">
                      {selectedPlace.address}
                    </p>

                    <div className="mt-3.5 pt-3 border-t border-white/12 flex flex-wrap items-center justify-between gap-3">
                      {routeLoading ? (
                        <span className="inline-flex items-center gap-1.5 text-xs text-[#E6C07B]">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          Computing live Google route...
                        </span>
                      ) : routeSummary ? (
                        <div className="flex items-center gap-3">
                          <span className="font-mono tabular-nums text-base font-bold text-[#F5CF7E]">
                            {formatDurationMillis(routeSummary.durationMillis)}
                          </span>
                          <span className="text-xs text-[#BDB09E]">·</span>
                          <span className="font-mono tabular-nums text-xs font-semibold text-[#FAF7F2]">
                            {formatDistanceMeters(routeSummary.distanceMeters)} by{' '}
                            {routeSummary.travelMode === 'WALKING' ? 'foot' : 'car'}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-[#D8CBB8]">
                          {routeError ||
                            `${formatDistanceMeters(selectedPlace.straightLineMeters)} direct distance`}
                        </span>
                      )}

                      <a
                        href={buildGoogleMapsDirectionsUrl(
                          MOHAK_SITE_COORDS,
                          { lat: selectedPlace.lat, lng: selectedPlace.lng },
                          travelMode
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#F5CF7E] underline underline-offset-4 hover:text-white"
                      >
                        Directions
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#D4C7B5]">
                      <span>Pinned Project Location</span>
                      <span className="font-mono tabular-nums text-[#E6C07B]">
                        {MOHAK_DMS_LABEL}
                      </span>
                    </div>
                    <h3 className="font-display text-2xl sm:text-3xl font-semibold text-white mt-1.5">
                      Mohak Garden City · Virar East
                    </h3>
                    <p className="text-sm text-[#D8CBB8] mt-2 leading-relaxed">
                      16-acre gated residential landmark with 7 iconic 22-storey towers. Tap any surrounding place below or a quick-find landmark above to trace a live Google Maps route and commute time.
                    </p>
                  </>
                )}
              </div>

              {/* Search Anything Around Mohak Garden City */}
              <form onSubmit={handleCustomSearchSubmit} className="mb-3.5">
                <div className="relative flex items-center">
                  <Search className="w-4 h-4 text-[#74695D] absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search around Mohak (e.g. bank, gym, CBSE school)..."
                    aria-label="Search nearby places around Mohak Garden City"
                    className="w-full min-h-[40px] rounded-lg border border-[#DDD2C3] bg-[#FAF7F2] pl-9 pr-20 text-xs text-[#1A1714] placeholder:text-[#8A7E70] focus:border-[#9C7444] focus:bg-white focus:outline-none"
                  />
                  {searchInput && (
                    <button
                      type="button"
                      onClick={() => handleCategoryChange(activeCategory)}
                      aria-label="Clear search"
                      className="absolute right-14 p-1 text-[#74695D] hover:text-[#1A1714]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="submit"
                    className="absolute right-1.5 rounded-md bg-[#1A1714] px-2.5 py-1 text-[11px] font-semibold text-[#FAF7F2] hover:bg-[#332C26] transition-colors"
                  >
                    Find
                  </button>
                </div>
              </form>

              {/* Live Surrounding Category Filter Tabs */}
              <div
                className="flex flex-wrap items-center gap-1.5 mb-4"
                role="group"
                aria-label="Explore Surrounding Neighbourhood Categories"
              >
                {NEARBY_CATEGORIES.map((cat) => {
                  const active = activeCategory === cat.id && submittedSearch === '';
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategoryChange(cat.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#1A1714] text-[#FAF7F2]'
                          : 'bg-[#F5EFE6] text-[#4D443B] hover:bg-[#E5DBCD]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              {/* Live Google Places Directory */}
              <div className="flex items-center justify-between text-[11px] text-[#74695D] mb-2">
                <span>
                  {submittedSearch
                    ? `Google Maps focus: "${searchInput || submittedSearch}"`
                    : useInteractiveEmbed
                      ? 'Verified Virar East Landmarks around Mohak'
                      : `Live Google Places within ${
                          (
                            NEARBY_CATEGORIES.find((c) => c.id === activeCategory)?.radius ?? 2200
                          ) / 1000
                        } km`}
                </span>
                <span className="font-mono tabular-nums font-semibold text-[#1A1714]">
                  {!useInteractiveEmbed && placesLoading ? '...' : `${displayedPlaces.length} found`}
                </span>
              </div>

              <div
                data-testid="live-places-list"
                className="space-y-2 max-h-[260px] overflow-y-auto pr-1"
              >
                {!useInteractiveEmbed && placesLoading ? (
                  <div className="space-y-2 py-2">
                    {[0, 1, 2, 3].map((idx) => (
                      <div
                        key={idx}
                        className="h-14 rounded-xl border border-[#EFE7DC] bg-[#FAF7F2] animate-pulse"
                      />
                    ))}
                  </div>
                ) : !useInteractiveEmbed && placesError ? (
                  <div className="rounded-xl border border-[#E5DBCD] bg-[#FAF7F2] p-4 text-xs text-[#5C5349]">
                    {placesError}
                  </div>
                ) : displayedPlaces.length === 0 ? (
                  <div className="rounded-xl border border-[#E5DBCD] bg-[#FAF7F2] p-4 text-xs text-[#5C5349]">
                    No places returned for this filter around Mohak Garden City. Try another category or search term.
                  </div>
                ) : (
                  displayedPlaces.map((item) => {
                    const isSelected = selectedPlace?.id === item.id;
                    const Icon = getCategoryIcon(item.category);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectPlace(item)}
                        className={`w-full flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                          isSelected
                            ? 'border-[#1A1714] bg-[#F5EFE6]'
                            : 'border-[#EFE7DC] bg-white hover:border-[#C9BBA8]'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          <span
                            className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                              isSelected
                                ? 'bg-[#1A1714] text-[#F5CF7E]'
                                : 'bg-[#F5EFE6] text-[#9C7444]'
                            }`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#1A1714] leading-snug break-words">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-[#6B6156] leading-snug capitalize break-words">
                              {item.typeLabel}
                              {item.rating != null ? ` · ★ ${item.rating.toFixed(1)}` : ''}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-mono tabular-nums text-xs font-semibold text-[#9C7444]">
                            {formatDistanceMeters(item.straightLineMeters)}
                          </p>
                          <p className="text-[10px] text-[#74695D]">Route →</p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
