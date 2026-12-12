import {
  INIT_JOURNEYS,
  START_JOURNEY,
  STOP_JOURNEY,
  SET_JOURNEY_LOADING,
  SET_JOURNEYS_FOR_GR,
  SET_SELECTED_JOURNEY,
  JourneyItem,
} from '../reducers/journey';
import {
  JourneyLocationPoint,
  TravelVehicleMode,
} from '../../utils/locationHelper';
import apiClient from '../../api/apiClient';
import { RootState, AppDispatch } from '../store';
import { getLogDetails } from '../../services/apiService';

const TRAVEL_MODE_TO_ID: Record<TravelVehicleMode, number> = {
  driving: 1,
  two_wheeler: 2,
  bus: 3,
  train: 4,
  walking: 5,
};

const ID_TO_TRAVEL_MODE: Record<number, TravelVehicleMode> = {
  1: 'driving',
  2: 'two_wheeler',
  3: 'bus',
  4: 'train',
  5: 'walking',
};

const mapApiJourneyToItem = (raw: any, grNo: string, index = 0): JourneyItem => {
  const numericId = Number(raw?.journeyId ?? raw?.id ?? 0);
  return {
    id: numericId > 0 ? `journey-${numericId}` : `journey-api-${index}-${Date.now()}`,
    journeyId: numericId > 0 ? numericId : undefined,
    surveyId: raw?.surveyId ? Number(raw.surveyId) : undefined,
    grNo,
    title: raw?.title || `Surveyor Journey #${numericId || index + 1}`,
    status: raw?.endDateTime ? 'completed' : 'in_progress',
    vehicleMode: ID_TO_TRAVEL_MODE[Number(raw?.travelBy)] ?? 'driving',
    startTime: raw?.startDateTime || new Date().toISOString(),
    endTime: raw?.endDateTime || undefined,
    startLocation: {
      latitude: Number(raw?.startLatitude) || 0,
      longitude: Number(raw?.startLongitude) || 0,
      address: raw?.startAddress || '',
    },
    endLocation:
      raw?.endLatitude !== undefined && raw?.endLongitude !== undefined
        ? {
          latitude: Number(raw.endLatitude) || 0,
          longitude: Number(raw.endLongitude) || 0,
          address: raw?.endAddress || '',
        }
        : undefined,
    distanceKm:
      raw?.journeyDistance !== undefined ? Number(raw.journeyDistance) : undefined,
  };
};

export const initJourneysAction = (grNo: string) => ({
  type: INIT_JOURNEYS,
  payload: grNo,
});

export const startJourneyAction = (
  grNo: string,
  startLocation: JourneyLocationPoint,
  title?: string,
  vehicleMode: TravelVehicleMode = 'driving'
) => {
  return (dispatch: AppDispatch, getState: () => RootState): JourneyItem => {
    const existing = getState().journey.journeysByGr[grNo] ?? [];
    const journeyNumber = existing.length + 1;
    const newJourney: JourneyItem = {
      id: `journey-${Date.now()}`,
      grNo,
      title: title?.trim() || `Surveyor Journey #${journeyNumber}`,
      status: 'in_progress',
      vehicleMode,
      startTime: new Date().toISOString(),
      startLocation,
    };

    dispatch({
      type: START_JOURNEY,
      payload: { grNo, newJourney },
    });

    return newJourney;
  };
};

export const stopJourneyAction = (
  grNo: string,
  journeyId: string,
  endLocation: JourneyLocationPoint,
  distanceKm?: number,
  routeSummary?: string
) => ({
  type: STOP_JOURNEY,
  payload: { grNo, journeyId, endLocation, distanceKm, routeSummary },
});

export const fetchAllJourneysAction = (
  grNo: string,
  surveyId?: number,
  userId?: number | null,
  options?: {
    skipRecords?: string;
    takeRecords?: string;
    searchTerm?: string;
    isExport?: boolean;
  }
) => {
  return async (dispatch: AppDispatch): Promise<JourneyItem[]> => {
    if (!surveyId) return [];
    dispatch({ type: SET_JOURNEY_LOADING, payload: true });
    try {
      const response = await apiClient.post('/api/Journey/GetAllJourney', {
        req: {
          id: 0,
          surveyId,
          isExport: options?.isExport ?? false,
          searchTerm: options?.searchTerm ?? '',
          skipRecords: options?.skipRecords ?? '0',
          takeRecords: options?.takeRecords ?? '50',
        },
        log: getLogDetails(userId ?? undefined),
      });
      const res = response.data;

      const listRaw = Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res?.data?.items)
          ? res.data.items
          : [];

      const mapped = listRaw.map((item: any, idx: number) =>
        mapApiJourneyToItem(item, grNo, idx)
      );

      if (res?.status) {
        dispatch({
          type: SET_JOURNEYS_FOR_GR,
          payload: { grNo, journeys: mapped },
        });
      }
      return mapped;
    } catch (e) {
      console.warn('GetAllJourney API error:', e);
      return [];
    } finally {
      dispatch({ type: SET_JOURNEY_LOADING, payload: false });
    }
  };
};

export const fetchJourneyByIdAction = (
  grNo: string,
  journeyId: number,
  surveyId?: number,
  userId?: number | null
) => {
  return async (dispatch: AppDispatch): Promise<JourneyItem | null> => {
    dispatch({ type: SET_JOURNEY_LOADING, payload: true });
    try {
      const response = await apiClient.post('/api/Journey/GetJourneyById', {
        req: {
          id: journeyId,
          searchTerm: '',
          isExport: false,
          takeRecords: '1',
          skipRecords: '0',
          surveyId: surveyId ?? 0,
        },
        log: getLogDetails(userId ?? undefined),
      });
      const res = response.data;

      if (res?.status && res?.data) {
        const mapped = mapApiJourneyToItem(res.data, grNo);
        dispatch({ type: SET_SELECTED_JOURNEY, payload: mapped });
        return mapped;
      }
      return null;
    } catch (e) {
      console.warn('GetJourneyById API error:', e);
      return null;
    } finally {
      dispatch({ type: SET_JOURNEY_LOADING, payload: false });
    }
  };
};

export const saveJourneyAction = (
  grNo: string,
  journey: JourneyItem,
  surveyId?: number,
  userId?: number | null
) => {
  return async (dispatch: AppDispatch): Promise<boolean> => {
    const resolvedSurveyId = surveyId ?? journey.surveyId ?? 0;
    if (!resolvedSurveyId) return false;

    const reqData = {
      surveyId: resolvedSurveyId,
      startDateTime: journey.startTime,
      journeyId: journey.journeyId ?? 0,
      endAddress: journey.endLocation?.address || '',
      startAddress: journey.startLocation.address || '',
      startLatitude: String(journey.startLocation.latitude),
      travelBy: TRAVEL_MODE_TO_ID[journey.vehicleMode] ?? 1,
      startLongitude: String(journey.startLocation.longitude),
      endDateTime: journey.endTime || new Date().toISOString(),
      journeyDistance: Number((journey.distanceKm ?? 0).toFixed(2)),
      endLatitude: String(journey.endLocation?.latitude ?? journey.startLocation.latitude),
      endLongitude: String(journey.endLocation?.longitude ?? journey.startLocation.longitude),
    };

    try {
      const response = await apiClient.post('/api/Journey/SaveJourney', {
        req: reqData,
        log: getLogDetails(userId ?? undefined),
      });
      const res = response.data;
      if (res?.status) {
        await dispatch(fetchAllJourneysAction(grNo, resolvedSurveyId, userId));
        return true;
      }
      return false;
    } catch (e) {
      console.warn('SaveJourney API error:', e);
      return false;
    }
  };
};
