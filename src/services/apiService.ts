import axios from 'axios';
import { Platform } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import apiClient, { triggerAutoLogout } from '../api/apiClient';
import Storage, { STORAGE_KEYS } from '../utils/storage';
import { getBaseUrl, STATIC_BASE_URL } from '../config/apiConfig';

export { apiClient };

export interface MobileLoginReq {
  mobile: string;
  otp: string;
  idToken: string;
  isMicrosoftLogin: boolean;
}

export interface MobileLoginLog {
  userId: number;
  platform: string;
  deviceName: string;
  deviceModel: string;
  devicePlatform: string;
}

export interface MobileLoginPayload {
  req: MobileLoginReq;
  log: MobileLoginLog;
}

export interface VerifyOTPReq {
  mobileNo: string;
  otp: string;
}

export interface VerifyOTPPayload {
  req: VerifyOTPReq;
  log: MobileLoginLog;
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
  try {
    const { useAuthStore } = require('../store');
    const stateUserId = useAuthStore.getState().userId;
    if (stateUserId && Number(stateUserId) > 0) {
      return Number(stateUserId);
    }
  } catch (e) {
    // ignore
  }
  return 0;
};

export const getLogDetails = (overrideUserId?: number): MobileLoginLog => {
  const { deviceName, deviceModel } = getDeviceDetails();
  const userId = getCurrentUserId(overrideUserId);
  return {
    userId,
    platform: Platform.OS === 'android' ? '1' : '2',
    deviceName,
    deviceModel,
    devicePlatform: Platform.OS,
  };
};

export const loginWithAPI = async (reqData: Partial<MobileLoginReq>) => {
  const payload: MobileLoginPayload = {
    req: {
      mobile: reqData.mobile || '',
      otp: reqData.otp || '',
      idToken: reqData.idToken || '',
      isMicrosoftLogin: reqData.isMicrosoftLogin ?? false,
    },
    log: getLogDetails(),
  };

  const response = await apiClient.post('/api/mobile/App/MobileLogin', payload);
  return response.data;
};

export const requestOTP = async (mobile: string) => {
  const payload: MobileLoginPayload = {
    req: {
      mobile: mobile,
      otp: '', // do not pass anything in otp (empty string)
      idToken: '',
      isMicrosoftLogin: false,
    },
    log: getLogDetails(),
  };

  const response = await apiClient.post('/api/mobile/App/MobileLogin', payload);
  return response.data;
};

export const verifyOTP = async (mobileNo: string, otp: string) => {
  const payload: VerifyOTPPayload = {
    req: {
      mobileNo,
      otp,
    },
    log: getLogDetails(),
  };

  const response = await apiClient.post('/api/mobile/App/VerifyOTP', payload);
  return response.data;
};

export interface SurveyRequestReq {
  skipRecords: string | number;
  takeRecords: string | number;
  isExport: boolean;
  searchTerm: string;
  branchOfficeId: number;
  userId: number;
  status: number;
}

export interface SurveyRequestPayload {
  req: SurveyRequestReq;
  log: MobileLoginLog;
}

export const getSurveyRequests = async (userId: number, status: number) => {
  const payload: SurveyRequestPayload = {
    req: {
      skipRecords: "0",
      takeRecords: "10",
      isExport: true,
      searchTerm: '',
      branchOfficeId: 0,
      userId: userId,
      status: status,
    },
    log: getLogDetails(userId),
  };

  const response = await apiClient.post('/api/mobile/Survey/GetSurveyRequestsByUserAndBranch', payload);


  console.log("sdfljsflsjdfsdlfjsljflsdjf", response.data, payload)
  return response.data;
};

export interface EnumBundleReq {
  role?: boolean;
  userType?: boolean;
  lob?: boolean;
  natureOfJob?: boolean;
  stage?: boolean;
  branchOffice?: boolean;
  segment?: boolean;
  moduleType?: boolean;
  typeOfClaim?: boolean;
  causeOfLoss?: boolean;
  natureOfLoss?: boolean;
  departmentOfPolicy?: boolean;
  company?: boolean;
  customerCategory?: boolean;
  access?: boolean;
  claimSurveyorInvestigatorStatus?: boolean;
  documentCopyType?: boolean;
  documentDataStatus?: boolean;
  claimStageDocumentStatus?: boolean;
  fieldType?: boolean;
  reportType?: boolean;
  invoiceType?: boolean;
  invoiceStatus?: boolean;
  invoiceDocumentStatus?: boolean;
  priceheadType?: boolean;
  taskTitle?: boolean;
  taskType?: boolean;
  taskStatuss?: boolean;
  softCopyStatus?: boolean;
  hardCopyStatus?: boolean;
  reconcililationStatus?: boolean;
  commentType?: boolean;
  commentLevel?: boolean;
  authorizeMaster?: boolean;
  userId?: number;
}

export interface EnumBundlePayload {
  req: EnumBundleReq;
  log: MobileLoginLog;
}

export const getEnumBundle = async (reqData: Partial<EnumBundleReq>) => {
  const payload: EnumBundlePayload = {
    req: {
      role: false,
      userType: false,
      lob: false,
      natureOfJob: false,
      stage: false,
      branchOffice: false,
      segment: false,
      moduleType: false,
      typeOfClaim: false,
      causeOfLoss: false,
      natureOfLoss: false,
      departmentOfPolicy: false,
      company: false,
      customerCategory: false,
      access: false,
      claimSurveyorInvestigatorStatus: false,
      documentCopyType: false,
      documentDataStatus: false,
      claimStageDocumentStatus: false,
      fieldType: false,
      reportType: false,
      invoiceType: false,
      invoiceStatus: false,
      invoiceDocumentStatus: false,
      priceheadType: false,
      taskTitle: false,
      taskType: false,
      taskStatuss: false,
      softCopyStatus: false,
      hardCopyStatus: false,
      reconcililationStatus: false,
      commentType: false,
      commentLevel: false,
      authorizeMaster: false,
      ...reqData,
    },
    log: getLogDetails(reqData?.userId),
  };

  const response = await apiClient.post('/api/Bundle/GetEnumBundle', payload);
  return response.data;
};

export interface SurveyAcceptRejectReq {
  claimSurveyorInvestigatorId: number;
  userId: number;
  status: number;
  reason: string;
}

export interface SurveyAcceptRejectPayload {
  req: SurveyAcceptRejectReq;
  log: MobileLoginLog;
}

export const surveyAcceptReject = async (reqData: SurveyAcceptRejectReq) => {
  const payload: SurveyAcceptRejectPayload = {
    req: reqData,
    log: getLogDetails(reqData.userId),
  };

  const response = await apiClient.post('/api/mobile/Survey/SurveyAcceptReject', payload);
  return response.data;
};

export interface StartSurveyReq {
  surveyId: number;
  claimSurveyorInvestigatorId: number;
  date: string;
  remark: string;
}

export interface StartSurveyPayload {
  req: StartSurveyReq;
  log: MobileLoginLog;
}

export const startSurvey = async (reqData: StartSurveyReq) => {
  const payload: StartSurveyPayload = {
    req: reqData,
    log: getLogDetails(),
  };

  const response = await apiClient.post('/api/mobile/Survey/StartSurvey', payload);
  return response.data;
};

export interface SurveyorInvestigatorIdReq {
  id: number;
}

export interface SurveyorInvestigatorIdPayload {
  req: SurveyorInvestigatorIdReq;
  log: MobileLoginLog;
}

export const getSurveysByInvestigatorId = async (id: number) => {
  const payload: SurveyorInvestigatorIdPayload = {
    req: {
      id,
    },
    log: getLogDetails(),
  };

  const response = await apiClient.post('/api/mobile/Survey/GetSurveysbySurveyorInvestigatorId', payload);
  return response.data;
};

export const endSurvey = async (reqData: StartSurveyReq) => {
  const payload: StartSurveyPayload = {
    req: reqData,
    log: getLogDetails(),
  };

  const response = await apiClient.post('/api/mobile/Survey/EndSurvey', payload);
  return response.data;
};

// ─── Save Document (Multipart/Form-Data Upload) ────────────────────────────────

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

export const saveDocument = async (params: SaveDocumentParams): Promise<any> => {
  const { deviceName, deviceModel } = getDeviceDetails();

  let fileUri = params.documentFile.uri;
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

  const accessToken = (globalThis as any).token || (await Storage.get(STORAGE_KEYS.TOKEN));
  const authToken = accessToken;
  const token = accessToken || authToken;

  const headers: any = {};
  if (token) {
    headers['Authorization'] = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
  }

  try {
    const url = `${getBaseUrl()}api/Document/SaveDocument`;
    console.log('=== SaveDocument Fetch Debug ===');
    console.log('URL:', url);
    console.log('Headers:', JSON.stringify(headers));

    const response = await fetch(url, {
      method: 'POST',
      headers,
      body: formData,
    });

    const responseText = await response.text();
    console.log('SaveDocument raw response:', responseText);

    let resData;
    try {
      resData = JSON.parse(responseText);
    } catch (e) {
      resData = { status: response.ok, message: responseText };
    }

    const isTokenExpired = resData?.code === 'TOKEN_EXPIRED' ||
      resData?.message === 'Not authenticated. Please login again.' ||
      (typeof resData?.message === 'string' && (resData.message.includes('TOKEN_EXPIRED') || resData.message.includes('Not authenticated')));

    if (isTokenExpired && !(params as any)._isRetry) {
      console.log('SaveDocument detected TOKEN_EXPIRED. Attempting token refresh...');
      try {
        const refreshResponse = await refreshAccessToken();
        const tokenData = refreshResponse.data?.tokens || refreshResponse.data;
        if (refreshResponse && refreshResponse.status !== false && tokenData?.accessToken) {
          const newAccessToken = tokenData.accessToken;
          const newRefreshToken = tokenData.refreshToken;

          (globalThis as any).token = newAccessToken;
          await Storage.saveString(STORAGE_KEYS.TOKEN, newAccessToken);
          if (newRefreshToken) {
            await Storage.saveString(STORAGE_KEYS.REFRESH_TOKEN, newRefreshToken);
          }

          try {
            const { useAuthStore } = require('../store');
            const authStore = useAuthStore.getState();
            if (authStore && authStore.setAuthData && authStore.userName && authStore.userId) {
              await authStore.setAuthData({
                accessToken: newAccessToken,
                refreshToken: newRefreshToken || authStore.refreshToken || undefined,
                userName: authStore.userName,
                userId: authStore.userId,
                mobile: authStore.mobile,
                employeeCode: authStore.employeeCode,
                designation: authStore.designation,
                email: authStore.email,
                userDetail: authStore.userDetail,
              });
            }
          } catch (e) { }

          console.log('Retrying SaveDocument with refreshed access token...');
          return saveDocument({ ...params, _isRetry: true } as any);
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
  } catch (error: any) {
    console.log('=== SaveDocument Fetch Error ===');
    console.log('Error message:', error.message);
    throw error;
  }
};

// ─── Save JIR Mobile ────────────────────────────────────────────────────────────

export interface SaveJIRMobileReq {
  claimSurveyorInvestigatorId: number;
  documentId: number;
  surveyId: number;
}

export interface SaveJIRMobilePayload {
  req: SaveJIRMobileReq;
  log: MobileLoginLog;
}

export const saveJIRMobile = async (reqData: SaveJIRMobileReq) => {
  const payload: SaveJIRMobilePayload = {
    req: reqData,
    log: getLogDetails(),
  };

  const response = await apiClient.post('/api/mobile/Survey/SaveJIRMobile', payload);
  return response.data;
};

// ─── Get All Claim JIR Document By Survey Id ────────────────────────────────────

export const getAllClaimJIRDocumentBySurveyId = async (surveyId: number) => {
  const payload: SurveyorInvestigatorIdPayload = {
    req: {
      id: surveyId,
    },
    log: getLogDetails(),
  };

  const response = await apiClient.post('/api/mobile/Survey/GetAllClaimJIRDocumentBySurveyId', payload);
  return response.data;
};

// ─── Refresh Access Token ───────────────────────────────────────────────────────

export interface RefreshAccessTokenReq {
  refreshToken: string;
  claimId: number;
  platform: number;
}

export interface RefreshAccessTokenPayload {
  req: RefreshAccessTokenReq;
  log: MobileLoginLog;
}

export const refreshAccessToken = async () => {
  const refreshToken = (await Storage.get(STORAGE_KEYS.REFRESH_TOKEN)) || '';
  const userData = await Storage.get(STORAGE_KEYS.USER_DATA);
  const userId = Number(userData?.userId) || getCurrentUserId() || 0;

  const payload: RefreshAccessTokenPayload = {
    req: {
      refreshToken: refreshToken,
      claimId: 0,
      platform: 2,
    },
    log: getLogDetails(userId),
  };

  // Use a separate axios instance or direct call to avoid response interceptor loop
  const response = await axios.post(`${getBaseUrl()}api/AppAPI/RefreshAccessToken`, payload, {
    headers: {
      'Content-Type': 'application/json',
    },
  });
  return response.data;
};

export const checkApkVersion = async (platform: number, version: string | number, userId: number = 0) => {
  const payload = {
    req: {
      platform,
      version
    },
    log: getLogDetails(userId)
  };
  const response = await apiClient.post('api/mobile/App/ApkVersionCheck', payload, {
    baseURL: STATIC_BASE_URL,
  });
  return response.data;
};

export const fetchProjectSettings = async (userId: number = 0) => {
  const effectiveUserId = getCurrentUserId(userId);
  const { deviceName, deviceModel } = getDeviceDetails();
  const payload = {
    userId: effectiveUserId,
    platform: Platform.OS,
    deviceName,
    deviceModel,
    devicePlatform: Platform.OS,
  };
  const response = await apiClient.post('/api/mobile/App/ProjectSettings', payload);
  return response.data;
};

// ─── Meeting APIs ─────────────────────────────────────────────────────────────

export const getMeetingListByClaimIdMobile = async (claimId: number) => {
  const userId = getCurrentUserId();
  const payload = {
    req: {
      id: claimId,
      userId: userId,
    },
    log: getLogDetails(userId),
  };
  const response = await apiClient.post('/api/Meeting/GetMeetingListByClaimIdMobile', payload);
  return response.data;
};

export const getMeetingToken = async (meetingUrl: string) => {
  const payload = {
    req: {
      meetingUrl: meetingUrl,
    },
    log: getLogDetails(),
  };
  const response = await apiClient.post('/api/Meeting/GetMeetingToken', payload);
  return response.data;
};

export const saveMeetingDocument = async (reqData: { documentId: number; documentType: number; meetingId: string | number }) => {
  const payload = {
    req: reqData,
    log: getLogDetails(),
  };
  const response = await apiClient.post('/api/Meeting/SaveMeetingDocument', payload);
  return response.data;
};

export const meetingEnd = async (reqData: { meetingId: string | number; email: string }) => {
  const payload = {
    req: reqData,
    log: getLogDetails(),
  };
  const response = await apiClient.post('/api/Meeting/MeetingEnd', payload);
  return response.data;
};

export const getMeetingById = async (meetingId: number) => {
  const userId = getCurrentUserId();
  const payload = {
    req: {
      id: meetingId,
      userId: userId,
    },
    log: getLogDetails(userId),
  };
  const response = await apiClient.post('/api/Meeting/GetMeetingById', payload);
  return response.data;
};
