import axios from 'axios';
import GetLocation, {
  isLocationError,
  Location,
  LocationErrorCode,
} from 'react-native-get-location';
import { API_KEYS, EXTERNAL_URLS } from '../config/apiConfig';
import { Linking, PermissionsAndroid, Platform } from 'react-native';

const GOOGLE_GEOCODING_API_KEY = API_KEYS.GOOGLE_MAPS_API_KEY;

export type TravelVehicleMode =
  | 'driving'
  | 'two_wheeler'
  | 'bus'
  | 'train'
  | 'walking';

export const VEHICLE_MODE_LABELS: Record<TravelVehicleMode, string> = {
  driving: 'Four-Wheeler',
  two_wheeler: 'Two-Wheeler',
  bus: 'Bus',
  train: 'Train',
  walking: 'Walk',
};

export const getVehicleModeLabel = (mode: TravelVehicleMode): string =>
  VEHICLE_MODE_LABELS[mode] ?? 'Four-Wheeler';

export interface PathDistanceResult {
  distanceKm: number;
  isRoadDistance: boolean;
  routeSummary?: string;
}

export interface JourneyLocationPoint {
  latitude: number;
  longitude: number;
  address: string;
}

export interface LocationFetchResult {
  location?: Location;
  errorCode?: LocationErrorCode;
  errorMessage?: string;
}

/**
 * Requests location permission on Android. On iOS, the OS prompt is triggered
 * automatically by GetLocation.getCurrentPosition().
 */
export const requestLocationPermission = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') {
    return true;
  }

  try {
    const alreadyGranted = await PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
    );
    if (alreadyGranted) {
      return true;
    }

    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      {
        title: 'Location Permission',
        message:
          'Genius Crawford needs access to your location to record journey start and stop coordinates.',
        buttonNeutral: 'Ask Me Later',
        buttonNegative: 'Cancel',
        buttonPositive: 'Allow',
      }
    );

    return granted === PermissionsAndroid.RESULTS.GRANTED;
  } catch {
    return false;
  }
};

/**
 * Fetches current GPS coordinates via react-native-get-location.
 */
export const getCurrentLocation = async (): Promise<LocationFetchResult> => {
  const hasPermission = await requestLocationPermission();
  if (!hasPermission) {
    return {
      errorCode: 'UNAUTHORIZED',
      errorMessage: 'Location permission was denied.',
    };
  }

  try {
    const location = await GetLocation.getCurrentPosition({
      enableHighAccuracy: true,
      timeout: 15000,
      rationale: {
        title: 'Location Permission',
        message: 'Location access is required to track your journey.',
        buttonPositive: 'Allow',
      },
    });
    return { location };
  } catch (error) {
    if (isLocationError(error)) {
      return {
        errorCode: error.code,
        errorMessage: error.message,
      };
    }
    return {
      errorCode: 'UNAVAILABLE',
      errorMessage: 'Unable to fetch current location.',
    };
  }
};

/**
 * Reverse-geocodes latitude & longitude into a formatted address using Google Maps Geocoding API.
 * Returns null if offline, timed out, or the API returns no results.
 */
export const getAddressFromLatLong = async (
  latitude: number,
  longitude: number
): Promise<string | null> => {
  try {
      const response = await axios.get(EXTERNAL_URLS.GOOGLE_GEOCODING_URL, {
        params: {
          latlng: `${latitude},${longitude}`,
          key: GOOGLE_GEOCODING_API_KEY,
        },
        timeout: 6000,
      });

      if(response.data?.status === 'OK' && response.data?.results?.length > 0) {
        return response.data.results[0].formatted_address || null;
  }
    return null;
} catch {
  return null;
}
};

/**
 * Resolves live GPS coordinates and reverse-geocodes the address via Google Geocoding API.
 * Returns an errorCode/errorMessage if GPS or permission fails (no demo fallback).
 */
export const getLiveJourneyLocation = async (): Promise<{
  point?: JourneyLocationPoint;
  errorCode?: LocationErrorCode;
  errorMessage?: string;
}> => {
  const result = await getCurrentLocation();

  if (!result.location) {
    return {
      errorCode: result.errorCode,
      errorMessage: result.errorMessage || 'Unable to fetch current location.',
    };
  }

  const latitude = Number(result.location.latitude.toFixed(6));
  const longitude = Number(result.location.longitude.toFixed(6));
  const resolvedAddress = await getAddressFromLatLong(latitude, longitude);

  return {
    point: {
      latitude,
      longitude,
      address: resolvedAddress ?? `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
    },
  };
};

/**
 * Calculates distance in kilometers between two coordinate points using Haversine formula.
 */
export const calculateDistanceKm = (
  start: Pick<JourneyLocationPoint, 'latitude' | 'longitude'>,
  end: Pick<JourneyLocationPoint, 'latitude' | 'longitude'>
): number => {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(end.latitude - start.latitude);
  const dLon = toRad(end.longitude - start.longitude);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(start.latitude)) *
    Math.cos(toRad(end.latitude)) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Number((R * c).toFixed(3));
};

/**
 * Formats a distance in kilometers, showing meters (e.g. "3 m") when under 1 km.
 */
export const formatDistance = (distanceKm: number): string => {
  if (!Number.isFinite(distanceKm) || distanceKm <= 0) {
    return '0 m';
  }
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m`;
  }
  return `${Number(distanceKm.toFixed(2))} km`;
};

type GoogleRouteTravelMode = 'DRIVE' | 'TWO_WHEELER' | 'TRANSIT' | 'WALK';

const fetchShortestGoogleRoute = async (
  start: Pick<JourneyLocationPoint, 'latitude' | 'longitude'>,
  end: Pick<JourneyLocationPoint, 'latitude' | 'longitude'>,
  travelMode: GoogleRouteTravelMode,
  allowedTransitModes?: Array<'BUS' | 'RAIL'>
): Promise<PathDistanceResult | null> => {
  try {
    const body: Record<string, any> = {
      origin: {
        location: {
          latLng: { latitude: start.latitude, longitude: start.longitude },
        },
      },
      destination: {
        location: {
          latLng: { latitude: end.latitude, longitude: end.longitude },
        },
      },
      travelMode,
      computeAlternativeRoutes: true,
    };

    if (travelMode === 'TRANSIT' && allowedTransitModes?.length) {
      body.transitPreferences = { allowedTravelModes: allowedTransitModes };
    }

    const response = await axios.post(
      EXTERNAL_URLS.GOOGLE_ROUTES_URL,
      body,
      {
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': GOOGLE_GEOCODING_API_KEY,
          'X-Goog-FieldMask': 'routes.distanceMeters,routes.description',
        },
        timeout: 6000,
      }
    );

    const routes = response.data?.routes;
    if (Array.isArray(routes) && routes.length > 0) {
      let shortestMeters = Infinity;
      let shortestSummary: string | undefined;

      for (const route of routes) {
        const meters = route?.distanceMeters;
        if (typeof meters === 'number' && meters < shortestMeters) {
          shortestMeters = meters;
          shortestSummary = route?.description || undefined;
        }
      }

      if (Number.isFinite(shortestMeters)) {
        return {
          distanceKm: Number((shortestMeters / 1000).toFixed(3)),
          isRoadDistance: true,
          routeSummary: shortestSummary,
        };
      }
    }
    return null;
  } catch {
    return null;
  }
};

/**
 * Fetches the shortest path distance (in km) between two points using Google Routes API v2.
 * Supports Four-Wheeler (DRIVE), Two-Wheeler (TWO_WHEELER), Bus (TRANSIT BUS -> DRIVE fallback),
 * Train (TRANSIT RAIL -> DRIVE fallback), and Walk (WALK), with offline Haversine fallback.
 */
export const getPathDistanceKm = async (
  start: Pick<JourneyLocationPoint, 'latitude' | 'longitude'>,
  end: Pick<JourneyLocationPoint, 'latitude' | 'longitude'>,
  vehicleMode: TravelVehicleMode = 'driving'
): Promise<PathDistanceResult> => {
  let result: PathDistanceResult | null = null;

  if (vehicleMode === 'two_wheeler') {
    result = await fetchShortestGoogleRoute(start, end, 'TWO_WHEELER');
  } else if (vehicleMode === 'walking') {
    result = await fetchShortestGoogleRoute(start, end, 'WALK');
  } else if (vehicleMode === 'bus') {
    result =
      (await fetchShortestGoogleRoute(start, end, 'TRANSIT', ['BUS'])) ??
      (await fetchShortestGoogleRoute(start, end, 'DRIVE'));
  } else if (vehicleMode === 'train') {
    result =
      (await fetchShortestGoogleRoute(start, end, 'TRANSIT', ['RAIL'])) ??
      (await fetchShortestGoogleRoute(start, end, 'DRIVE'));
  } else {
    result = await fetchShortestGoogleRoute(start, end, 'DRIVE');
  }

  if (result) {
    return result;
  }

  // Offline Haversine fallback
  return {
    distanceKm: calculateDistanceKm(start, end),
    isRoadDistance: false,
  };
};

export const openLocationSettings = async (): Promise<void> => {
  try {
    await Linking.openSettings();
  } catch {
    // Ignore if settings cannot be opened
  }
};
