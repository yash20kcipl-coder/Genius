import axios from 'axios';
import { store } from '../store/store';
import { Platform } from 'react-native';
import { LOG_OUT } from '../store/reducers/auth';
import DeviceInfo from 'react-native-device-info';
import { reset } from '../navigation/navigationUtils';
import { showToast } from '../store/actions/toast';
import Storage, { STORAGE_KEYS } from '../utils/storage';
import { setAuthDataAction } from '../store/actions/auth';
import { getBaseUrl } from '../config/apiConfig';
import { clearBiometricState } from '../services/biometricService';
import { checkInternetConnection } from '../utils/networkHelper';

const apiClient = axios.create({
  timeout: 45000,
  baseURL: getBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
});

// Strategic Lock: Prevents parallel concurrent 401 failures from triggering multiple logouts
let isLoggingOut = false;

export const triggerAutoLogout = async (customMessage?: string) => {
  if (isLoggingOut) {
    return console.log('Session invalidation intercepted but logout lock is active. Suppressing redundant trigger.');
  }
  isLoggingOut = true;

  try {
    console.warn('Intercepted invalid/expired session: Wiping authentication context.');

    (globalThis as any).userId = 0;
    (globalThis as any).token = null;
    await Storage.clearAll();
    await clearBiometricState();
    store.dispatch({ type: LOG_OUT });

    reset('Login');

    showToast('Session Expired', customMessage || 'Session expired. Please login again.', 'error');
  } catch (e) {
    console.error('Auto-logout routine error:', e);
  } finally {
    setTimeout(() => {
      isLoggingOut = false;
    }, 3000);
  }
};

const getDeviceLogDetails = () => {
  const userId = store.getState().auth.userDetail?.userId || 0;
  const deviceName = DeviceInfo.getBrand() || (Platform.OS === 'android' ? 'Android Device' : 'iOS Device');
  const deviceModel = DeviceInfo.getModel() || (Platform.OS === 'android' ? 'Android Model' : 'iOS Model');
  return {
    userId,
    platform: Platform.OS === 'android' ? '1' : '2',
    deviceName,
    deviceModel,
    devicePlatform: Platform.OS,
  };
};

const refreshAccessTokenInternal = async () => {
  const refreshToken =
    (await Storage.get(STORAGE_KEYS.REFRESH_TOKEN)) ||
    store.getState().auth.refreshToken ||
    '';
  const userData = await Storage.get(STORAGE_KEYS.USER_DATA);
  const userId =
    store.getState().auth.userDetail?.userId ||
    Number(userData?.userId) ||
    0;

  const payload = {
    req: {
      userId,
      refreshToken,
    },
    log: getDeviceLogDetails(),
  };

  const response = await apiClient.post('/api/AppAPI/RefreshAccessToken', payload);
  return response.data;
};

apiClient.interceptors.request.use(
  async (config: any) => {
    config.api_call_time = new Date();
    config.baseURL = getBaseUrl();

    // Globally block API calls when offline (except version check itself)
    if (!config.url?.includes('ApkVersionCheck')) {
      const isOnline = await checkInternetConnection();
      if (!isOnline) {
        return Promise.reject(new Error('Offline: No internet connection. API request aborted.'));
      }
    }

    try {
      let token = (globalThis as any).token;
      if (!token) {
        token = await Storage.get(STORAGE_KEYS.TOKEN);
        if (token) {
          (globalThis as any).token = token;
        }
      }

      if (token) {
        config.headers.Authorization = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
      }
    } catch (e) {
      console.error('Interceptor token retrieval failed', e);
    }

    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  async (response: any) => {
    const url = response.config?.url || '';
    const timeTaken = response?.config?.api_call_time
      ? (Number(new Date()) - Number(response.config.api_call_time)) / 1000
      : 0;
    if (timeTaken > 5) {
      console.warn(`time taken ${url.replace(getBaseUrl(), '')}`, `${timeTaken} seconds`);
    }

    const resCode = response.data?.code;
    const resMsg = response.data?.message;
    const isExpired =
      resCode === 'TOKEN_EXPIRED' ||
      resMsg === 'Not authenticated. Please login again.' ||
      (typeof resMsg === 'string' &&
        (resMsg.includes('TOKEN_EXPIRED') || resMsg.includes('Not authenticated')));

    if (isExpired) {
      const originalRequest = response.config as any;
      if (!originalRequest._retry && !url.includes('/RefreshAccessToken')) {
        originalRequest._retry = true;
        try {
          console.log('Token expired (body level code/message), attempting to refresh access token...');
          const refreshResponse = await refreshAccessTokenInternal();
          const tokenData = refreshResponse.data?.tokens || refreshResponse.data;
          if (refreshResponse && refreshResponse.status !== false && tokenData?.accessToken) {
            const newAccessToken = tokenData.accessToken;
            const newRefreshToken = tokenData.refreshToken;

            (globalThis as any).token = newAccessToken;
            await Storage.saveString(STORAGE_KEYS.TOKEN, newAccessToken);
            if (newRefreshToken) {
              await Storage.saveString(STORAGE_KEYS.REFRESH_TOKEN, newRefreshToken);
            }

            const authState = store.getState().auth;
            if (authState.userDetail) {
              await store.dispatch(
                setAuthDataAction({
                  accessToken: newAccessToken,
                  refreshToken: newRefreshToken || authState.refreshToken || undefined,
                  userDetail: authState.userDetail,
                }) as any
              );
            }

            if (!originalRequest.headers) {
              originalRequest.headers = {};
            }
            originalRequest.headers.Authorization = newAccessToken.startsWith('Bearer ')
              ? newAccessToken
              : `Bearer ${newAccessToken}`;
            return apiClient(originalRequest);
          }
        } catch (refreshErr) {
          console.error('Refresh token failed:', refreshErr);
          await triggerAutoLogout('Session expired. Please login again.');
          return Promise.reject(new Error(resMsg || 'Session expired'));
        }
      }
    }

    return response;
  },
  async (error) => {
    const originalRequest = error.config || {};
    const isRefreshRequest = originalRequest.url?.includes('/api/AppAPI/RefreshAccessToken');
    const isAuthEndpoint =
      originalRequest?.url?.includes('/MobileLogin') ||
      originalRequest?.url?.includes('/VerifyOTP');

    if (error.response?.status === 401 && !isAuthEndpoint) {
      const isAuthenticated = Boolean(store.getState().auth.accessToken);

      if (isAuthenticated && !originalRequest._retry && !isRefreshRequest) {
        originalRequest._retry = true;
        try {
          console.log('Token expired (401), attempting to refresh access token...');
          const refreshResponse = await refreshAccessTokenInternal();
          const tokenData = refreshResponse.data?.tokens || refreshResponse.data;
          if (refreshResponse && refreshResponse.status !== false && tokenData?.accessToken) {
            const newAccessToken = tokenData.accessToken;
            const newRefreshToken = tokenData.refreshToken;

            (globalThis as any).token = newAccessToken;
            await Storage.saveString(STORAGE_KEYS.TOKEN, newAccessToken);
            if (newRefreshToken) {
              await Storage.saveString(STORAGE_KEYS.REFRESH_TOKEN, newRefreshToken);
            }

            const authState = store.getState().auth;
            if (authState.userDetail) {
              await store.dispatch(
                setAuthDataAction({
                  accessToken: newAccessToken,
                  refreshToken: newRefreshToken || authState.refreshToken || undefined,
                  userDetail: authState.userDetail,
                }) as any
              );
            }

            if (!originalRequest.headers) {
              originalRequest.headers = {};
            }
            originalRequest.headers.Authorization = newAccessToken.startsWith('Bearer ')
              ? newAccessToken
              : `Bearer ${newAccessToken}`;
            return apiClient(originalRequest);
          }
        } catch (refreshError) {
          console.error('Refresh token request failed:', refreshError);
          await triggerAutoLogout('Session expired. Please login again.');
          return Promise.reject(error);
        }
      }

      if (isAuthenticated) {
        await triggerAutoLogout('Session expired. Please login again.');
      }
      return Promise.reject(error);
    }

    const message = error.response?.data?.message || error.message || 'An error occurred';
    if (!message.includes('Offline:')) {
      showToast('Error', message, 'error');
    }
    return Promise.reject(error);
  }
);

export default apiClient;
