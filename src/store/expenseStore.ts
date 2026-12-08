import { create } from 'zustand';
import dayjs from 'dayjs';
import {
  ExpenseItem,
  ExpenseCategory,
  ExpenseStatus,
  NewExpensePayload,
} from '../types/expense';

interface ExpenseSummary {
  total: number;
  approved: number;
  submitted: number;
  returned: number;
  paid: number;
}

interface ExpenseStoreState {
  expenses: ExpenseItem[];
  mileageRatePerKm: number;
  autoGpsDistanceKm: number;
  autoGpsLocation: {
    latitude: number;
    longitude: number;
    address: string;
  };

  // Actions
  addExpense: (payload: NewExpensePayload) => Promise<ExpenseItem>;
  addMultipleExpenses: (payloads: NewExpensePayload[]) => Promise<ExpenseItem[]>;
  getExpenseById: (id: string) => ExpenseItem | undefined;
  getExpensesByStatus: (status: ExpenseStatus | 'all') => ExpenseItem[];
  getExpenseSummary: () => ExpenseSummary;
  deleteExpense: (id: string) => void;
}

const INITIAL_EXPENSES: ExpenseItem[] = [
  {
    id: 'exp-001',
    claimId: 'IN98-FRPS-2608-0136',
    category: 'fuel',
    amount: 850,
    description: 'Fuel for site inspection at Vatva GIDC',
    date: '2026-09-07',
    time: '11:15 AM',
    status: 'approved',
    receiptPhotoUri:
      'https://images.unsplash.com/photo-1607344645866-009c320c5ab8?w=500&auto=format&fit=crop&q=60',
    gpsLocation: {
      latitude: 23.0225,
      longitude: 72.5714,
      address: 'Plot 42, Vatva Industrial Phase-II, Ahmedabad',
    },
    mileage: {
      journeyDistanceKm: 45.6,
      ratePerKm: 12,
      claimableAmount: 547.2,
      isOverridden: false,
    },
    approvedDate: '08 Sep 2026',
    approverRemarks: 'Approved as per standard cluster travel policy.',
  },
  {
    id: 'exp-002',
    claimId: 'IN98-FRPS-2608-0136',
    category: 'toll',
    amount: 320,
    description: 'Expressway fastag toll plaza charges',
    date: '2026-09-05',
    time: '09:40 AM',
    status: 'approved',
    receiptPhotoUri:
      'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?w=500&auto=format&fit=crop&q=60',
    gpsLocation: {
      latitude: 22.9868,
      longitude: 72.5029,
      address: 'SP Ring Road Toll Plaza, Ahmedabad',
    },
    approvedDate: '06 Sep 2026',
  },
  {
    id: 'exp-003',
    claimId: 'IN98-FRPS-2608-0136',
    category: 'food',
    amount: 450,
    description: 'Working lunch during all-day plant survey',
    date: '2026-09-02',
    time: '01:30 PM',
    status: 'paid',
    receiptPhotoUri:
      'https://images.unsplash.com/photo-1544816155-12df9643f363?w=500&auto=format&fit=crop&q=60',
    gpsLocation: {
      latitude: 23.0338,
      longitude: 72.585,
      address: 'Hotel Highway Comforts, Vatva',
    },
    approvedDate: '03 Sep 2026',
    paidDate: '07 Sep 2026',
  },
  {
    id: 'exp-004',
    claimId: 'IN98-FRPS-2608-0136',
    category: 'accommodation',
    amount: 2500,
    description: 'Overnight hotel stay for outstation fire assessment',
    date: '2026-08-28',
    time: '08:20 PM',
    status: 'returned',
    receiptPhotoUri:
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500&auto=format&fit=crop&q=60',
    gpsLocation: {
      latitude: 22.3072,
      longitude: 73.1812,
      address: 'Sayaji Hotel, Vadodara Bypass',
    },
    returnedDate: '30 Aug 2026',
    approverRemarks:
      'Original tax invoice required with organization GSTIN number. Please re-submit with tax bill.',
  },
  {
    id: 'exp-005',
    claimId: 'IN98-FRPS-2608-0136',
    category: 'local_transport',
    amount: 280,
    description: 'Auto fare from railway station to inspection site',
    date: '2026-08-25',
    time: '10:15 AM',
    status: 'approved',
    gpsLocation: {
      latitude: 23.0225,
      longitude: 72.5714,
      address: 'Kalupur Station to Naroda, Ahmedabad',
    },
    approvedDate: '26 Aug 2026',
  },
];

export const useExpenseStore = create<ExpenseStoreState>((set, get) => ({
  expenses: INITIAL_EXPENSES,
  mileageRatePerKm: 12, // Org configured rate
  autoGpsDistanceKm: 45.6, // Auto calculated GPS route distance
  autoGpsLocation: {
    latitude: 23.0225,
    longitude: 72.5714,
    address: 'Plot 42, GIDC Industrial Estate, Vatva, Ahmedabad',
  },

  addExpense: async (payload) => {
    // Simulate slight API latency
    await new Promise((resolve) => setTimeout(resolve, 500));

    const newExpense: ExpenseItem = {
      id: `exp-${Date.now()}`,
      claimId: payload.claimId || 'IN98-FRPS-2608-0136',
      category: payload.category,
      amount: payload.amount,
      description: payload.description,
      date: dayjs().format('YYYY-MM-DD'),
      time: dayjs().format('hh:mm A'),
      status: 'submitted',
      receiptPhotoUri: payload.receiptPhotoUri,
      gpsLocation: payload.gpsLocation,
      mileage: payload.mileage,
    };

    set((state) => ({
      expenses: [newExpense, ...state.expenses],
    }));

    return newExpense;
  },

  addMultipleExpenses: async (payloads) => {
    await new Promise((resolve) => setTimeout(resolve, 600));

    const newItems: ExpenseItem[] = payloads.map((payload, idx) => ({
      id: `exp-${Date.now()}-${idx}`,
      claimId: payload.claimId || 'IN98-FRPS-2608-0136',
      category: payload.category,
      amount: payload.amount,
      description: payload.description,
      date: dayjs().format('YYYY-MM-DD'),
      time: dayjs().format('hh:mm A'),
      status: 'submitted',
      receiptPhotoUri: payload.receiptPhotoUri,
      gpsLocation: payload.gpsLocation,
      mileage: payload.mileage,
    }));

    set((state) => ({
      expenses: [...newItems, ...state.expenses],
    }));

    return newItems;
  },

  getExpenseById: (id) => {
    return get().expenses.find((e) => e.id === id);
  },

  getExpensesByStatus: (status) => {
    const list = get().expenses;
    if (status === 'all') return list;
    return list.filter((e) => e.status === status);
  },

  getExpenseSummary: () => {
    const list = get().expenses;
    const total = list.reduce((acc, curr) => acc + curr.amount, 0);
    const approved = list
      .filter((e) => e.status === 'approved')
      .reduce((acc, curr) => acc + curr.amount, 0);
    const submitted = list
      .filter((e) => e.status === 'submitted')
      .reduce((acc, curr) => acc + curr.amount, 0);
    const returned = list
      .filter((e) => e.status === 'returned')
      .reduce((acc, curr) => acc + curr.amount, 0);
    const paid = list
      .filter((e) => e.status === 'paid')
      .reduce((acc, curr) => acc + curr.amount, 0);

    return { total, approved, submitted, returned, paid };
  },

  deleteExpense: (id) => {
    set((state) => ({
      expenses: state.expenses.filter((e) => e.id !== id),
    }));
  },
}));
