export interface DashboardUserData {
  name: string;
  avatarUrl?: string;
  isOnline: boolean;
  lastSync: string;
  unreadNotifications: number;
}

export interface DashboardScheduleData {
  visitsCount: number;
}

export interface DashboardTaskAlertsData {
  totalCount: number;
  overdueCount: number;
  atRiskCount: number;
}

export interface DashboardPendingAssignmentsData {
  count: number;
  description: string;
}

export interface CalendarDayItem {
  day: string;
  date: number;
  count: number;
  isSelected?: boolean;
  fullDate?: string;
  isToday?: boolean;
}

export interface DashboardPerformanceData {
  slaAdherencePercentage: number;
  claimsClosed: {
    current: number;
    total: number;
  };
  pendingReports: number;
}

export interface DashboardQuickActionItem {
  id: string;
  title: string;
  type: 'survey' | 'photo' | 'expense' | 'message';
  color: string;
  route?: string;
  subtitle?: string;
  badge?: number | string;
}

export interface DashboardData {
  user: DashboardUserData;
  todaySchedule: DashboardScheduleData;
  taskAlerts: DashboardTaskAlertsData;
  pendingAssignments: DashboardPendingAssignmentsData;
  weeklyCalendar: CalendarDayItem[];
  performance: DashboardPerformanceData;
  quickActions: DashboardQuickActionItem[];
}

export const DASHBOARD_MOCK_DATA: DashboardData = {
  user: {
    name: 'Jay Dhimar',
    isOnline: true,
    lastSync: '11:24 AM',
    unreadNotifications: 1,
  },
  todaySchedule: {
    visitsCount: 3,
  },
  taskAlerts: {
    totalCount: 2,
    overdueCount: 1,
    atRiskCount: 1,
  },
  pendingAssignments: {
    count: 2,
    description: 'Awaiting Accept/Decline',
  },
  weeklyCalendar: [
    { day: 'Mon', date: 7, count: 3, isSelected: true, fullDate: '2026-09-07' },
    { day: 'Tue', date: 8, count: 2, fullDate: '2026-09-08' },
    { day: 'Wed', date: 9, count: 4, fullDate: '2026-09-09' },
    { day: 'Thu', date: 10, count: 3, fullDate: '2026-09-10' },
    { day: 'Fri', date: 11, count: 2, fullDate: '2026-09-11' },
    { day: 'Sat', date: 12, count: 1, fullDate: '2026-09-12' },
    { day: 'Sun', date: 13, count: 0, fullDate: '2026-09-13' },
  ],
  performance: {
    slaAdherencePercentage: 92,
    claimsClosed: {
      current: 18,
      total: 20,
    },
    pendingReports: 2,
  },
  quickActions: [
    {
      id: 'start-survey',
      title: 'Start Survey',
      subtitle: "Today's visits",
      type: 'survey',
      color: '#16A34A',
      route: 'MyAssignment',
    },
    // {
    //   id: 'upload-photo',
    //   title: 'Upload Photo',
    //   subtitle: 'Field media',
    //   type: 'photo',
    //   color: '#2563EB',
    //   route: 'CaptureMedia',
    // },
    {
      id: 'add-expense',
      title: 'Add Expense',
      subtitle: 'Log receipts',
      type: 'expense',
      color: '#EA580C',
      route: 'LogExpense',
    },
    // {
    //   id: 'messages',
    //   title: 'Messages',
    //   subtitle: '1 unread alert',
    //   type: 'message',
    //   color: '#7C3AED',
    //   badge: 1,
    // },
  ],
};
