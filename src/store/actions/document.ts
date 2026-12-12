import axios from 'axios';
import {
  getCurrentUserId,
  getDeviceDetails,
  getLogDetails,
} from '../../services/apiService';
import { Platform } from 'react-native';
import { setAuthDataAction } from './auth';
import { AppDispatch, RootState } from '../store';
import { getBaseUrl } from '../../config/apiConfig';
import Storage, { STORAGE_KEYS } from '../../utils/storage';
import apiClient, { triggerAutoLogout } from '../../api/apiClient';

export interface SaveDocumentParams {
  documentId?: number;
  moduleType?: number;
  documentFile: {
    uri: string;
    name: string;
    type: string;
  };
  userId: number;
  latitude?: string;
  longitude?: string;
}

export interface SaveJIRMobileReq {
  claimSurveyorInvestigatorId: number;
  documentId: number;
  surveyId: number;
}

const refreshAccessTokenForDocument = async () => {
  const refreshToken = (await Storage.get(STORAGE_KEYS.REFRESH_TOKEN)) || '';
  const userId =
    getCurrentUserId() ||
    Number((await Storage.get(STORAGE_KEYS.USER_DATA))?.userId) ||
    0;

  const response = await axios.post(
    `${getBaseUrl()}api/AppAPI/RefreshAccessToken`,
    {
      req: {
        refreshToken,
        claimId: 0,
        platform: 2,
      },
      log: getLogDetails(userId),
    },
    {
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );
  return response.data;
};

export const saveDocumentAction = (params: SaveDocumentParams) => {
  return async (dispatch: AppDispatch, getState: () => RootState): Promise<any> => {
    const { deviceName, deviceModel } = getDeviceDetails();

    const fileUri = params.documentFile.uri;
    const rawName = params.documentFile.name || `file_${Date.now()}`;
    const sanitizedName = rawName.replace(/[^a-zA-Z0-9.\-_]/g, '_');

    let mimeType = params.documentFile.type;
    if (!mimeType || mimeType === 'application/octet-stream') {
      const lowerName = sanitizedName.toLowerCase();
      if (lowerName.endsWith('.pdf')) {
        mimeType = 'application/pdf';
      } else if (lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg')) {
        mimeType = 'image/jpeg';
      } else if (lowerName.endsWith('.png')) {
        mimeType = 'image/png';
      } else if (lowerName.endsWith('.mp4')) {
        mimeType = 'video/mp4';
      }
    }

    const effectiveUserId = getCurrentUserId(params.userId);

    const formData = new FormData();
    formData.append('DocumentId', String(params.documentId ?? 0));
    formData.append('ModuleType', String(params.moduleType ?? 25));
    formData.append('DocumentFile', {
      uri: fileUri,
      name: sanitizedName,
      type: mimeType || 'application/octet-stream',
    } as any);
    formData.append('UserId', String(effectiveUserId));
    formData.append('Platform', Platform.OS === 'android' ? '1' : '2');
    formData.append('DeviceName', deviceName);
    formData.append('DeviceModel', deviceModel);
    formData.append('DevicePlatform', Platform.OS);
    formData.append('Latitude', params.latitude ?? '');
    formData.append('Longitude', params.longitude ?? '');

    const accessToken =
      (globalThis as any).token || (await Storage.get(STORAGE_KEYS.TOKEN));

    const headers: any = {};
    if (accessToken) {
      headers.Authorization = accessToken.startsWith('Bearer ')
        ? accessToken
        : `Bearer ${accessToken}`;
    }

    const url = `${getBaseUrl()}api/Document/SaveDocument`;
    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: formData,
    });

    const responseText = await response.text();
    let resData: any;
    try {
      resData = JSON.parse(responseText);
    } catch {
      resData = { status: response.ok, message: responseText };
    }

    const isTokenExpired =
      resData?.code === 'TOKEN_EXPIRED' ||
      resData?.message === 'Not authenticated. Please login again.' ||
      (typeof resData?.message === 'string' &&
        (resData.message.includes('TOKEN_EXPIRED') ||
          resData.message.includes('Not authenticated')));

    if (isTokenExpired && !(params as any)._isRetry) {
      try {
        const refreshResponse = await refreshAccessTokenForDocument();
        const tokenData = refreshResponse.data?.tokens || refreshResponse.data;
        if (refreshResponse && refreshResponse.status !== false && tokenData?.accessToken) {
          const newAccessToken = tokenData.accessToken;
          const newRefreshToken = tokenData.refreshToken;

          (globalThis as any).token = newAccessToken;
          await Storage.saveString(STORAGE_KEYS.TOKEN, newAccessToken);
          if (newRefreshToken) {
            await Storage.saveString(STORAGE_KEYS.REFRESH_TOKEN, newRefreshToken);
          }

          const auth = getState().auth;
          const detail = auth?.userDetail || {};
          const fullName = `${detail.firstName || ''} ${detail.lastName || ''}`.trim();
          if (auth && fullName && detail.userId) {
            await dispatch(
              setAuthDataAction({
                accessToken: newAccessToken,
                refreshToken: newRefreshToken || auth.refreshToken || undefined,
                userName: fullName,
                userId: detail.userId,
                mobile: detail.mobile || '',
                employeeCode: detail.employeeCode || undefined,
                designation: detail.designation || undefined,
                email: detail.officeEmail || undefined,
                userDetail: detail,
              })
            );
          }

          return dispatch(saveDocumentAction({ ...params, _isRetry: true } as any));
        }
      } catch (refreshErr) {
        console.error('Refresh token failed during SaveDocument:', refreshErr);
        await triggerAutoLogout('Session expired. Please login again.');
        throw new Error('Not authenticated. Please login again.');
      }
    }

    if (!response.ok || isTokenExpired) {
      if (isTokenExpired) {
        await triggerAutoLogout('Session expired. Please login again.');
      }
      throw new Error(resData?.message || `HTTP error! status: ${response.status}`);
    }

    return resData;
  };
};

export const saveJIRMobileAction = (reqData: SaveJIRMobileReq) => {
  return async (): Promise<any> => {
    const response = await apiClient.post('/api/mobile/Survey/SaveJIRMobile', {
      req: reqData,
      log: getLogDetails(),
    });
    return response.data;
  };
};

export const getAllClaimJIRDocumentBySurveyIdAction = (surveyId: number) => {
  return async (): Promise<any> => {
    const response = await apiClient.post(
      '/api/mobile/Survey/GetAllClaimJIRDocumentBySurveyId',
      {
        req: { id: surveyId },
        log: getLogDetails(),
      }
    );
    return response.data;
  };
};
