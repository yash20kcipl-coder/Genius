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
