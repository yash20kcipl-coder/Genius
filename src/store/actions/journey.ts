import {
  JourneyLocationPoint,
  TravelVehicleMode,
} from '../../utils/locationHelper';
import {
  INIT_JOURNEYS,
  START_JOURNEY,
  STOP_JOURNEY,
  DELETE_JOURNEY,
  JourneyItem,
} from '../reducers/journey';
import { RootState, AppDispatch } from '../store';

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

export const deleteJourneyAction = (grNo: string, journeyId: string) => ({
  type: DELETE_JOURNEY,
  payload: { grNo, journeyId },
});
