import dayjs from 'dayjs';
import {
  VisitItem,
  CalendarViewMode,
  AvailabilitySetting,
  ScheduleSyncState,
} from '../../types/schedule';
import {
  getInitialMockVisits,
  INITIAL_AVAILABILITY,
  INITIAL_SYNC_STATE,
} from '../../screens/Schedule/mockData';

export const SET_SCHEDULE_VIEW = 'SET_SCHEDULE_VIEW';
export const SET_SELECTED_DATE = 'SET_SELECTED_DATE';
export const SET_SCHEDULE_VISITS = 'SET_SCHEDULE_VISITS';
export const ADD_SCHEDULE_VISITS = 'ADD_SCHEDULE_VISITS';
export const UPDATE_VISIT_STATUS = 'UPDATE_VISIT_STATUS';
export const TOGGLE_AVAILABILITY = 'TOGGLE_AVAILABILITY';
export const SET_SCHEDULE_LOADING = 'SET_SCHEDULE_LOADING';
export const SET_SCHEDULE_SYNCING = 'SET_SCHEDULE_SYNCING';
export const SET_AVAILABILITY_DATES = 'SET_AVAILABILITY_DATES';
export const SET_SCHEDULE_SYNC_DONE = 'SET_SCHEDULE_SYNC_DONE';

export interface ScheduleState {
  visits: VisitItem[];
  loading: boolean;
  currentView: CalendarViewMode;
  selectedDate: string;
  availability: AvailabilitySetting;
  syncState: ScheduleSyncState;
}

const initialState: ScheduleState = {
  loading: false,
  currentView: 'week',
  syncState: INITIAL_SYNC_STATE,
  visits: getInitialMockVisits(),
  availability: INITIAL_AVAILABILITY,
  selectedDate: dayjs().format('YYYY-MM-DD'),
};

const scheduleReducer = (state = initialState, action: any): ScheduleState => {
  switch (action.type) {
    case SET_SCHEDULE_VIEW:
      return {
        ...state,
        currentView: action.payload,
      };
    case SET_SELECTED_DATE:
      return {
        ...state,
        selectedDate: action.payload,
      };
    case SET_SCHEDULE_LOADING:
      return {
        ...state,
        loading: action.payload,
      };
    case SET_SCHEDULE_VISITS:
      return {
        ...state,
        visits: action.payload,
      };
    case ADD_SCHEDULE_VISITS:
      return {
        ...state,
        visits: [...state.visits, ...action.payload],
      };
    case UPDATE_VISIT_STATUS:
      return {
        ...state,
        visits: state.visits.map((v) =>
          v.id === action.payload.visitId ? { ...v, status: action.payload.status } : v
        ),
      };
    case TOGGLE_AVAILABILITY:
      return {
        ...state,
        availability: {
          ...state.availability,
          isUnavailable:
            action.payload !== undefined ? action.payload : !state.availability.isUnavailable,
        },
      };
    case SET_AVAILABILITY_DATES:
      return {
        ...state,
        availability: {
          ...state.availability,
          startDate: action.payload.startDate,
          endDate: action.payload.endDate,
        },
      };
    case SET_SCHEDULE_SYNCING:
      return {
        ...state,
        syncState: {
          ...state.syncState,
          isSyncing: action.payload,
        },
      };
    case SET_SCHEDULE_SYNC_DONE:
      return {
        ...state,
        syncState: {
          ...state.syncState,
          isSyncing: false,
          lastSyncTime: action.payload,
          scheduleUpdated: true,
          newAssignments: true,
          statusSynced: true,
          messagesSynced: true,
        },
      };
    default:
      return state;
  }
};

export default scheduleReducer;
