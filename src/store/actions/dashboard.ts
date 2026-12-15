import moment from 'moment';
import {
  SET_DASHBOARD_DATA,
  SET_DASHBOARD_LOADING,
  SET_DASHBOARD_SYNCING,
} from '../reducers/dashboard';
import { AppDispatch } from '../store';
import apiClient from '../../api/apiClient';
import { getLogDetails } from '../../services/apiService';

export const fetchDashboardDataAction = (userId?: number | null, isRefresh = false) => {
  return async (dispatch: AppDispatch) => {
    if (!userId) return;

    dispatch({
      type: isRefresh ? SET_DASHBOARD_SYNCING : SET_DASHBOARD_LOADING,
      payload: true,
    });

    try {
      const response = await apiClient.post('/api/mobile/Survey/GetSurveyorDashboard', {
        req: { id: userId },
        log: getLogDetails(userId),
      });
      // const response = await apiClient.post('/api/mobile/Survey/GetTodaySurvey', {
      //   req: { id: userId },
      //   log: getLogDetails(userId),
      // });

      const resData = response.data?.data;
      if (response.data?.status && resData) {
        const lastSync = moment().format('hh:mm A');

        dispatch({
          type: SET_DASHBOARD_DATA,
          payload: {
            lastSync,
            unreadNotifications: resData.unreadNotifications ?? '',
            todaySchedule: resData.todaySchedule ?? { visitsCount: '' },
            taskAlerts: resData.taskAlerts ?? {
              totalCount: 0,
              atRiskCount: 0,
              overdueCount: 0,
            },
            pendingAssignments: resData.pendingAssignments ?? {
              count: 0,
              description: '',
            },
            ...(Array.isArray(resData.weeklyCalendar)
              ? { weeklyCalendar: resData.weeklyCalendar }
              : {}),
            performance: resData.performance ?? {
              slaAdherencePercentage: '',
              claimsClosed: { current: '', total: '' },
              pendingReports: '',
            },
          },
        });
      }
    } catch (e) {
      console.warn('Dashboard API fetch error:', e);
    } finally {
      dispatch({ type: SET_DASHBOARD_LOADING, payload: false });
      dispatch({ type: SET_DASHBOARD_SYNCING, payload: false });
    }
  };
};
