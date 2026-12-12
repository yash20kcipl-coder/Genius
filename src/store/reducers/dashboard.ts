import { CalendarDayItem } from '../../screens/Dashboard/mockData';

export const SET_DASHBOARD_DATA = 'SET_DASHBOARD_DATA';
export const SET_DASHBOARD_LOADING = 'SET_DASHBOARD_LOADING';
export const SET_DASHBOARD_SYNCING = 'SET_DASHBOARD_SYNCING';

export interface DashboardState {
  loading: boolean;
  isSyncing: boolean;
  lastSync: string;
  unreadNotifications: number | '';
  todaySchedule: {
    visitId?: string;
    visitsCount: number | '';
    completedCount?: number;
    nextVisitTime?: string;
    nextVisitLocation?: string;
    nextVisitDate?: string;
    nextVisitAddress?: string;
    nextVisitLatitude?: number;
    nextVisitLongitude?: number;
  };
  taskAlerts: {
    totalCount: number;
    overdueCount: number;
    atRiskCount: number;
  };
  pendingAssignments: {
    count: number;
    description: string;
  };
  weeklyCalendar: CalendarDayItem[];
  performance: {
    slaAdherencePercentage: number | '';
    claimsClosed: {
      current: number | '';
      total: number | '';
    };
    pendingReports: number | '';
  };
}

const initialState: DashboardState = {
  loading: false,
  isSyncing: false,
  lastSync: '',
  unreadNotifications: '',
  todaySchedule: {
    visitsCount: '',
    completedCount: 0,
    nextVisitTime: '',
    nextVisitLocation: '',
  },
  taskAlerts: {
    totalCount: 0,
    overdueCount: 0,
    atRiskCount: 0,
  },
  pendingAssignments: {
    count: 0,
    description: '',
  },
  weeklyCalendar: [],
  performance: {
    slaAdherencePercentage: '',
    claimsClosed: {
      current: '',
      total: '',
    },
    pendingReports: '',
  },
};

const dashboardReducer = (state = initialState, action: any): DashboardState => {
  switch (action.type) {
    case SET_DASHBOARD_LOADING:
      return {
        ...state,
        loading: action.payload,
      };
    case SET_DASHBOARD_SYNCING:
      return {
        ...state,
        isSyncing: action.payload,
      };
    case SET_DASHBOARD_DATA:
      return {
        ...state,
        ...action.payload,
      };
    default:
      return state;
  }
};

export default dashboardReducer;
