import { create } from 'zustand';
import { Assignment, AssignmentStatus } from '../types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getSurveyRequests, getEnumBundle, surveyAcceptReject, startSurvey, getSurveysByInvestigatorId, endSurvey, fetchProjectSettings as fetchProjectSettingsApi } from '../services/apiService';
import { Platform } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { STATIC_BASE_URL } from '../config/apiConfig';

// Utility to format ISO date strings dynamically to a human-readable format without timezone shifting
function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return '';

  // Try to parse using regex to extract components literally (avoiding timezone conversions)
  // Match YYYY-MM-DD and optionally THH:mm:ss or HH:mm:ss
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})(?:T|\s)(\d{2}):(\d{2}):(\d{2})/);

  if (match) {
    const year = parseInt(match[1], 10);
    const monthIndex = parseInt(match[2], 10) - 1;
    const day = parseInt(match[3], 10);
    const hours24 = parseInt(match[4], 10);
    const minutes = match[5];
    const seconds = parseInt(match[6], 10);

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthStr = months[monthIndex] || '';

    // If time is 00:00:00 (midnight), just show the date component
    if (hours24 === 0 && parseInt(minutes, 10) === 0 && seconds === 0) {
      return `${day} ${monthStr} ${year}`;
    }

    const ampm = hours24 >= 12 ? 'pm' : 'am';
    let hours12 = hours24 % 12;
    hours12 = hours12 ? hours12 : 12;

    return `${day} ${monthStr} ${year} | ${hours12}:${minutes} ${ampm}`;
  }

  // Fallback to match only YYYY-MM-DD
  const dateOnlyMatch = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (dateOnlyMatch) {
    const year = parseInt(dateOnlyMatch[1], 10);
    const monthIndex = parseInt(dateOnlyMatch[2], 10) - 1;
    const day = parseInt(dateOnlyMatch[3], 10);

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthStr = months[monthIndex] || '';

    return `${day} ${monthStr} ${year}`;
  }

  // Final fallback to Date parser if the formats above didn't match
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthStr = months[d.getMonth()];
  const day = d.getDate();
  const year = d.getFullYear();
  let hours = d.getHours();
  const minutes = d.getMinutes().toString().padStart(2, '0');
  const seconds = d.getSeconds();

  if (hours === 0 && minutes === '00' && seconds === 0) {
    return `${day} ${monthStr} ${year}`;
  }

  const ampm = hours >= 12 ? 'pm' : 'am';
  hours = hours % 12;
  hours = hours ? hours : 12;
  return `${day} ${monthStr} ${year} | ${hours}:${minutes} ${ampm}`;
}

// ─── Auth Store ────────────────────────────────────────────────────────────────
interface AuthState {
  isAuthenticated: boolean;
  mobile: string;
  userName: string;
  userAvatar: string | null;
  token: string | null; // For backward compatibility
  accessToken: string | null;
  refreshToken: string | null;
  userId: number | null;
  employeeCode: string | null;
  designation: string | null;
  email: string | null;
  userDetail: any | null;
  setMobile: (mobile: string) => void;
  login: (name: string, token?: string, userId?: number) => Promise<void>;
  setAuthData: (params: {
    accessToken: string;
    refreshToken?: string;
    userName: string;
    userId: number;
    mobile?: string;
    employeeCode?: string;
    designation?: string;
    email?: string;
    userDetail?: any;
  }) => Promise<void>;
  initializeAuth: () => Promise<boolean>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  mobile: '',
  userName: '',
  userAvatar: null,
  token: null,
  accessToken: null,
  refreshToken: null,
  userId: null,
  employeeCode: null,
  designation: null,
  email: null,
  userDetail: null,
  setMobile: (mobile) => set({ mobile }),
  login: async (name, token, userId) => {
    try {
      if (token) {
        await AsyncStorage.setItem('auth_token', token);
        await AsyncStorage.setItem('auth_access_token', token);
      }
      await AsyncStorage.setItem('auth_user_name', name);
      if (userId) await AsyncStorage.setItem('auth_user_id', String(userId));
    } catch (e) {
      console.error('Failed to save login auth details', e);
    }
    set({
      isAuthenticated: true,
      userName: name,
      token: token || null,
      accessToken: token || null,
      userId: userId || null,
    });
  },
  setAuthData: async (params) => {
    try {
      const promises: Promise<void>[] = [
        AsyncStorage.setItem('auth_token', params.accessToken),
        AsyncStorage.setItem('auth_access_token', params.accessToken),
        AsyncStorage.setItem('auth_user_name', params.userName),
        AsyncStorage.setItem('auth_user_id', String(params.userId)),
      ];
      if (params.refreshToken) promises.push(AsyncStorage.setItem('auth_refresh_token', params.refreshToken));
      if (params.mobile) promises.push(AsyncStorage.setItem('auth_mobile', params.mobile));
      if (params.employeeCode) promises.push(AsyncStorage.setItem('auth_employee_code', params.employeeCode));
      if (params.designation) promises.push(AsyncStorage.setItem('auth_designation', params.designation));
      if (params.email) promises.push(AsyncStorage.setItem('auth_email', params.email));
      if (params.userDetail) promises.push(AsyncStorage.setItem('auth_user_detail', JSON.stringify(params.userDetail)));

      await Promise.all(promises);
    } catch (e) {
      console.error('Failed to save auth data', e);
    }

    set({
      isAuthenticated: true,
      token: params.accessToken,
      accessToken: params.accessToken,
      refreshToken: params.refreshToken || null,
      userName: params.userName,
      userId: params.userId,
      mobile: params.mobile || '',
      employeeCode: params.employeeCode || null,
      designation: params.designation || null,
      email: params.email || null,
      userDetail: params.userDetail || null,
    });
  },
  initializeAuth: async () => {
    try {
      const token = await AsyncStorage.getItem('auth_access_token') || await AsyncStorage.getItem('auth_token');
      if (token) {
        const name = await AsyncStorage.getItem('auth_user_name');
        const refreshToken = await AsyncStorage.getItem('auth_refresh_token');
        const userIdStr = await AsyncStorage.getItem('auth_user_id');
        const mobile = await AsyncStorage.getItem('auth_mobile');
        const employeeCode = await AsyncStorage.getItem('auth_employee_code');
        const designation = await AsyncStorage.getItem('auth_designation');
        const email = await AsyncStorage.getItem('auth_email');
        const userDetailStr = await AsyncStorage.getItem('auth_user_detail');

        set({
          isAuthenticated: true,
          token,
          accessToken: token,
          refreshToken,
          userName: name || '',
          userId: userIdStr ? parseInt(userIdStr, 10) : null,
          mobile: mobile || '',
          employeeCode,
          designation,
          email,
          userDetail: userDetailStr ? JSON.parse(userDetailStr) : null,
        });
        return true;
      }
    } catch (e) {
      console.error('Failed to load auth state', e);
    }
    return false;
  },
  logout: async () => {
    try {
      const keys = [
        'auth_token',
        'auth_access_token',
        'auth_refresh_token',
        'auth_user_name',
        'auth_user_id',
        'auth_mobile',
        'auth_employee_code',
        'auth_designation',
        'auth_email',
        'auth_user_detail'
      ];
      await Promise.all(keys.map(k => AsyncStorage.removeItem(k)));
    } catch (e) {
      console.error('Failed to clear auth details', e);
    }
    set({
      isAuthenticated: false,
      token: null,
      accessToken: null,
      refreshToken: null,
      mobile: '',
      userName: '',
      userId: null,
      employeeCode: null,
      designation: null,
      email: null,
      userDetail: null,
    });
    try {
      const { navigationRef } = require('../navigation/AppNavigator');
      if (navigationRef && navigationRef.isReady()) {
        navigationRef.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        });
      }
    } catch (navError) {
      console.error('Failed to redirect navigation on logout:', navError);
    }
  },
}));

// ─── Assignment Store ──────────────────────────────────────────────────────────
interface AssignmentState {
  assignments: Assignment[];
  thisMonthCount: number;
  totalCount: number;
  statusEnumMap: { [name: string]: number };
  currentStatusFilter: number | number[] | null;
  isSurveyorApprovalRequired: boolean;
  fetchProjectSettings: (userId?: number) => Promise<void>;
  fetchSurveyRequests: (userId: number, status: number | number[]) => Promise<void>;
  fetchStatusEnums: () => Promise<void>;
  acceptAssignment: (userId: number, investigatorId: number) => Promise<boolean>;
  rejectAssignment: (userId: number, investigatorId: number, reason: string) => Promise<boolean>;
  setInProgress: (id: string) => Promise<string | null>;
  completeAssignment: (id: string) => Promise<string | null>;
  fetchSurveyDetails: (id: string) => Promise<void>;
  endSurveyAction: (id: string, remark: string) => Promise<string | null>;
  loadCachedAssignments: () => Promise<void>;
}

const MOCK_ASSIGNMENTS: Assignment[] = [

];

const checkInternetConnection = async (): Promise<boolean> => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const version = Platform.OS === 'android' ? DeviceInfo.getBuildNumber() : DeviceInfo.getBuildNumber();
    const userId = useAuthStore.getState().userId || 0;
    const response = await fetch(`${STATIC_BASE_URL}api/mobile/App/ApkVersionCheck`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        req: { platform: Platform.OS === 'android' ? 1 : 2, version },
        log: {
          userId,
          platform: Platform.OS === 'android' ? '1' : '2',
          deviceName: Platform.OS === 'android' ? 'Android Device' : 'iOS Device',
          deviceModel: Platform.OS === 'android' ? 'Android Model' : 'iOS Model',
          devicePlatform: Platform.OS,
        },
      }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response.status === 200 || response.ok;
  } catch (error) {
    return false;
  }
};

export const useAssignmentStore = create<AssignmentState>((set) => ({
  assignments: MOCK_ASSIGNMENTS,
  thisMonthCount: 0,
  totalCount: 0,
  statusEnumMap: {},
  currentStatusFilter: null,
  isSurveyorApprovalRequired: true,
  fetchProjectSettings: async (userId = 0) => {
    try {
      const res = await fetchProjectSettingsApi(userId);
      if (res && res.status && res.data) {
        const isRequired = typeof res.data.isSurveyorApprovalRequired === 'boolean'
          ? res.data.isSurveyorApprovalRequired
          : true;
        set({ isSurveyorApprovalRequired: isRequired });
      }
    } catch (e) {
      console.error('Failed to fetch project settings:', e);
    }
  },
  fetchStatusEnums: async () => {
    try {
      const res = await getEnumBundle({ claimSurveyorInvestigatorStatus: true });
      if (res && res.status && res.data) {
        const list = res.data["Claim Surveyor Investigator Status"] || [];
        const map: { [name: string]: number } = {};
        list.forEach((item: any) => {
          if (item.name && item.id) {
            map[item.name] = item.id;
          }
        });
        set({ statusEnumMap: map });
      }
    } catch (e) {
      console.error('Failed to fetch status enums', e);
    }
  },
  loadCachedAssignments: async () => {
    try {
      const state = useAssignmentStore.getState();
      const filter = state.currentStatusFilter || [5, 3, 1];
      const cacheKey = `@cached_assignments_${Array.isArray(filter) ? filter.join('_') : filter}`;
      const cached = await AsyncStorage.getItem(cacheKey);
      if (cached) {
        const assignments = JSON.parse(cached);
        set({
          assignments,
          thisMonthCount: assignments.length,
          totalCount: assignments.length,
        });
      }
    } catch (e) {
      console.error('Failed to load cached assignments:', e);
    }
  },
  fetchSurveyRequests: async (userId, status) => {
    set({ currentStatusFilter: status });
    const cacheKey = `@cached_assignments_${Array.isArray(status) ? status.join('_') : status}`;

    // 1. Instantly load old cached data from storage so user sees it right away
    try {
      const cached = await AsyncStorage.getItem(cacheKey);
      if (cached && useAssignmentStore.getState().assignments.length === 0) {
        const parsed = JSON.parse(cached);
        set({
          assignments: parsed,
          thisMonthCount: parsed.length,
          totalCount: parsed.length,
        });
      }
    } catch (cacheErr) {
      console.error('Failed to load cached assignments from storage', cacheErr);
    }

    // 2. If offline, do NOT make the API calls, just keep and show the loaded cached data
    const isOnline = await checkInternetConnection();
    if (!isOnline) {
      console.log('Device is offline. Showing offline cached data for key:', cacheKey);
      return;
    }

    try {
      // Lazy load status enum mappings if not already done
      const state = useAssignmentStore.getState();
      let enumMap = state.statusEnumMap;
      if (Object.keys(enumMap).length === 0) {
        await state.fetchStatusEnums();
        enumMap = useAssignmentStore.getState().statusEnumMap;
      }

      const pendingId = enumMap["Appoinment Sent"] || 1;
      const completedId = enumMap["Completed"] || 2;
      const inProgressId = enumMap["InProgress"] || 3;
      const acceptedId = enumMap["Accepted"] || 5;
      const rejectedId = enumMap["Rejected"] || 6;

      let rawData: any[] = [];
      let firstResponse: any = null;

      if (Array.isArray(status)) {
        const responses = await Promise.all(status.map(s => getSurveyRequests(userId, s)));
        responses.forEach((res) => {
          if (res && res.status && Array.isArray(res.data)) {
            rawData = [...rawData, ...res.data];
            if (!firstResponse) {
              firstResponse = res;
            }
          }
        });
      } else {
        const res = await getSurveyRequests(userId, status);
        if (res && res.status && Array.isArray(res.data)) {
          rawData = res.data;
          firstResponse = res;
        }
      }

      if (rawData.length > 0 || (firstResponse && firstResponse.status)) {
        let mapped = rawData.map((s: any): Assignment => {
          let assignmentStatus: AssignmentStatus = 'pending';
          const startDt = s.surveyStartDateTime || s.surveyStartDatetime || s.surveyStartedDate || null;
          const endDt = s.surveyEndDateTime || s.surveyEndDatetime || s.surveyCompletedDate || null;

          if (s.surveyRequestStatus === pendingId) {
            assignmentStatus = 'pending';
          } else if (s.surveyRequestStatus === acceptedId) {
            assignmentStatus = 'accepted';
          } else if (s.surveyRequestStatus === inProgressId) {
            assignmentStatus = 'in_progress';
          } else if (s.surveyRequestStatus === completedId) {
            assignmentStatus = 'completed';
          } else if (s.surveyRequestStatus === rejectedId) {
            assignmentStatus = 'rejected';
          }

          if (startDt && !endDt && assignmentStatus !== 'completed' && assignmentStatus !== 'rejected') {
            assignmentStatus = 'in_progress';
          }

          return {
            id: String(s.claimSurveyorInvestigatorId || s.claimId),
            grNo: s.grno || '',
            type: s.lobName || 'Survey',
            description: s.customerOfficeName ? `Customer: ${s.customerOfficeName}` : (s.claimTypeName || 'Claim Survey'),
            location: s.claimSiteCityName || s.claimSiteAddress || 'Unknown Location',
            date: formatDateTime(s.assignedDate),
            status: assignmentStatus,
            timeLeft: s.surveyRequestStatus === pendingId ? '53 min left' : undefined,
            insuredName: s.insuredOfficeName || undefined,
            insuredPhone: s.claimSitePersonMobile || undefined,
            insuredEmail: s.claimSitePersonEmail || undefined,
            insuredAddress: s.claimSiteAddress || undefined,
            incidentAddress: s.claimSiteAddress || undefined,
            incidentDate: formatDateTime(s.surveyDate) || undefined,
            contactName: s.claimSitePersonName || undefined,
            contactPhone: s.claimSitePersonMobile || undefined,
            surveyId: s.surveyId || undefined,
            claimId: s.claimId || undefined,
            surveyStartDateTime: startDt,
            surveyEndDateTime: endDt,
            rawStartDateTime: startDt || undefined,
          };
        });

        // Sort: accepted first, then pending/Appoinment Sent
        if (Array.isArray(status)) {
          mapped.sort((a, b) => {
            if (a.status === 'accepted' && b.status !== 'accepted') return -1;
            if (a.status !== 'accepted' && b.status === 'accepted') return 1;
            return 0;
          });
        }

        const totalCount = rawData[0]?.total_Count || rawData.length;

        set({
          assignments: mapped,
          totalCount: totalCount,
          thisMonthCount: mapped.length,
        });

        // Save new data to cache
        await AsyncStorage.setItem(cacheKey, JSON.stringify(mapped));
      } else {
        set({
          assignments: [],
          totalCount: 0,
          thisMonthCount: 0,
        });
        await AsyncStorage.removeItem(cacheKey);
      }
    } catch (e) {
      console.error('Failed to fetch survey requests', e);
    }
  },
  acceptAssignment: async (userId, investigatorId) => {
    try {
      const state = useAssignmentStore.getState();
      let enumMap = state.statusEnumMap;
      if (Object.keys(enumMap).length === 0) {
        await state.fetchStatusEnums();
        enumMap = useAssignmentStore.getState().statusEnumMap;
      }

      // Read status ID dynamically from enum bundle
      const statusId = enumMap["Accepted"] || 5;

      const res = await surveyAcceptReject({
        claimSurveyorInvestigatorId: investigatorId,
        userId: userId,
        status: statusId,
        reason: "",
      });

      if (res && res.status) {
        set((state) => ({
          assignments: state.assignments.map((a) =>
            a.id === String(investigatorId) ? { ...a, status: 'accepted' as const } : a,
          ),
        }));
        await AsyncStorage.setItem('@cached_assignments', JSON.stringify(useAssignmentStore.getState().assignments));
        return true;
      } else {
        console.error('Failed to accept survey:', res?.message);
        return false;
      }
    } catch (e) {
      console.error('Error accepting survey:', e);
      return false;
    }
  },
  setInProgress: async (id) => {
    try {
      const state = useAssignmentStore.getState();
      const assignment = state.assignments.find((a) => a.id === id);
      const activeSurveyId = assignment?.surveyId || 0;
      const res = await startSurvey({
        surveyId: activeSurveyId,
        claimSurveyorInvestigatorId: Number(id),
        date: new Date().toISOString(),
        remark: "",
      });
      if (res && res.status) {
        let returnedSurveyId = activeSurveyId;
        if (res.data) {
          if (typeof res.data === 'number') {
            returnedSurveyId = res.data;
          } else if (typeof res.data === 'object') {
            returnedSurveyId = res.data.surveyId || res.data.id || activeSurveyId;
          }
        }
        set((state) => ({
          assignments: state.assignments.map((a) =>
            a.id === id
              ? {
                ...a,
                status: 'in_progress' as const,
                surveyId: returnedSurveyId,
                rawStartDateTime: new Date().toISOString(),
                startDateTime: formatDateTime(new Date().toISOString()),
              }
              : a,
          ),
        }));
        await AsyncStorage.setItem('@cached_assignments', JSON.stringify(useAssignmentStore.getState().assignments));
        return null;
      } else {
        console.error('Failed to start survey:', res?.message);
        return res?.message || 'Failed to start survey';
      }
    } catch (e: any) {
      console.error('Error starting survey:', e);
      return e.message || 'Error starting survey';
    }
  },
  completeAssignment: async (id) => {
    try {
      const state = useAssignmentStore.getState();
      const assignment = state.assignments.find((a) => a.id === id);
      const activeSurveyId = assignment?.surveyId || 0;

      const res = await endSurvey({
        surveyId: activeSurveyId,
        claimSurveyorInvestigatorId: Number(id),
        date: new Date().toISOString(),
        remark: "",
      });
      if (res && res.status) {
        set((state) => ({
          assignments: state.assignments.map((a) =>
            a.id === id
              ? {
                ...a,
                status: 'completed' as const,
                completedDateTime: formatDateTime(new Date().toISOString()),
              }
              : a,
          ),
        }));
        await AsyncStorage.setItem('@cached_assignments', JSON.stringify(useAssignmentStore.getState().assignments));
        return null;
      } else {
        console.error('Failed to complete survey:', res?.message);
        return res?.message || 'Failed to complete survey';
      }
    } catch (e: any) {
      console.error('Error completing survey:', e);
      return e.message || 'Error completing survey';
    }
  },
  rejectAssignment: async (userId, investigatorId, reason) => {
    try {
      const state = useAssignmentStore.getState();
      let enumMap = state.statusEnumMap;
      if (Object.keys(enumMap).length === 0) {
        await state.fetchStatusEnums();
        enumMap = useAssignmentStore.getState().statusEnumMap;
      }

      // Read status ID dynamically from enum bundle
      const statusId = enumMap["Rejected"] || 6;

      const res = await surveyAcceptReject({
        claimSurveyorInvestigatorId: investigatorId,
        userId: userId,
        status: statusId,
        reason: reason,
      });

      if (res && res.status) {
        set((state) => ({
          assignments: state.assignments.map((a) =>
            a.id === String(investigatorId) ? { ...a, status: 'rejected' as any } : a
          ),
        }));
        await AsyncStorage.setItem('@cached_assignments', JSON.stringify(useAssignmentStore.getState().assignments));
        return true;
      } else {
        console.error('Failed to reject survey:', res?.message);
        return false;
      }
    } catch (e) {
      console.error('Error rejecting survey:', e);
      return false;
    }
  },
  fetchSurveyDetails: async (id) => {
    try {
      const res = await getSurveysByInvestigatorId(Number(id));
      if (res && res.status && Array.isArray(res.data) && res.data.length > 0) {
        const surveysList = res.data;
        // Prioritize survey with status === 3, or ongoing (!endDateTime)
        const currentSurvey = surveysList.find((s: any) => s.status === 3) ||
                              surveysList.find((s: any) => !s.endDateTime && s.startdateTime) ||
                              surveysList[surveysList.length - 1];

        set((state) => ({
          assignments: state.assignments.map((a) => {
            if (a.id === id) {
              let updatedStatus = a.status;
              if (currentSurvey.status === 3 || (currentSurvey.startdateTime && !currentSurvey.endDateTime)) {
                updatedStatus = 'in_progress';
              } else if (currentSurvey.status === 2 || currentSurvey.endDateTime) {
                updatedStatus = 'completed';
              }
              return {
                ...a,
                status: updatedStatus,
                surveyId: currentSurvey.surveyId || a.surveyId,
                claimId: currentSurvey.claimId || a.claimId,
                startDateTime: formatDateTime(currentSurvey.startdateTime) || a.startDateTime,
                completedDateTime: formatDateTime(currentSurvey.endDateTime) || a.completedDateTime,
                rawStartDateTime: currentSurvey.startdateTime || a.rawStartDateTime,
                surveys: surveysList,
              };
            }
            return a;
          }),
        }));
        await AsyncStorage.setItem('@cached_assignments', JSON.stringify(useAssignmentStore.getState().assignments));
      }
    } catch (e) {
      console.error('Failed to fetch survey details:', e);
    }
  },
  endSurveyAction: async (id, remark) => {
    try {
      const state = useAssignmentStore.getState();
      const assignment = state.assignments.find((a) => a.id === id);
      const activeSurveyId = assignment?.surveyId || 0;

      const res = await endSurvey({
        surveyId: activeSurveyId,
        claimSurveyorInvestigatorId: Number(id),
        date: new Date().toISOString(),
        remark: remark,
      });

      if (res && res.status) {
        set((state) => ({
          assignments: state.assignments.map((a) =>
            a.id === id
              ? {
                ...a,
                status: 'completed' as const,
                completedDateTime: formatDateTime(new Date().toISOString()),
              }
              : a,
          ),
        }));
        await AsyncStorage.setItem('@cached_assignments', JSON.stringify(useAssignmentStore.getState().assignments));
        return null;
      } else {
        console.error('Failed to end survey:', res?.message);
        return res?.message || 'Failed to end survey';
      }
    } catch (e: any) {
      console.error('Error ending survey:', e);
      return e.message || 'Error ending survey';
    }
  },
}));

export * from './scheduleStore';

