import {
  processOfflineActionQueue,
  processOfflineQueue,
} from '../../services/offlineSyncService';
import { AppDispatch, RootState } from '../store';
import { fetchSurveyRequestsAction } from './assignment';

export const syncOfflineDataAction = () => {
  return async (dispatch: AppDispatch, getState: () => RootState) => {
    try {
      const actionCount = await processOfflineActionQueue();
      const uploadCount = await processOfflineQueue();
      const syncedCount = actionCount + uploadCount;
      const userId = getState().auth.userDetail?.userId;
      const filter = getState().assignment.currentStatusFilter || [5, 3, 1];
      if (userId) {
        await dispatch(fetchSurveyRequestsAction(userId, filter));
      }
      return { syncedCount };
    } catch (e) {
      console.warn('Offline sync degraded:', e);
      return { syncedCount: 0, error: e };
    }
  };
};
