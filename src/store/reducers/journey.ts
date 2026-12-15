import {
  calculateDistanceKm,
  JourneyLocationPoint,
  TravelVehicleMode,
} from '../../utils/locationHelper';
export const STOP_JOURNEY = 'STOP_JOURNEY';
export const INIT_JOURNEYS = 'INIT_JOURNEYS';
export const START_JOURNEY = 'START_JOURNEY';
export const SET_JOURNEY_LOADING = 'SET_JOURNEY_LOADING';
export const SET_JOURNEYS_FOR_GR = 'SET_JOURNEYS_FOR_GR';
export const SET_SELECTED_JOURNEY = 'SET_SELECTED_JOURNEY';

export type JourneyStatus = 'in_progress' | 'completed';

export interface JourneyItem {
  id: string;
  journeyId?: number;
  surveyId?: number;
  grNo: string;
  title: string;
  status: JourneyStatus;
  vehicleMode: TravelVehicleMode;
  startTime: string;
  endTime?: string;
  startLocation: JourneyLocationPoint;
  endLocation?: JourneyLocationPoint;
  distanceKm?: number;
  routeSummary?: string;
}

export interface JourneyState {
  journeysByGr: Record<string, JourneyItem[]>;
  selectedJourney: JourneyItem | null;
  loading: boolean;
}

const initialState: JourneyState = {
  journeysByGr: {},
  selectedJourney: null,
  loading: false,
};

const journeyReducer = (state = initialState, action: any): JourneyState => {
  switch (action.type) {
    case INIT_JOURNEYS: {
      const grNo = action.payload;
      if (state.journeysByGr[grNo]) return state;
      return {
        ...state,
        journeysByGr: {
          ...state.journeysByGr,
          [grNo]: [],
        },
      };
    }
    case START_JOURNEY: {
      const { grNo, newJourney } = action.payload;
      return {
        ...state,
        journeysByGr: {
          ...state.journeysByGr,
          [grNo]: [newJourney, ...(state.journeysByGr[grNo] ?? [])],
        },
      };
    }
    case STOP_JOURNEY: {
      const { grNo, journeyId, endLocation, distanceKm, routeSummary } = action.payload;
      const list = state.journeysByGr[grNo] ?? [];
      const updated = list.map((item) => {
        if (item.id !== journeyId) return item;
        const computedDistance =
          distanceKm ?? calculateDistanceKm(item.startLocation, endLocation);
        return {
          ...item,
          status: 'completed' as const,
          endTime: new Date().toISOString(),
          endLocation,
          distanceKm: computedDistance,
          routeSummary,
        };
      });
      return {
        ...state,
        journeysByGr: {
          ...state.journeysByGr,
          [grNo]: updated,
        },
      };
    }
    case SET_JOURNEY_LOADING:
      return {
        ...state,
        loading: action.payload,
      };
    case SET_JOURNEYS_FOR_GR: {
      const { grNo, journeys } = action.payload;
      const hasServerInProgress = journeys.some(
        (j: JourneyItem) => j.status === 'in_progress'
      );
      const activeLocal = hasServerInProgress
        ? []
        : (state.journeysByGr[grNo] ?? []).filter(
            (j) => j.status === 'in_progress' && !j.journeyId
          );
      return {
        ...state,
        journeysByGr: {
          ...state.journeysByGr,
          [grNo]: [...activeLocal, ...journeys],
        },
      };
    }
    case SET_SELECTED_JOURNEY:
      return {
        ...state,
        selectedJourney: action.payload,
      };
    default:
      return state;
  }
};

export default journeyReducer;
