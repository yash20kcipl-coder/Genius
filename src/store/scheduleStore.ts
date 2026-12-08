import { create } from 'zustand';
import {
  VisitItem,
  CalendarViewMode,
  AvailabilitySetting,
  ScheduleSyncState,
  VisitStatus,
  ProposeDateRequest,
} from '../types/schedule';
import {
  getInitialMockVisits,
  generateMockVisitsForDate,
  INITIAL_AVAILABILITY,
  INITIAL_SYNC_STATE,
} from '../screens/Schedule/mockData';
import dayjs from 'dayjs';

interface ScheduleStoreState {
  visits: VisitItem[];
  currentView: CalendarViewMode;
  selectedDate: string; // 'YYYY-MM-DD'
  availability: AvailabilitySetting;
  syncState: ScheduleSyncState;
  
  // Actions
  setCurrentView: (view: CalendarViewMode) => void;
  setSelectedDate: (date: string) => void;
  getVisitById: (id: string) => VisitItem | undefined;
  getVisitsForDate: (date: string) => VisitItem[];
  getVisitsForWeek: (startDate: string) => VisitItem[];
  updateVisitStatus: (visitId: string, status: VisitStatus) => void;
  toggleAvailability: (val?: boolean) => void;
  setAvailabilityDates: (startDate: string, endDate: string) => void;
  proposeVisitDate: (req: ProposeDateRequest) => Promise<boolean>;
  triggerSync: () => Promise<void>;
}

export const useScheduleStore = create<ScheduleStoreState>((set, get) => ({
  visits: getInitialMockVisits(),
  currentView: 'week',
  selectedDate: dayjs().format('YYYY-MM-DD'),
  availability: INITIAL_AVAILABILITY,
  syncState: INITIAL_SYNC_STATE,

  setCurrentView: (view) => set({ currentView: view }),

  setSelectedDate: (date) => set({ selectedDate: date }),

  getVisitById: (id) => {
    return get().visits.find((v) => v.id === id || v.claimId === id);
  },

  getVisitsForDate: (date) => {
    const existing = get().visits.filter((v) => v.date === date);
    if (existing.length === 0) {
      const generated = generateMockVisitsForDate(date);
      set((state) => ({ visits: [...state.visits, ...generated] }));
      return generated;
    }
    return existing;
  },

  getVisitsForWeek: (startDate) => {
    const start = dayjs(startDate);
    const end = start.add(6, 'day');

    let allVisits = [...get().visits];
    let hasNew = false;
    for (let i = 0; i < 7; i++) {
      const dStr = start.add(i, 'day').format('YYYY-MM-DD');
      if (!allVisits.some((v) => v.date === dStr)) {
        const added = generateMockVisitsForDate(dStr);
        allVisits.push(...added);
        hasNew = true;
      }
    }
    if (hasNew) {
      set({ visits: allVisits });
    }

    return allVisits.filter((v) => {
      const vDate = dayjs(v.date);
      return (vDate.isSame(start, 'day') || vDate.isAfter(start, 'day')) &&
             (vDate.isSame(end, 'day') || vDate.isBefore(end, 'day'));
    });
  },

  updateVisitStatus: (visitId, status) => {
    set((state) => ({
      visits: state.visits.map((v) => (v.id === visitId ? { ...v, status } : v)),
    }));
  },

  toggleAvailability: (val) => {
    set((state) => ({
      availability: {
        ...state.availability,
        isUnavailable: val !== undefined ? val : !state.availability.isUnavailable,
      },
    }));
  },

  setAvailabilityDates: (startDate, endDate) => {
    set((state) => ({
      availability: {
        ...state.availability,
        startDate,
        endDate,
      },
    }));
  },

  proposeVisitDate: async (req) => {
    // In production this POSTs to the branch admin proposal endpoint
    await new Promise((resolve) => setTimeout(resolve, 600));
    return true;
  },

  triggerSync: async () => {
    set((state) => ({
      syncState: { ...state.syncState, isSyncing: true },
    }));

    await new Promise((resolve) => setTimeout(resolve, 800));

    set((state) => ({
      syncState: {
        ...state.syncState,
        isSyncing: false,
        lastSyncTime: dayjs().format('hh:mm A'),
        scheduleUpdated: true,
        newAssignments: true,
        statusSynced: true,
        messagesSynced: true,
      },
    }));
  },
}));
