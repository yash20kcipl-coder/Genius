import dayjs from 'dayjs';
import { AppDispatch } from '../store';
import {
  CalendarViewMode,
  VisitStatus,
  ProposeDateRequest,
} from '../../types/schedule';
import {
  SET_SCHEDULE_VIEW,
  SET_SELECTED_DATE,
  ADD_SCHEDULE_VISITS,
  UPDATE_VISIT_STATUS,
  TOGGLE_AVAILABILITY,
  SET_AVAILABILITY_DATES,
  SET_SCHEDULE_SYNCING,
  SET_SCHEDULE_SYNC_DONE,
} from '../reducers/schedule';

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
