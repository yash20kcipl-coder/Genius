import moment from 'moment';
import {
  SET_DASHBOARD_DATA,
  SET_DASHBOARD_LOADING,
  SET_DASHBOARD_SYNCING,
} from '../reducers/dashboard';
import { AppDispatch } from '../store';
import apiClient from '../../api/apiClient';
import { getLogDetails } from '../../services/apiService';
import { checkInternetConnection } from '../../utils/networkHelper';
import { CalendarDayItem, DashboardPerformanceData } from '../../screens/Dashboard/types';

const EMPTY_PERFORMANCE: DashboardPerformanceData = {
  slaAdherencePercentage: '',
  claimsClosed: { current: '', total: '' },
  pendingReports: '',
};

const mapPerformanceData = (perf: any): DashboardPerformanceData => {
  if (!perf) return EMPTY_PERFORMANCE;

  return {
    slaAdherencePercentage: perf.slaPercentage ?? '',
    slaTargetPercentage: perf.slaTargetPercentage,
    isSlaAboveTarget: perf.isSlaAboveTarget,
    claimsClosed: {
      current: perf.surveysDone ?? '',
      total: perf.totalSurveys ?? '',
    },
    pendingReports: perf.pendingActiveCount ?? '',
  };
};

const mapWeeklyCalendarData = (weekData: any): CalendarDayItem[] | undefined => {
  if (!Array.isArray(weekData?.days)) return undefined;

  return weekData.days.map((d: any): CalendarDayItem => ({
    day: d.day ?? '',
    date: Number(d.date ?? 0),
    fullDate: d.fullDate,
    isToday: Boolean(d.isToday),
    count: typeof d.count === 'number' ? d.count : 0,
    isSelected: Boolean(d.isToday),
  }));
};

export const fetchDashboardDataAction = (userId?: number | null, isRefresh = false) => {
  return async (dispatch: AppDispatch) => {
    if (!userId) return;

    const isOnline = await checkInternetConnection();
    if (!isOnline) {
      dispatch({ type: SET_DASHBOARD_LOADING, payload: false });
      dispatch({ type: SET_DASHBOARD_SYNCING, payload: false });
      return;
    }

    dispatch({
      type: isRefresh ? SET_DASHBOARD_SYNCING : SET_DASHBOARD_LOADING,
      payload: true,
    });

    try {
      const fromDate = `${moment().startOf('isoWeek').format('YYYY-MM-DD')}T00:00:00.000Z`;
      const toDate = `${moment().endOf('isoWeek').format('YYYY-MM-DD')}T23:59:59.000Z`;

      const [dashboardResult, performanceResult, weekScheduleResult] =
        await Promise.allSettled([
          apiClient.post('/api/mobile/Survey/GetSurveyorDashboard', {
            req: { id: userId },
            log: getLogDetails(userId),
          }),
          apiClient.post('/api/mobile/Survey/GetSurveyorPerformance', {
            req: { userId },
            log: getLogDetails(userId),
          }),
          apiClient.post('/api/mobile/Survey/GetMonthSchedule', {
            req: {
              userId,
              fromDate,
              toDate,
              isWeekly: true,
            },
            log: getLogDetails(userId),
          }),
        ]);

      const dashboardRes = dashboardResult.status === 'fulfilled' ? dashboardResult.value?.data : null;
      const performanceRes = performanceResult.status === 'fulfilled' ? performanceResult.value?.data : null;
      const weekScheduleRes = weekScheduleResult.status === 'fulfilled' ? weekScheduleResult.value?.data : null;

      const resData = dashboardRes?.status ? dashboardRes.data : null;
      const perfData = performanceRes?.status ? performanceRes.data : null;
      const weekData = weekScheduleRes?.status ? weekScheduleRes.data : null;

      if (!resData && !perfData && !weekData) return;

      const payload: Record<string, any> = {
        lastSync: moment().format('hh:mm A'),
        performance: mapPerformanceData(perfData),
      };

      if (resData) {
        payload.unreadNotifications = resData.unreadNotifications ?? '';
        payload.todaySchedule = resData.todaySchedule ?? { visitsCount: '' };
        payload.taskAlerts = resData.taskAlerts ?? {
          totalCount: 0,
          atRiskCount: 0,
          overdueCount: 0,
        };
        payload.pendingAssignments = resData.pendingAssignments ?? {
          count: 0,
          description: '',
        };
      }

      const mappedWeekCalendar = mapWeeklyCalendarData(weekData);
      if (mappedWeekCalendar) {
        payload.weeklyCalendar = mappedWeekCalendar;
      }

      dispatch({
        type: SET_DASHBOARD_DATA,
        payload,
      });
    } catch (e) {
      console.warn('Dashboard API fetch error:', e);
    } finally {
      dispatch({ type: SET_DASHBOARD_LOADING, payload: false });
      dispatch({ type: SET_DASHBOARD_SYNCING, payload: false });
    }
  };
};
