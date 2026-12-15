export interface DashboardUserData {
  userName: string;
  lastSync: string;
  userAvatar?: string;
  unreadNotifications: number | '';
  [key: string]: any;
}

export interface DashboardScheduleData {
  visitsCount: number | '';
}

export interface DashboardTaskAlertsData {
  totalCount: number;
  atRiskCount: number;
  overdueCount: number;
}

export interface DashboardPendingAssignmentsData {
  count: number;
  description: string;
}

export interface CalendarDayItem {
  day: string;
  date: number;
  fullDate?: string;
  isToday?: boolean;
  count: number | 'NA';
  isSelected?: boolean;
}

export interface DashboardPerformanceData {
  slaAdherencePercentage: number | '';
  slaTargetPercentage?: number;
  isSlaAboveTarget?: boolean;
  claimsClosed: {
    current: number | '';
    total: number | '';
  };
  pendingReports: number | '';
}

export interface DashboardQuickActionItem {
  id: string;
  title: string;
  color: string;
  route?: string;
  subtitle?: string;
  badge?: number | string;
  type: 'survey' | 'photo' | 'expense' | 'message';
}

export interface DashboardData {
  user: DashboardUserData;
  weeklyCalendar: CalendarDayItem[];
  taskAlerts: DashboardTaskAlertsData;
  todaySchedule: DashboardScheduleData;
  performance: DashboardPerformanceData;
  quickActions: DashboardQuickActionItem[];
  pendingAssignments: DashboardPendingAssignmentsData;
}
