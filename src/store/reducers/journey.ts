import {
  calculateDistanceKm,
  JourneyLocationPoint,
  TravelVehicleMode,
} from '../../utils/locationHelper';

export const INIT_JOURNEYS = 'INIT_JOURNEYS';
export const START_JOURNEY = 'START_JOURNEY';
export const STOP_JOURNEY = 'STOP_JOURNEY';
export const DELETE_JOURNEY = 'DELETE_JOURNEY';

export type JourneyStatus = 'in_progress' | 'completed';

export interface JourneyItem {
  id: string;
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
}

const initialState: JourneyState = {
  journeysByGr: {},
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
    case DELETE_JOURNEY: {
      const { grNo, journeyId } = action.payload;
      return {
        ...state,
        journeysByGr: {
          ...state.journeysByGr,
          [grNo]: (state.journeysByGr[grNo] ?? []).filter((j) => j.id !== journeyId),
        },
      };
    }
    default:
      return state;
  }
};

export default journeyReducer;
