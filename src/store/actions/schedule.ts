import dayjs from 'dayjs';
import {
  SET_SCHEDULE_VIEW,
  SET_SELECTED_DATE,
  SET_SCHEDULE_VISITS,
  SET_SCHEDULE_LOADING,
  ADD_SCHEDULE_VISITS,
  UPDATE_VISIT_STATUS,
  TOGGLE_AVAILABILITY,
  SET_AVAILABILITY_DATES,
  SET_SCHEDULE_SYNCING,
  SET_SCHEDULE_SYNC_DONE,
} from '../reducers/schedule';
import {
  VisitItem,
  VisitStatus,
  CalendarViewMode,
  ProposeDateRequest,
} from '../../types/schedule';
import apiClient from '../../api/apiClient';
import { AssignmentStatus } from '../../types';
import { AppDispatch, RootState } from '../store';
import { getLogDetails } from '../../services/apiService';
import { checkInternetConnection } from '../../utils/networkHelper';


export const setScheduleViewAction = (view: CalendarViewMode) => ({
  type: SET_SCHEDULE_VIEW,
  payload: view,
});

export const setSelectedDateAction = (date: string) => ({
  type: SET_SELECTED_DATE,
  payload: date,
});

export const addScheduleVisitsAction = (visits: any[]) => ({
  type: ADD_SCHEDULE_VISITS,
  payload: visits,
});

export const updateVisitStatusAction = (visitId: string, status: VisitStatus) => ({
  type: UPDATE_VISIT_STATUS,
  payload: { visitId, status },
});

export const toggleAvailabilityAction = (val?: boolean) => ({
  type: TOGGLE_AVAILABILITY,
  payload: val,
});

export const setAvailabilityDatesAction = (startDate: string, endDate: string) => ({
  type: SET_AVAILABILITY_DATES,
  payload: { startDate, endDate },
});

export const proposeVisitDateAction = (_req: ProposeDateRequest) => {
  return async (): Promise<boolean> => {
    await new Promise<void>((resolve) => setTimeout(resolve, 600));
    return true;
  };
};

const mapScheduleVisitStatus = (statusCode: number): {
  status: VisitStatus;
  resolvedStatus: AssignmentStatus;
} => {
  if (statusCode === 2) {
    return { status: 'completed', resolvedStatus: 'completed' };
  }
  if (statusCode === 3) {
    return { status: 'on_time', resolvedStatus: 'in_progress' };
  }
  if (statusCode === 5) {
    return { status: 'on_time', resolvedStatus: 'accepted' };
  }
  if (statusCode === 6) {
    return { status: 'upcoming', resolvedStatus: 'rejected' };
  }
  return { status: 'upcoming', resolvedStatus: 'pending' };
};

const mapApiVisitToItem = (raw: any, fullDate: string): VisitItem => {
  const { status, resolvedStatus } = mapScheduleVisitStatus(Number(raw?.status ?? 1));
  const address = [raw?.siteAddress, raw?.cityName, raw?.postalCode]
    .map((part) => (typeof part === 'string' ? part.trim() : ''))
    .filter(Boolean)
    .join(', ');

  return {
    id: String(
      raw?.claimSurveyorInvestigatorId ?? raw?.surveyId ?? raw?.grno ?? fullDate
    ),
    claimId: raw?.grno || String(raw?.claimId ?? ''),
    grNo: raw?.grno || undefined,
    activeSurveyId: raw?.surveyId ? Number(raw.surveyId) : undefined,
    date: fullDate,
    time: raw?.visitTime || '',
    insuranceCompany: raw?.insurerName || '',
    insuredName: raw?.insuredName || '',
    insuredPhone: raw?.sitePersonMobile || '',
    contactName: raw?.sitePersonName || '',
    contactPhone: raw?.sitePersonMobile || '',
    insuredEmail: raw?.sitePersonEmail || '',
    distance: '',
    lob: raw?.lobName || raw?.lob || undefined,
    lossType: raw?.lobName || raw?.lob || undefined,
    description: raw?.remark || undefined,
    status,
    resolvedStatus,
    rawStartDateTime: raw?.startDateTime || undefined,
    lossLocation: {
      address,
      city: raw?.cityName || '',
      state: '',
      pincode: raw?.postalCode || '',
      latitude: Number(raw?.latitude) || 0,
      longitude: Number(raw?.longitude) || 0,
    },
    coSurveyors: [],
    adminInstructions: raw?.statusName || '',
  };
};

export const fetchMonthScheduleAction = (
  userId?: number | null,
  monthStr: string = dayjs().format('YYYY-MM'),
  isRefresh = false
) => {
  return async (dispatch: AppDispatch, getState: () => RootState) => {
    if (!userId) return;

    const isOnline = await checkInternetConnection();
    if (!isOnline) {
      dispatch({ type: SET_SCHEDULE_LOADING, payload: false });
      dispatch({ type: SET_SCHEDULE_SYNCING, payload: false });
      return;
    }

    dispatch({
      type: isRefresh ? SET_SCHEDULE_SYNCING : SET_SCHEDULE_LOADING,
      payload: true,
    });

    try {
      const monthStart = dayjs(monthStr).startOf('month');
      const monthEnd = dayjs(monthStr).endOf('month');
      const fromDate = `${monthStart.format('YYYY-MM-DD')}T00:00:00.000Z`;
      const toDate = `${monthEnd.format('YYYY-MM-DD')}T23:59:59.000Z`;

      const response = await apiClient.post('/api/mobile/Survey/GetMonthSchedule', {
        req: {
          userId,
          fromDate,
          toDate,
          isWeekly: false,
        },
        log: getLogDetails(userId),
      });

      const res = response.data;
      if (res?.status && Array.isArray(res?.data?.days)) {
        const monthPrefix = monthStart.format('YYYY-MM');
        const monthVisits: VisitItem[] = [];

        res.data.days.forEach((dayItem: any) => {
          const fullDate = dayItem?.fullDate;
          if (!fullDate || !Array.isArray(dayItem?.visits)) return;
          dayItem.visits.forEach((visitRaw: any) => {
            monthVisits.push(mapApiVisitToItem(visitRaw, fullDate));
          });
        });

        const otherMonthVisits = getState().schedule.visits.filter(
          (v) => !v.date.startsWith(monthPrefix)
        );

        dispatch({
          type: SET_SCHEDULE_VISITS,
          payload: [...otherMonthVisits, ...monthVisits],
        });
      }

      if (isRefresh) {
        dispatch({
          type: SET_SCHEDULE_SYNC_DONE,
          payload: dayjs().format('hh:mm A'),
        });
      }
    } catch (e) {
      console.warn('Schedule API fetch error:', e);
    } finally {
      dispatch({ type: SET_SCHEDULE_LOADING, payload: false });
      dispatch({ type: SET_SCHEDULE_SYNCING, payload: false });
    }
  };
};

export const triggerScheduleSyncAction = () => {
  return async (dispatch: AppDispatch) => {
    dispatch({ type: SET_SCHEDULE_SYNCING, payload: true });
    await new Promise<void>((resolve) => setTimeout(resolve, 800));
    dispatch({
      type: SET_SCHEDULE_SYNC_DONE,
      payload: dayjs().format('hh:mm A'),
    });
  };
};
