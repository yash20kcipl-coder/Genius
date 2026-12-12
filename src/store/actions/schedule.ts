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
import { AppDispatch, RootState } from '../store';
import { generateMockVisitsForDate } from '../../screens/Schedule/mockData';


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

export const fetchMonthScheduleAction = (
  _userId?: number | null,
  monthStr: string = dayjs().format('YYYY-MM'),
  isRefresh = false
) => {
  return async (dispatch: AppDispatch, getState: () => RootState) => {
    dispatch({
      type: isRefresh ? SET_SCHEDULE_SYNCING : SET_SCHEDULE_LOADING,
      payload: true,
    });

    try {
      // Demo API call simulation (replace with apiClient.post('/api/ClaimSurveyorInvestigator/GetMonthSchedule', ...) when backend is ready)
      await new Promise<void>((resolve) => setTimeout(resolve, 400));

      const existingVisits = getState().schedule.visits;
      const monthStart = dayjs(monthStr).startOf('month');
      const daysInMonth = monthStart.daysInMonth();
      const existingDates = new Set(existingVisits.map((v) => v.date));
      const newVisits: VisitItem[] = [];

      for (let d = 1; d <= daysInMonth; d++) {
        const dateStr = monthStart.date(d).format('YYYY-MM-DD');
        if (!existingDates.has(dateStr)) {
          newVisits.push(...generateMockVisitsForDate(dateStr));
        }
      }

      if (newVisits.length > 0 || isRefresh) {
        dispatch({
          type: SET_SCHEDULE_VISITS,
          payload: [...existingVisits, ...newVisits],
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
