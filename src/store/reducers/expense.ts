import { ExpenseItem } from '../../types/expense';

export const ADD_EXPENSE = 'ADD_EXPENSE';
export const ADD_MULTIPLE_EXPENSES = 'ADD_MULTIPLE_EXPENSES';
export const DELETE_EXPENSE = 'DELETE_EXPENSE';

export interface ExpenseState {
  expenses: ExpenseItem[];
  mileageRatePerKm: number;
  autoGpsDistanceKm: number;
  autoGpsLocation: {
    latitude: number;
    longitude: number;
    address: string;
  };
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

const initialState: ExpenseState = {
  expenses: INITIAL_EXPENSES,
  mileageRatePerKm: 12,
  autoGpsDistanceKm: 45.6,
  autoGpsLocation: {
    latitude: 23.0225,
    longitude: 72.5714,
    address: 'Plot 42, GIDC Industrial Estate, Vatva, Ahmedabad',
  },
};

const expenseReducer = (state = initialState, action: any): ExpenseState => {
  switch (action.type) {
    case ADD_EXPENSE:
      return {
        ...state,
        expenses: [action.payload, ...state.expenses],
      };
    case ADD_MULTIPLE_EXPENSES:
      return {
        ...state,
        expenses: [...action.payload, ...state.expenses],
      };
    case DELETE_EXPENSE:
      return {
        ...state,
        expenses: state.expenses.filter((e) => e.id !== action.payload),
      };
    default:
      return state;
  }
};

export default expenseReducer;
