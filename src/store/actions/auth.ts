import {
  LOG_IN,
  SET_AUTH_DATA,
  LOG_OUT,
  FORCE_UPDATE,
} from '../reducers/auth';
import { AppDispatch } from '../store';
import { Platform } from 'react-native';
import { showToast } from './toast';
import apiClient from '../../api/apiClient';
import DeviceInfo from 'react-native-device-info';
import { setBaseUrl } from '../../config/apiConfig';
import { getLogDetails } from '../../services/apiService';
import Storage, { STORAGE_KEYS } from '../../utils/storage';
import { replace, reset, resetArray } from '../../navigation/navigationUtils';
import { registerInitialLogin, clearBiometricState, checkBiometricAvailability, isBiometricEnabled, promptBiometricAuthResult } from '../../services/biometricService';

const extractUserFromResponse = (res: any) => {
  const token: string | undefined =
    res?.data?.tokens?.accessToken ||
    res?.token ||
    res?.data?.token ||
    undefined;

  const userDetail = res?.data?.userDetail || null;
  const first = userDetail?.firstName || '';
  const last = userDetail?.lastName || '';
  const userName =
    `${first} ${last}`.trim() ||
    res?.userName ||
    res?.data?.userName ||
    res?.data?.name ||
    '';

  return {
    accessToken: token,
    refreshToken: res?.data?.tokens?.refreshToken || undefined,
    userName,
    mobile: userDetail?.mobile || '',
    userDetail: userDetail || (userName ? { firstName: userName, userId: res?.userId || res?.data?.userId || 0 } : null),
  };
};

export const sendOtpAction = (
  mobile: string,
  setLoading?: (loading: boolean) => void,
  onSuccess?: () => void
) => {
  return async (dispatch: AppDispatch) => {
    setLoading?.(true);
    try {
      const response = await apiClient.post('/api/mobile/App/MobileLogin', {
        req: {
          mobile,
          otp: '',
          idToken: '',
          isMicrosoftLogin: false,
        },
        log: getLogDetails(),
      });

      const res = response.data;
      if (res && res.status === false) {
        showToast('Failed to Send OTP', res.message || 'Please enter a valid registered mobile number.', 'error');
        return;
      }

      showToast('Success', res?.message || 'OTP Sent Successfully', 'success');
      onSuccess?.();
    } catch (error: any) {
      const errMsg = error?.response?.data?.message || error?.message || 'Failed to send OTP. Please try again.';
      showToast('Error', errMsg, 'error');
    } finally {
      setLoading?.(false);
    }
  };
};

export const verifyOtpAction = (
  mobileNo: string,
  otp: string,
  setLoading?: (loading: boolean) => void,
) => {
  return async (dispatch: AppDispatch) => {
    setLoading?.(true);
    try {
      const response = await apiClient.post('/api/mobile/App/VerifyOTP', {
        req: { mobileNo, otp },
        log: getLogDetails(),
      });

      const res = response.data;
      if (res && res.status === false) {
        showToast('Verification Failed', res.message || 'Failed to verify OTP.', 'error');
        return;
      }

      const authData = extractUserFromResponse(res);
      if (!authData.accessToken) {
        showToast('Verification Failed', 'Invalid response from server.', 'error');
        return;
      }

      await dispatch(
        setAuthDataAction({
          accessToken: authData.accessToken,
          refreshToken: authData.refreshToken,
          userDetail: {
            ...authData.userDetail,
            mobile: mobileNo || authData.mobile,
          },
        }) as any
      );
      await registerInitialLogin(authData.userName, mobileNo || authData.mobile);

      showToast(`Welcome${authData.userName ? `, ${authData.userName}` : ''}!`, undefined, 'success');
      resetArray([{ name: "MainTabs", }])
    } catch (error: any) {
      const errMsg = error?.response?.data?.message || error?.message || 'Failed to verify OTP. Please try again.';
      showToast('Verification Failed', errMsg, 'error');
    } finally {
      setLoading?.(false);
    }
  };
};

export const microsoftLoginAction = (
  idToken: string,
  setLoading?: (loading: boolean) => void,
  onSuccess?: () => void
) => {
  return async (dispatch: AppDispatch) => {
    setLoading?.(true);
    try {
      const response = await apiClient.post('/api/mobile/App/MobileLogin', {
        req: {
          mobile: '',
          otp: '',
          idToken,
          isMicrosoftLogin: true,
        },
        log: getLogDetails(),
      });

      const res = response.data;
      if (res && res.status === false) {
        showToast('Login Failed', res.message || 'User not found or unauthorized.', 'error');
        return;
      }

      const authData = extractUserFromResponse(res);
      if (!authData.accessToken) {
        showToast('Login Failed', 'Invalid response from server.', 'error');
        return;
      }

      await dispatch(
        setAuthDataAction({
          accessToken: authData.accessToken,
          refreshToken: authData.refreshToken,
          userDetail: authData.userDetail,
        }) as any
      );
      await registerInitialLogin(authData.userName, authData.mobile);

      showToast('Login Successful', `Welcome${authData.userName ? `, ${authData.userName}` : ''}!`, 'success');
      onSuccess?.();
    } catch (error: any) {
      const errMsg = error?.response?.data?.message || error?.message || 'Failed to login with Microsoft.';
      showToast('Login Failed', errMsg, 'error');
    } finally {
      setLoading?.(false);
    }
  };
};

export const loginAction = (name: string, token?: string, userId?: number) => {
  return async (dispatch: AppDispatch) => {
    try {
      if (token) {
        (globalThis as any).token = token;
        await Storage.saveString(STORAGE_KEYS.TOKEN, token);
      }
      await Storage.save(STORAGE_KEYS.USER_DATA, { userName: name, userId });
    } catch (e) {
      console.error('Failed to save login auth details', e);
    }
    dispatch({
      type: LOG_IN,
      payload: { userName: name, token, userId },
    });
  };
};

export const setAuthDataAction = (params: {
  accessToken: string;
  refreshToken?: string;
  userDetail?: any;
  userName?: string;
  userId?: number;
  mobile?: string;
  employeeCode?: string;
  designation?: string;
  email?: string;
}) => {
  return async (dispatch: AppDispatch) => {
    const userDetail = params.userDetail || {
      userId: params.userId || 0,
      firstName: params.userName || '',
      mobile: params.mobile || '',
      employeeCode: params.employeeCode || null,
      designation: params.designation || null,
      officeEmail: params.email || null,
    };

    try {
      (globalThis as any).userId = userDetail.userId;
      (globalThis as any).token = params.accessToken;

      await Storage.saveString(STORAGE_KEYS.TOKEN, params.accessToken);
      if (params.refreshToken) {
        await Storage.saveString(STORAGE_KEYS.REFRESH_TOKEN, params.refreshToken);
      }
      await Storage.save(STORAGE_KEYS.USER_DATA, userDetail);
    } catch (e) {
      console.error('Failed to save auth data', e);
    }

    dispatch({
      type: SET_AUTH_DATA,
      payload: {
        accessToken: params.accessToken,
        refreshToken: params.refreshToken || null,
        userDetail,
      },
    });
  };
};

export const logoutAction = () => {
  return async (dispatch: AppDispatch) => {
    try {
      (globalThis as any).userId = 0;
      (globalThis as any).token = null;
      await Storage.clearAll();
      await clearBiometricState();
    } catch (e) {
      console.error('Failed to clear auth details', e);
    }

    dispatch({ type: LOG_OUT });

    reset('Login');
  };
};


export const checkApkVersion = (userId: number = 0) => {
  return async (dispatch: AppDispatch) => {
    const platformId = Platform.OS === 'android' ? 1 : 2;
    const currentVersion = Platform.OS === 'android' ? DeviceInfo.getBuildNumber() : DeviceInfo.getBuildNumber();
    const payload = {
      req: {
        platform: platformId,
        version: currentVersion
      },
      log: getLogDetails(userId)
    };
    const response = await apiClient.post('api/mobile/App/ApkVersionCheck', payload);
    if (response.data) {
      dispatch({ type: FORCE_UPDATE, payload: response.data });
      if (response.data.status) {
        setBaseUrl(response?.data?.data)

        if (!userId) {
          setTimeout(() => { replace('Onboarding') }, 1000);
        } else {
          try {
            const { available } = await checkBiometricAvailability();
            const biometricOn = await isBiometricEnabled();
            if (available && biometricOn) {
              while (true) {
                const res = await promptBiometricAuthResult();
                if (res.success) {
                  replace('MainTabs');
                  break;
                }
                if (!res.cancelled) {
                  replace('Login');
                  break;
                }
                await new Promise<void>((resolve) => setTimeout(resolve, 300));
              }
            } else {
              replace('MainTabs');
            }
          } catch (e) { replace('MainTabs') }
        }
        return response.data;
      }
    }
  };
}