import dayjs from 'dayjs';
import { useSelector } from 'react-redux';
import { store, RootState } from './store';
import { ScheduleState } from './reducers/schedule';
import {
  VisitItem,
  CalendarViewMode,
  VisitStatus,
  ProposeDateRequest,
} from '../types/schedule';
import { generateMockVisitsForDate } from '../screens/Schedule/mockData';
import {
  setScheduleViewAction,
  setSelectedDateAction,
  addScheduleVisitsAction,
  updateVisitStatusAction,
  toggleAvailabilityAction,
  setAvailabilityDatesAction,
  proposeVisitDateAction,
  triggerScheduleSyncAction,
} from './actions/schedule';

export interface ScheduleStoreHook extends ScheduleState {
  setCurrentView: (view: CalendarViewMode) => void;
  setSelectedDate: (date: string) => void;
  getVisitById: (id: string) => VisitItem | undefined;
  getVisitsForDate: (date: string) => VisitItem[];
  getVisitsForWeek: (startDate: string) => VisitItem[];
  updateVisitStatus: (visitId: string, status: VisitStatus) => void;
  toggleAvailability: (val?: boolean) => void;
  setAvailabilityDates: (startDate: string, endDate: string) => void;
  proposeVisitDate: (req: ProposeDateRequest) => Promise<boolean>;
  triggerSync: () => Promise<void>;
}

const scheduleActions = {
  setCurrentView: (view: CalendarViewMode) => store.dispatch(setScheduleViewAction(view)),
  setSelectedDate: (date: string) => store.dispatch(setSelectedDateAction(date)),
  getVisitById: (id: string) =>
    store.getState().schedule.visits.find((v) => v.id === id || v.claimId === id),
  getVisitsForDate: (date: string) => {
    const existing = store.getState().schedule.visits.filter((v) => v.date === date);
    if (existing.length === 0) {
      const generated = generateMockVisitsForDate(date);
      store.dispatch(addScheduleVisitsAction(generated));
      return generated;
    }
    return existing;
  },
  getVisitsForWeek: (startDate: string) => {
    const start = dayjs(startDate);
    const end = start.add(6, 'day');
    let allVisits = [...store.getState().schedule.visits];
    const toAdd: VisitItem[] = [];

    for (let i = 0; i < 7; i++) {
      const dStr = start.add(i, 'day').format('YYYY-MM-DD');
      if (!allVisits.some((v) => v.date === dStr)) {
        const added = generateMockVisitsForDate(dStr);
        allVisits.push(...added);
        toAdd.push(...added);
      }
    }
    if (toAdd.length > 0) {
      store.dispatch(addScheduleVisitsAction(toAdd));
    }

    return allVisits.filter((v) => {
      const vDate = dayjs(v.date);
      return (
        (vDate.isSame(start, 'day') || vDate.isAfter(start, 'day')) &&
        (vDate.isSame(end, 'day') || vDate.isBefore(end, 'day'))
      );
    });
  },
  updateVisitStatus: (visitId: string, status: VisitStatus) =>
    store.dispatch(updateVisitStatusAction(visitId, status)),
  toggleAvailability: (val?: boolean) => store.dispatch(toggleAvailabilityAction(val)),
  setAvailabilityDates: (startDate: string, endDate: string) =>
    store.dispatch(setAvailabilityDatesAction(startDate, endDate)),
  proposeVisitDate: (req: ProposeDateRequest) =>
    store.dispatch(proposeVisitDateAction(req) as any),
  triggerSync: () => store.dispatch(triggerScheduleSyncAction() as any),
};

export function useScheduleStore(): ScheduleStoreHook;
export function useScheduleStore<T>(selector: (state: ScheduleStoreHook) => T): T;
export function useScheduleStore<T>(
  selector?: (state: ScheduleStoreHook) => T
): T | ScheduleStoreHook {
  const schedule = useSelector((state: RootState) => state.schedule);
  const combined: ScheduleStoreHook = { ...schedule, ...scheduleActions };
  return selector ? selector(combined) : combined;
}

useScheduleStore.getState = (): ScheduleStoreHook => ({
  ...store.getState().schedule,
  ...scheduleActions,
});
