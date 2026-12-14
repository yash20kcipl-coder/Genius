import { Linking, Platform } from 'react-native';
import { showToast } from '../store/actions/toast';
import { EXTERNAL_URLS } from '../config/apiConfig';

export interface MapLocationInput {
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  latitude?: number;
  longitude?: number;
}

export interface VisitActionTarget {
  insuredPhone?: string;
  insuredName?: string;
  lossLocation?: MapLocationInput;
}

/**
 * Initiates a phone call via the native phone dialer.
 * Cleans the input to keep digits and leading '+'.
 * Shows user alerts if phone number is missing or call dialer fails to open.
 */
export const makePhoneCall = (phoneNumber?: string | null): void => {
  if (!phoneNumber || !phoneNumber.trim()) {
    showToast('No Number', 'Phone number is not available.', 'info');
    return;
  }

  const cleanNumber = phoneNumber.replace(/[^\d+]/g, '');
  if (!cleanNumber) {
    showToast('Invalid Number', 'The phone number format is invalid.', 'error');
    return;
  }

  Linking.openURL(`tel:${cleanNumber}`).catch(() => {
    showToast('Call Failed', 'Unable to open phone dialer.', 'error');
  });
};

/**
 * Opens the native SMS/messaging app with an optional pre-filled message body.
 */
export const sendSMS = (phoneNumber?: string | null, message?: string): void => {
  if (!phoneNumber || !phoneNumber.trim()) {
    showToast('No Number', 'Phone number is not available.', 'info');
    return;
  }

  const cleanNumber = phoneNumber.replace(/[^\d+]/g, '');
  if (!cleanNumber) {
    showToast('Invalid Number', 'The phone number format is invalid.', 'error');
    return;
  }

  const separator = Platform.OS === 'ios' ? '&' : '?';
  const url = message
    ? `sms:${cleanNumber}${separator}body=${encodeURIComponent(message)}`
    : `sms:${cleanNumber}`;

  Linking.openURL(url).catch(() => {
    showToast('SMS Failed', 'Unable to open messaging app.', 'error');
  });
};

/**
 * Opens an email client with optional subject and body.
 */
export const sendEmail = (
  email?: string | null,
  subject?: string,
  body?: string
): void => {
  if (!email || !email.trim()) {
    showToast('No Email', 'Email address is not available.', 'info');
    return;
  }

  const params: string[] = [];
  if (subject) params.push(`subject=${encodeURIComponent(subject)}`);
  if (body) params.push(`body=${encodeURIComponent(body)}`);
  const query = params.length > 0 ? `?${params.join('&')}` : '';
  const url = `mailto:${email.trim()}${query}`;

  Linking.openURL(url).catch(() => {
    showToast('Email Failed', 'Unable to open email client.', 'error');
  });
};

/**
 * Opens the device's map application (Apple Maps on iOS, Google Maps on Android/Web)
 * to view the specified location by address or coordinates.
 */
export const openMapLocation = (
  location?: MapLocationInput | string | null,
  label?: string
): void => {
  if (!location) {
    showToast('No Location', 'Location details are not available.', 'info');
    return;
  }

  let addressQuery = '';
  let coordsQuery = '';

  if (typeof location === 'string') {
    addressQuery = location.trim();
  } else {
    const addressParts = [
      location.address,
      location.city,
      location.state,
      location.pincode,
    ]
      .map((s) => s?.trim())
      .filter(Boolean);

    if (addressParts.length > 0) {
      addressQuery = addressParts.join(', ');
    }

    if (
      typeof location.latitude === 'number' &&
      typeof location.longitude === 'number' &&
      !isNaN(location.latitude) &&
      !isNaN(location.longitude) &&
      (location.latitude !== 0 || location.longitude !== 0)
    ) {
      coordsQuery = `${location.latitude},${location.longitude}`;
    }
  }

  if (!addressQuery && !coordsQuery) {
    showToast('No Location', 'Location details are not available.', 'info');
    return;
  }

  const query = encodeURIComponent(addressQuery || coordsQuery);
  const encodedLabel = encodeURIComponent(label || 'Survey Site');

  const url = Platform.select({
    ios: coordsQuery
      ? `maps:0,0?q=${encodedLabel}@${coordsQuery}`
      : `maps:0,0?q=${query}`,
    android: coordsQuery
      ? `geo:0,0?q=${coordsQuery}(${encodedLabel})`
      : `geo:0,0?q=${query}`,
  }) || `${EXTERNAL_URLS.GOOGLE_MAPS_SEARCH_URL}?api=1&query=${query}`;

  Linking.openURL(url).catch(() => {
    // Fallback: try Google Maps web URL
    const fallbackQuery = coordsQuery ? encodeURIComponent(coordsQuery) : query;
    Linking.openURL(
      `${EXTERNAL_URLS.GOOGLE_MAPS_SEARCH_URL}?api=1&query=${fallbackQuery}`
    ).catch(() => {
      showToast('Map Failed', 'Unable to open map application.', 'error');
    });
  });
};

/**
 * Initiates turn-by-turn navigation / directions to the destination.
 * If coordinates are unavailable, falls back to searching the address via openMapLocation.
 */
export const startNavigation = (
  location?: MapLocationInput | null,
  destinationName?: string
): void => {
  if (!location) {
    showToast('No Location', 'Location details are not available.', 'info');
    return;
  }

  const hasCoords =
    typeof location.latitude === 'number' &&
    typeof location.longitude === 'number' &&
    !isNaN(location.latitude) &&
    !isNaN(location.longitude) &&
    (location.latitude !== 0 || location.longitude !== 0);

  if (!hasCoords) {
    // If coordinates are missing, fallback to address search on map
    openMapLocation(location, destinationName);
    return;
  }

  const lat = location.latitude;
  const lng = location.longitude;

  const url = Platform.select({
    ios: `maps:0,0?daddr=${lat},${lng}&dirflg=d`,
    android: `google.navigation:q=${lat},${lng}`,
  }) || `${EXTERNAL_URLS.GOOGLE_MAPS_DIR_URL}?api=1&destination=${lat},${lng}`;

  Linking.openURL(url).catch(() => {
    // Fallback to viewing location
    openMapLocation(location, destinationName);
  });
};

/**
 * Convenience helper to navigate directly from a visit-like object.
 */
export const navigateToVisit = (
  visit?: VisitActionTarget | null,
  fallbackLabel?: string
): void => {
  if (!visit) {
    showToast('No Location', 'Visit location details are not available.', 'info');
    return;
  }
  startNavigation(visit.lossLocation, visit.insuredName || fallbackLabel || 'Survey Site');
};

/**
 * Convenience helper to open a map directly from a visit-like object.
 */
export const openVisitMap = (
  visit?: VisitActionTarget | null,
  fallbackLabel?: string
): void => {
  if (!visit) {
    showToast('No Location', 'Visit location details are not available.', 'info');
    return;
  }
  openMapLocation(visit.lossLocation, visit.insuredName || fallbackLabel || 'Survey Site');
};

// Aliases for intuitive drop-in usage across screens
export const handleCall = makePhoneCall;
export const handleSendSMS = sendSMS;
export const handleOpenMap = openMapLocation;
export const handleStartNavigation = startNavigation;
