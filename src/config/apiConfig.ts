import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import { get } from '../utils/storage';

export const FLAVORS = {
  GENIUS: 'genius',
  CLAIMGENIE: 'claimgenie',
} as const;

// Demo OTP : 119922

export const FLAVOR_BASE_URLS: Record<string, string> = {
  // [FLAVORS.GENIUS]: 'https://geniusapi.puricrawford.com/',
  [FLAVORS.GENIUS]: 'https://phase2-geniusapi.puricrawford.com/',
  [FLAVORS.CLAIMGENIE]: 'https://api.claimgenie.in/',
};

export const API_KEYS = {
  VIDEOSDK_API_KEY: 'd94945bd-5604-4716-a04d-58fc05924e60',
  AZURE_TENANT_ID: '6e0f4efd-5d1f-4f72-8ea7-82d8db6d7381',
  AZURE_CLIENT_ID: '059c882f-d0aa-4f22-9173-2f425cb7fe8a',
  GOOGLE_MAPS_API_KEY: 'AIzaSyA9IO4V8QAjBs2Y3ZOlSjvtGPB0MEPmpkQ',
  VIDEOSDK_SECRET_KEY: '058ebc2868ecc023f42fe82674067ce9c456e765425d0b1ec97eb8de4d17906d',
};

export const EXTERNAL_URLS = {
  GOOGLE_MAPS_DIR_URL: 'https://www.google.com/maps/dir/',
  NETWORK_CHECK_URL: 'https://www.google.com/generate_204',
  AZURE_LOGIN_BASE_URL: 'https://login.microsoftonline.com',
  GOOGLE_MAPS_SEARCH_URL: 'https://www.google.com/maps/search/',
  S3_BASE_URL: 'https://geniusclaims.s3.ap-southeast-2.amazonaws.com/',
  GOOGLE_GEOCODING_URL: 'https://maps.googleapis.com/maps/api/geocode/json',
  GOOGLE_ROUTES_URL: 'https://routes.googleapis.com/directions/v2:computeRoutes',
} as const;

export const getAppFlavor = (): string => {
  try {
    const bundleId = DeviceInfo.getBundleId();
    if (bundleId && bundleId.toLowerCase().includes('claimgenie')) {
      return FLAVORS.CLAIMGENIE;
    }
  } catch (e) {
    // fallback
  }
  return FLAVORS.GENIUS;
};

export const getDefaultBaseUrl = (): string => {
  const flavor = getAppFlavor();
  return FLAVOR_BASE_URLS[flavor] || FLAVOR_BASE_URLS[FLAVORS.GENIUS];
};

export const STATIC_BASE_URL = getDefaultBaseUrl();

let activeBaseUrl = getDefaultBaseUrl();

export const getBaseUrl = (): string => {
  return activeBaseUrl;
};

export const setBaseUrl = (url: string) => {
  if (url) {
    const formattedUrl = url.endsWith('/') ? url : `${url}/`;
    activeBaseUrl = formattedUrl;
    AsyncStorage.setItem('@app_base_url', formattedUrl).catch(err => {
      console.error('Failed to save dynamic BASE_URL', err);
    });
  }
};

export const initBaseUrl = async (): Promise<string> => {
  try {
    const saved = await get('@app_base_url');
    if (saved) {
      activeBaseUrl = saved;
    } else {
      activeBaseUrl = getDefaultBaseUrl();
    }
  } catch (e) {
    console.error('Failed to load saved BASE_URL', e);
  }
  return activeBaseUrl;
};
