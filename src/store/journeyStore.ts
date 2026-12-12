import { useSelector } from 'react-redux';
import { store, RootState } from './store';
import {
  JourneyLocationPoint,
  TravelVehicleMode,
} from '../utils/locationHelper';
import { JourneyItem, JourneyState, JourneyStatus } from './reducers/journey';
import {
  initJourneysAction,
  startJourneyAction,
  stopJourneyAction,
  deleteJourneyAction,
} from './actions/journey';

export type { JourneyStatus, JourneyItem };

export interface JourneyStoreHook extends JourneyState {
  initJourneys: (grNo: string) => void;
  startJourney: (
    grNo: string,
    startLocation: JourneyLocationPoint,
    title?: string,
    vehicleMode?: TravelVehicleMode
  ) => JourneyItem;
  stopJourney: (
    grNo: string,
    journeyId: string,
    endLocation: JourneyLocationPoint,
    distanceKm?: number,
    routeSummary?: string
  ) => void;
  deleteJourney: (grNo: string, journeyId: string) => void;
}

const journeyActions = {
  initJourneys: (grNo: string) => store.dispatch(initJourneysAction(grNo)),
  startJourney: (
    grNo: string,
    startLocation: JourneyLocationPoint,
    title?: string,
    vehicleMode: TravelVehicleMode = 'driving'
  ) => store.dispatch(startJourneyAction(grNo, startLocation, title, vehicleMode) as any),
  stopJourney: (
    grNo: string,
    journeyId: string,
    endLocation: JourneyLocationPoint,
    distanceKm?: number,
    routeSummary?: string
  ) =>
    store.dispatch(
      stopJourneyAction(grNo, journeyId, endLocation, distanceKm, routeSummary)
    ),
  deleteJourney: (grNo: string, journeyId: string) =>
    store.dispatch(deleteJourneyAction(grNo, journeyId)),
};

export function useJourneyStore(): JourneyStoreHook;
export function useJourneyStore<T>(selector: (state: JourneyStoreHook) => T): T;
export function useJourneyStore<T>(
  selector?: (state: JourneyStoreHook) => T
): T | JourneyStoreHook {
  const journey = useSelector((state: RootState) => state.journey);
  const combined: JourneyStoreHook = { ...journey, ...journeyActions };
  return selector ? selector(combined) : combined;
}

useJourneyStore.getState = (): JourneyStoreHook => ({
  ...store.getState().journey,
  ...journeyActions,
});
