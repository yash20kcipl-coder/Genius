import {
  SET_PROJECT_SETTINGS,
  SET_STATUS_ENUMS,
  SET_CURRENT_STATUS_FILTER,
  SET_ASSIGNMENTS,
  UPDATE_ASSIGNMENT_ITEM,
  SET_ASSIGNMENTS_LOADING,
  SET_LAST_SYNC,
} from '../reducers/assignment';
import { Platform } from 'react-native';
import apiClient from '../../api/apiClient';
import {
  getCurrentUserId,
  getDeviceDetails,
  getLogDetails,
} from '../../services/apiService';
import { AppDispatch, RootState } from '../store';
import { Assignment, AssignmentStatus } from '../../types';
import { showToast } from './toast';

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
        const isRequired =
          typeof res.data.isSurveyorApprovalRequired === 'boolean'
            ? res.data.isSurveyorApprovalRequired
            : true;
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

export const fetchSurveyRequestsAction = (userId: number, status: number | number[]) => {
  return async (dispatch: AppDispatch, getState: () => RootState) => {
    dispatch({ type: SET_CURRENT_STATUS_FILTER, payload: status });
    dispatch({ type: SET_ASSIGNMENTS_LOADING, payload: true });

    try {
      let enumMap = getState().assignment.statusEnumMap;
      if (Object.keys(enumMap).length === 0) {
        await dispatch(fetchStatusEnumsAction());
        enumMap = getState().assignment.statusEnumMap;
      }

      const pendingId = enumMap['Appoinment Sent'] || 1;
      const completedId = enumMap.Completed || 2;
      const inProgressId = enumMap.InProgress || 3;
      const acceptedId = enumMap.Accepted || 5;
      const rejectedId = enumMap.Rejected || 6;

      let rawData: any[] = [];
      let firstResponse: any = null;

      const fetchStatusRequests = async (statusCode: number) => {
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

      if (Array.isArray(status)) {
        const responses = await Promise.all(status.map((s) => fetchStatusRequests(s)));
        responses.forEach((res) => {
          if (res && res.status && Array.isArray(res.data)) {
            rawData = [...rawData, ...res.data];
            if (!firstResponse) {
              firstResponse = res;
            }
          }
        });
      } else {
        const res = await fetchStatusRequests(status);
        if (res && res.status && Array.isArray(res.data)) {
          rawData = res.data;
          firstResponse = res;
        }
      }

      if (rawData.length > 0 || (firstResponse && firstResponse.status)) {
        const mapped = rawData.map((s: any): Assignment => {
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
            description: s.customerOfficeName
              ? `Customer: ${s.customerOfficeName}`
              : s.claimTypeName || 'Claim Survey',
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
            rawAssignedDate: s.assignedDate || undefined,
            rawSurveyDate: s.surveyDate || undefined,
          };
        });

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

        const totalCount = rawData[0]?.total_Count || uniqueAssignments.length;

        dispatch({
          type: SET_ASSIGNMENTS,
          payload: {
            assignments: uniqueAssignments,
            totalCount,
            thisMonthCount: uniqueAssignments.length,
          },
        });

        dispatch({
          type: SET_LAST_SYNC,
          payload: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          }),
        });
      } else {
        dispatch({
          type: SET_ASSIGNMENTS,
          payload: {
            assignments: [],
            totalCount: 0,
            thisMonthCount: 0,
          },
        });
        dispatch({
          type: SET_LAST_SYNC,
          payload: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
          }),
        });
      }
    } catch (e) {
      console.error('Failed to fetch survey requests', e);
    } finally {
      dispatch({ type: SET_ASSIGNMENTS_LOADING, payload: false });
    }
  };
};

export const acceptAssignmentAction = (userId: number, investigatorId: number) => {
  return async (dispatch: AppDispatch, getState: () => RootState): Promise<boolean> => {
    try {
      let enumMap = getState().assignment.statusEnumMap;
      if (Object.keys(enumMap).length === 0) {
        await dispatch(fetchStatusEnumsAction());
        enumMap = getState().assignment.statusEnumMap;
      }

      const statusId = enumMap.Accepted || 5;
      const response = await apiClient.post('/api/mobile/Survey/SurveyAcceptReject', {
        req: {
          claimSurveyorInvestigatorId: investigatorId,
          userId,
          status: statusId,
          reason: '',
        },
        log: getLogDetails(userId),
      });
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
      const response = await apiClient.post('/api/mobile/Survey/StartSurvey', {
        req: {
          remark: '',
          surveyId: activeSurveyId,
          date: new Date().toISOString(),
          claimSurveyorInvestigatorId: Number(id),
        },
        log: getLogDetails(),
      });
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
      const response = await apiClient.post('/api/mobile/Survey/EndSurvey', {
        req: {
          surveyId: activeSurveyId,
          claimSurveyorInvestigatorId: Number(id),
          date: new Date().toISOString(),
          remark: '',
        },
        log: getLogDetails(),
      });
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
      const response = await apiClient.post('/api/mobile/Survey/SurveyAcceptReject', {
        req: {
          claimSurveyorInvestigatorId: investigatorId,
          userId,
          status: statusId,
          reason,
        },
        log: getLogDetails(userId),
      });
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
      const response = await apiClient.post('/api/mobile/Survey/EndSurvey', {
        req: {
          surveyId: activeSurveyId,
          claimSurveyorInvestigatorId: Number(id),
          date: new Date().toISOString(),
          remark,
        },
        log: getLogDetails(),
      });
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
