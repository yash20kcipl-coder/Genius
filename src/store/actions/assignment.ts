import {
  SET_PROJECT_SETTINGS,
  SET_STATUS_ENUMS,
  SET_CURRENT_STATUS_FILTER,
  SET_ASSIGNMENTS,
  UPDATE_ASSIGNMENT_ITEM,
  SET_ASSIGNMENTS_LOADING,
  SET_LAST_SYNC,
} from '../reducers/assignment';
import {
  getCurrentUserId,
  getDeviceDetails,
  getLogDetails,
} from '../../services/apiService';
import { showToast } from './toast';
import { Platform } from 'react-native';
import apiClient from '../../api/apiClient';
import { AppDispatch, RootState } from '../store';
import { Assignment, AssignmentStatus } from '../../types';
import { checkInternetConnection } from '../../utils/networkHelper';
import { enqueueOfflineAction } from '../../services/offlineSyncService';

export function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return '';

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

    if (hours24 === 0 && parseInt(minutes, 10) === 0 && seconds === 0) {
      return `${day} ${monthStr} ${year}`;
    }

    const ampm = hours24 >= 12 ? 'pm' : 'am';
    let hours12 = hours24 % 12;
    hours12 = hours12 ? hours12 : 12;

    return `${day} ${monthStr} ${year} | ${hours12}:${minutes} ${ampm}`;
  }

  const dateOnlyMatch = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (dateOnlyMatch) {
    const year = parseInt(dateOnlyMatch[1], 10);
    const monthIndex = parseInt(dateOnlyMatch[2], 10) - 1;
    const day = parseInt(dateOnlyMatch[3], 10);
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${day} ${months[monthIndex] || ''} ${year}`;
  }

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

export const fetchProjectSettingsAction = (userId = 0) => {
  return async (dispatch: AppDispatch) => {
    try {
      const isOnline = await checkInternetConnection();
      if (!isOnline) return;

      const effectiveUserId = getCurrentUserId(userId);
      const { deviceName, deviceModel } = getDeviceDetails();
      const response = await apiClient.post('/api/mobile/App/ProjectSettings', {
        userId: effectiveUserId,
        platform: Platform.OS,
        deviceName,
        deviceModel,
        devicePlatform: Platform.OS,
      });
      const res = response.data;
      if (res && res.status && res.data) {
        const isRequired = typeof res.data.isSurveyorApprovalRequired === 'boolean' ? res.data.isSurveyorApprovalRequired : true;
        dispatch({ type: SET_PROJECT_SETTINGS, payload: isRequired });
      }
    } catch (e) {
      console.error('Failed to fetch project settings:', e);
    }
  };
};

export const fetchStatusEnumsAction = () => {
  return async (dispatch: AppDispatch) => {
    try {
      const response = await apiClient.post('/api/Bundle/GetEnumBundle', {
        req: {
          claimSurveyorInvestigatorStatus: true,
        },
        log: getLogDetails(),
      });
      const res = response.data;
      if (res && res.status && res.data) {
        const list = res.data['Claim Surveyor Investigator Status'] || [];
        const map: { [name: string]: number } = {};
        list.forEach((item: any) => {
          if (item.name && item.id) {
            map[item.name] = item.id;
          }
        });
        dispatch({ type: SET_STATUS_ENUMS, payload: map });
      }
    } catch (e) {
      console.error('Failed to fetch status enums', e);
    }
  };
};

interface StatusIds {
  pendingId: number;
  completedId: number;
  inProgressId: number;
  acceptedId: number;
  rejectedId: number;
}

const getStatusIds = (enumMap: Record<string, number>): StatusIds => ({
  pendingId: enumMap['Appoinment Sent'] || 1,
  completedId: enumMap.Completed || 2,
  inProgressId: enumMap.InProgress || 3,
  acceptedId: enumMap.Accepted || 5,
  rejectedId: enumMap.Rejected || 6,
});

const ensureStatusIds = async (
  dispatch: AppDispatch,
  getState: () => RootState
): Promise<StatusIds> => {
  let enumMap = getState().assignment.statusEnumMap;
  if (Object.keys(enumMap).length === 0) {
    await dispatch(fetchStatusEnumsAction());
    enumMap = getState().assignment.statusEnumMap;
  }
  return getStatusIds(enumMap);
};

const resolveAssignmentStatus = (
  s: any,
  statusByCode: Record<number, AssignmentStatus>,
  startDt: string | null,
  endDt: string | null
): AssignmentStatus => {
  let assignmentStatus: AssignmentStatus = statusByCode[s.surveyRequestStatus] || 'pending';
  if (startDt && !endDt && assignmentStatus !== 'completed' && assignmentStatus !== 'rejected') {
    assignmentStatus = 'in_progress';
  }
  return assignmentStatus;
};

const mapSurveyToAssignment = (
  s: any,
  statusByCode: Record<number, AssignmentStatus>
): Assignment => {
  const startDt = s.surveyStartDateTime || s.surveyStartDatetime || s.surveyStartedDate || null;
  const endDt = s.surveyEndDateTime || s.surveyEndDatetime || s.surveyCompletedDate || null;

  return {
    id: String(s.claimSurveyorInvestigatorId || s.claimId),
    grNo: s.grno || '',
    type: s.lobName || 'Survey',
    description: s.customerOfficeName
      ? `Customer: ${s.customerOfficeName}`
      : s.claimTypeName || 'Claim Survey',
    location: s.claimSiteCityName || s.claimSiteAddress || 'Unknown Location',
    date: formatDateTime(s.assignedDate),
    status: resolveAssignmentStatus(s, statusByCode, startDt, endDt),
    timeLeft: undefined,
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
    rawAssignedDate: s.assignedDate || undefined,
    rawSurveyDate: s.surveyDate || undefined,
  };
};

const fetchSurveysByStatusCode = async (userId: number, statusCode: number) => {
  const response = await apiClient.post(
    '/api/mobile/Survey/GetSurveyRequestsByUserAndBranch',
    {
      req: {
        skipRecords: '0',
        takeRecords: '10',
        isExport: true,
        searchTerm: '',
        branchOfficeId: 0,
        userId,
        status: statusCode,
      },
      log: getLogDetails(userId),
    }
  );
  return response.data;
};

const formatLastSyncTime = () =>
  new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  export interface FetchSurveyOptions {
    merge?: boolean;
  }

  export const fetchSurveyRequestsAction = (
    userId: number,
    status: number | number[],
    options?: FetchSurveyOptions
  ) => {
    return async (dispatch: AppDispatch, getState: () => RootState) => {
      dispatch({ type: SET_CURRENT_STATUS_FILTER, payload: status });
      dispatch({ type: SET_ASSIGNMENTS_LOADING, payload: true });

      try {
        const isOnline = await checkInternetConnection();
        if (!isOnline) return;

        const ids = await ensureStatusIds(dispatch, getState);
        const statusByCode: Record<number, AssignmentStatus> = {
          [ids.pendingId]: 'pending',
          [ids.acceptedId]: 'accepted',
          [ids.inProgressId]: 'in_progress',
          [ids.completedId]: 'completed',
          [ids.rejectedId]: 'rejected',
        };

        const statusList = Array.isArray(status) ? status : [status];
        const fetchedStatuses = new Set(
          statusList.map((code) => statusByCode[code]).filter(Boolean)
        );

        const responses = await Promise.all(
          statusList.map((code) => fetchSurveysByStatusCode(userId, code))
        );

        const rawData = responses.flatMap((res) =>
          res?.status && Array.isArray(res.data) ? res.data : []
        );
        const hasSuccessResponse = responses.some((res) => res?.status);

        const mergeWithExisting = (nextItems: Assignment[]) => {
          if (!options?.merge) return nextItems;
          const preserved = getState().assignment.assignments.filter(
            (item) => !fetchedStatuses.has(item.status)
          );
          return Array.from(
            new Map([...preserved, ...nextItems].map((item) => [item.id, item])).values()
          );
        };

        if (rawData.length === 0 && !hasSuccessResponse) {
          const merged = mergeWithExisting([]);
          dispatch({
            type: SET_ASSIGNMENTS,
            payload: {
              assignments: merged,
              totalCount: merged.length,
              thisMonthCount: merged.length,
            },
          });
          dispatch({ type: SET_LAST_SYNC, payload: formatLastSyncTime() });
          return;
        }

        const mapped = rawData.map((s: any) => mapSurveyToAssignment(s, statusByCode));
        const uniqueAssignments = Array.from(
          new Map(mapped.map((item) => [item.id, item])).values()
        );

        if (Array.isArray(status)) {
          uniqueAssignments.sort((a, b) => {
            if (a.status === 'accepted' && b.status !== 'accepted') return -1;
            if (a.status !== 'accepted' && b.status === 'accepted') return 1;
            return 0;
          });
        }

        const finalAssignments = mergeWithExisting(uniqueAssignments);
        const totalCount = options?.merge
          ? finalAssignments.length
          : rawData[0]?.total_Count || finalAssignments.length;

        dispatch({
          type: SET_ASSIGNMENTS,
          payload: {
            assignments: finalAssignments,
            totalCount,
            thisMonthCount: finalAssignments.length,
          },
        });
        dispatch({ type: SET_LAST_SYNC, payload: formatLastSyncTime() });
      } catch (e) {
        console.error('Failed to fetch survey requests', e);
      } finally {
        dispatch({ type: SET_ASSIGNMENTS_LOADING, payload: false });
      }
    };
  };

      const createSurveyTypeFetcher =
        (statusKey: keyof StatusIds) =>
          (userId: number, options?: FetchSurveyOptions) => {
            return async (dispatch: AppDispatch, getState: () => RootState) => {
              const ids = await ensureStatusIds(dispatch, getState);
              return dispatch(fetchSurveyRequestsAction(userId, ids[statusKey], options));
            };
          };

    export const fetchPendingSurveysAction = createSurveyTypeFetcher('pendingId');
    export const fetchAcceptedSurveysAction = createSurveyTypeFetcher('acceptedId');
    export const fetchInProgressSurveysAction = createSurveyTypeFetcher('inProgressId');
    export const fetchCompletedSurveysAction = createSurveyTypeFetcher('completedId');
    export const fetchRejectedSurveysAction = createSurveyTypeFetcher('rejectedId');

    export const acceptAssignmentAction = (userId: number, investigatorId: number) => {
      return async (dispatch: AppDispatch, getState: () => RootState): Promise<boolean> => {
        try {
          let enumMap = getState().assignment.statusEnumMap;
          if (Object.keys(enumMap).length === 0) {
            await dispatch(fetchStatusEnumsAction());
            enumMap = getState().assignment.statusEnumMap;
          }

          const statusId = enumMap.Accepted || 5;
          const payload = {
            req: {
              claimSurveyorInvestigatorId: investigatorId,
              userId,
              status: statusId,
              reason: '',
            },
            log: getLogDetails(userId),
          };

          const isOnline = await checkInternetConnection();
          if (!isOnline) {
            await enqueueOfflineAction('ACCEPT_REJECT', payload);
            dispatch({
              type: UPDATE_ASSIGNMENT_ITEM,
              payload: {
                id: String(investigatorId),
                updates: { status: 'accepted' as const },
              },
            });
            showToast('Saved Offline', 'Acceptance queued and will sync when online.');
            return true;
          }

          const response = await apiClient.post('/api/mobile/Survey/SurveyAcceptReject', payload);
          const res = response.data;

          if (res && res.status) {
            dispatch({
              type: UPDATE_ASSIGNMENT_ITEM,
              payload: {
                id: String(investigatorId),
                updates: { status: 'accepted' as const },
              },
            });
            return true;
          }
          console.error('Failed to accept survey:', res?.message);
          return false;
        } catch (e) {
          console.error('Error accepting survey:', e);
          return false;
        }
      };
    };

    export const setInProgressAction = (
      id: string,
      activeSurveyId?: number,
      setActiveTab?: (tab: number) => void,
      setSurveyStatus?: (status: AssignmentStatus) => void
    ) => {
      return async (dispatch: AppDispatch, getState: () => RootState): Promise<string | null> => {
        try {
          const nowIso = new Date().toISOString();
          const payload = {
            req: {
              remark: '',
              surveyId: activeSurveyId,
              date: nowIso,
              claimSurveyorInvestigatorId: Number(id),
            },
            log: getLogDetails(),
          };

          const isOnline = await checkInternetConnection();
          if (!isOnline) {
            await enqueueOfflineAction('START_SURVEY', payload);
            dispatch({
              type: UPDATE_ASSIGNMENT_ITEM,
              payload: {
                id,
                updates: {
                  status: 'in_progress' as const,
                  surveyId: activeSurveyId,
                  rawStartDateTime: nowIso,
                  startDateTime: formatDateTime(nowIso),
                },
              },
            });
            setActiveTab?.(1);
            setSurveyStatus?.('in_progress');
            showToast('Saved Offline', 'Inspection started offline and will sync when online.');
            return null;
          }

          const response = await apiClient.post('/api/mobile/Survey/StartSurvey', payload);
          const res = response.data;
          if (res && res.status) {
            let returnedSurveyId = activeSurveyId;
            if (res.data) {
              if (typeof res.data === 'number') {
                returnedSurveyId = res.data;
              } else if (typeof res.data === 'object') {
                returnedSurveyId = res.data.surveyId || res.data.id || activeSurveyId;
              }
            }
            const nowIso = new Date().toISOString();
            dispatch({
              type: UPDATE_ASSIGNMENT_ITEM,
              payload: {
                id,
                updates: {
                  status: 'in_progress' as const,
                  surveyId: returnedSurveyId,
                  rawStartDateTime: nowIso,
                  startDateTime: formatDateTime(nowIso),
                },
              },
            });

            setActiveTab?.(1);
            setSurveyStatus?.('in_progress');
            showToast('Inspection started! Timer is now live.');
            return null;
          }
          showToast('Error', res?.message || 'Failed to start survey', 'error');
          console.error('Failed to start survey:', res?.message);
          return null
        } catch (e: any) {
          console.error('Error starting survey:', e);
          showToast('Error', e.message || 'Error starting survey', 'error');
          return null
        }
      };
    };

    export const completeAssignmentAction = (id: string) => {
      return async (dispatch: AppDispatch, getState: () => RootState): Promise<string | null> => {
        try {
          const assignment = getState().assignment.assignments.find((a) => a.id === id);
          const activeSurveyId = assignment?.surveyId || 0;
          const nowIso = new Date().toISOString();
          const payload = {
            req: {
              surveyId: activeSurveyId,
              claimSurveyorInvestigatorId: Number(id),
              date: nowIso,
              remark: '',
            },
            log: getLogDetails(),
          };

          const isOnline = await checkInternetConnection();
          if (!isOnline) {
            await enqueueOfflineAction('END_SURVEY', payload);
            dispatch({
              type: UPDATE_ASSIGNMENT_ITEM,
              payload: {
                id,
                updates: {
                  status: 'completed' as const,
                  completedDateTime: formatDateTime(nowIso),
                },
              },
            });
            showToast('Saved Offline', 'Survey completion queued and will sync when online.');
            return null;
          }

          const response = await apiClient.post('/api/mobile/Survey/EndSurvey', payload);
          const res = response.data;
          if (res && res.status) {
            dispatch({
              type: UPDATE_ASSIGNMENT_ITEM,
              payload: {
                id,
                updates: {
                  status: 'completed' as const,
                  completedDateTime: formatDateTime(new Date().toISOString()),
                },
              },
            });
            return null;
          }
          console.error('Failed to complete survey:', res?.message);
          return res?.message || 'Failed to complete survey';
        } catch (e: any) {
          console.error('Error completing survey:', e);
          return e.message || 'Error completing survey';
        }
      };
    };

    export const rejectAssignmentAction = (userId: number, investigatorId: number, reason: string) => {
      return async (dispatch: AppDispatch, getState: () => RootState): Promise<boolean> => {
        try {
          let enumMap = getState().assignment.statusEnumMap;
          if (Object.keys(enumMap).length === 0) {
            await dispatch(fetchStatusEnumsAction());
            enumMap = getState().assignment.statusEnumMap;
          }

          const statusId = enumMap.Rejected || 6;
          const payload = {
            req: {
              claimSurveyorInvestigatorId: investigatorId,
              userId,
              status: statusId,
              reason,
            },
            log: getLogDetails(userId),
          };

          const isOnline = await checkInternetConnection();
          if (!isOnline) {
            await enqueueOfflineAction('ACCEPT_REJECT', payload);
            dispatch({
              type: UPDATE_ASSIGNMENT_ITEM,
              payload: {
                id: String(investigatorId),
                updates: { status: 'rejected' as any },
              },
            });
            showToast('Saved Offline', 'Rejection queued and will sync when online.');
            return true;
          }

          const response = await apiClient.post('/api/mobile/Survey/SurveyAcceptReject', payload);
          const res = response.data;

          if (res && res.status) {
            dispatch({
              type: UPDATE_ASSIGNMENT_ITEM,
              payload: {
                id: String(investigatorId),
                updates: { status: 'rejected' as any },
              },
            });
            return true;
          }
          console.error('Failed to reject survey:', res?.message);
          return false;
        } catch (e) {
          console.error('Error rejecting survey:', e);
          return false;
        }
      };
    };

    export const fetchSurveyDetailsAction = (id: string) => {
      return async (dispatch: AppDispatch, getState: () => RootState) => {
        try {
          const isOnline = await checkInternetConnection();
          if (!isOnline) return;

          const response = await apiClient.post('/api/mobile/Survey/GetSurveysbySurveyorInvestigatorId', {
            req: { id: Number(id) },
            log: getLogDetails(),
          });
          const res = response.data;
          if (res && res.status && Array.isArray(res.data) && res.data.length > 0) {
            const surveysList = res.data;
            const currentSurvey =
              surveysList.find((s: any) => s.status === 3) ||
              surveysList.find((s: any) => !s.endDateTime && s.startdateTime) ||
              surveysList[surveysList.length - 1];

            const existing = getState().assignment.assignments.find((a) => a.id === id);
            if (!existing) return;

            let updatedStatus = existing.status;
            if (currentSurvey.status === 3 || (currentSurvey.startdateTime && !currentSurvey.endDateTime)) {
              updatedStatus = 'in_progress';
            } else if (currentSurvey.status === 2 || currentSurvey.endDateTime) {
              updatedStatus = 'completed';
            }

            dispatch({
              type: UPDATE_ASSIGNMENT_ITEM,
              payload: {
                id,
                updates: {
                  status: updatedStatus,
                  surveys: surveysList,
                  claimId: currentSurvey.claimId || existing.claimId,
                  surveyId: currentSurvey.surveyId || existing.surveyId,
                  rawStartDateTime: currentSurvey.startdateTime || existing.rawStartDateTime,
                  startDateTime: formatDateTime(currentSurvey.startdateTime) || existing.startDateTime,
                  completedDateTime: formatDateTime(currentSurvey.endDateTime) || existing.completedDateTime,
                },
              },
            });
          }
        } catch (e) {
          console.error('Failed to fetch survey details:', e);
        }
      };
    };

    export const endSurveyActionThunk = (id: string, remark: string) => {
      return async (dispatch: AppDispatch, getState: () => RootState): Promise<string | null> => {
        try {
          const assignment = getState().assignment.assignments.find((a) => a.id === id);
          const activeSurveyId = assignment?.surveyId || 0;
          const nowIso = new Date().toISOString();
          const payload = {
            req: {
              surveyId: activeSurveyId,
              claimSurveyorInvestigatorId: Number(id),
              date: nowIso,
              remark,
            },
            log: getLogDetails(),
          };

          const isOnline = await checkInternetConnection();
          if (!isOnline) {
            await enqueueOfflineAction('END_SURVEY', payload);
            dispatch({
              type: UPDATE_ASSIGNMENT_ITEM,
              payload: {
                id,
                updates: {
                  status: 'completed' as const,
                  completedDateTime: formatDateTime(nowIso),
                },
              },
            });
            showToast('Saved Offline', 'Survey completion queued and will sync when online.');
            return null;
          }

          const response = await apiClient.post('/api/mobile/Survey/EndSurvey', payload);
          const res = response.data;

          if (res && res.status) {
            dispatch({
              type: UPDATE_ASSIGNMENT_ITEM,
              payload: {
                id,
                updates: {
                  status: 'completed' as const,
                  completedDateTime: formatDateTime(new Date().toISOString()),
                },
              },
            });
            return null;
          }
          console.error('Failed to end survey:', res?.message);
          return res?.message || 'Failed to end survey';
        } catch (e: any) {
          console.error('Error ending survey:', e);
          return e.message || 'Error ending survey';
        }
      };
    };
