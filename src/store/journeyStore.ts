import { create } from 'zustand';
import {
  calculateDistanceKm,
  JourneyLocationPoint,
  TravelVehicleMode,
} from '../utils/locationHelper';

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

interface JourneyStoreState {
  journeysByGr: Record<string, JourneyItem[]>;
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

export const useJourneyStore = create<JourneyStoreState>((set, get) => ({
  journeysByGr: {},

  initJourneys: (grNo) => {
    if (!get().journeysByGr[grNo]) {
      set((state) => ({
        journeysByGr: {
          ...state.journeysByGr,
          [grNo]: [],
        },
      }));
    }
  },

  startJourney: (grNo, startLocation, title, vehicleMode = 'driving') => {
    const existing = get().journeysByGr[grNo] ?? [];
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

    set((state) => ({
      journeysByGr: {
        ...state.journeysByGr,
        [grNo]: [newJourney, ...(state.journeysByGr[grNo] ?? [])],
      },
    }));

    return newJourney;
  },

  stopJourney: (grNo, journeyId, endLocation, distanceKm, routeSummary) => {
    set((state) => {
      const list = state.journeysByGr[grNo] ?? [];
      const updated = list.map((item) => {
        if (item.id !== journeyId) {
          return item;
        }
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
        journeysByGr: {
          ...state.journeysByGr,
          [grNo]: updated,
        },
      };
    });
  },

  deleteJourney: (grNo, journeyId) => {
    set((state) => ({
      journeysByGr: {
        ...state.journeysByGr,
        [grNo]: (state.journeysByGr[grNo] ?? []).filter((j) => j.id !== journeyId),
      },
    }));
  },
}));
