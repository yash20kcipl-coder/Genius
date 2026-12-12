import { Platform } from 'react-native';
import apiClient from '../api/apiClient';

export { apiClient };

export interface MobileLoginLog {
  userId: number;
  platform: string;
  deviceName: string;
  deviceModel: string;
  devicePlatform: string;
}

export const getDeviceDetails = () => {
  let deviceName = 'Unknown Device';
  let deviceModel = 'Unknown Model';

  if (Platform.OS === 'android') {
    const constants = Platform.constants as any;
    deviceName = constants.Brand || 'Android Device';
    deviceModel = constants.Model || 'Android Model';
  } else if (Platform.OS === 'ios') {
    deviceName = 'Apple';
    deviceModel = 'iPhone';
  }

  return { deviceName, deviceModel };
};

export const getCurrentUserId = (explicitUserId?: number): number => {
  if (typeof explicitUserId === 'number' && explicitUserId > 0) {
    return explicitUserId;
  }
  const globalUserId = Number((globalThis as any).userId);
  if (globalUserId > 0) {
    return globalUserId;
  }
  try {
    const { store } = require('../store/store');
    const stateUserId = store.getState().auth.userDetail?.userId;
    if (stateUserId && Number(stateUserId) > 0) {
      return Number(stateUserId);
    }
  } catch {
    // ignore
  }
  return 0;
};

export const getLogDetails = (overrideUserId?: number): MobileLoginLog => {
  const { deviceName, deviceModel } = getDeviceDetails();
  const userId = getCurrentUserId(overrideUserId);
  return {
    userId,
    deviceName,
    deviceModel,
    devicePlatform: Platform.OS,
    platform: Platform.OS === 'android' ? '1' : '2',
  };
};
