export type ExpenseCategory =
  | 'fuel'
  | 'toll'
  | 'local_transport'
  | 'food'
  | 'accommodation'
  | 'communication'
  | 'other';

export type ExpenseStatus = 'submitted' | 'approved' | 'returned' | 'paid';

export interface ExpenseGpsLocation {
  latitude: number;
  longitude: number;
  address?: string;
  timestamp?: string;
}

export interface MileageDetails {
  journeyDistanceKm: number;
  ratePerKm: number;
  claimableAmount: number;
  isOverridden: boolean;
  overrideDistanceKm?: number;
  overrideReason?: string;
}

export interface ExpenseItem {
  id: string;
  claimId: string;
  category: ExpenseCategory;
  amount: number;
  description: string;
  date: string; // YYYY-MM-DD
  time: string; // hh:mm A
  status: ExpenseStatus;
  receiptPhotoUri?: string;
  gpsLocation: ExpenseGpsLocation;
  mileage?: MileageDetails;
  approverRemarks?: string;
  approvedDate?: string;
  paidDate?: string;
  returnedDate?: string;
}

export interface NewExpensePayload {
  claimId: string;
  category: ExpenseCategory;
  amount: number;
  description: string;
  receiptPhotoUri?: string;
  gpsLocation: ExpenseGpsLocation;
  mileage?: MileageDetails;
}

export interface ExpenseDraftEntry {
  id: string;
  category: ExpenseCategory;
  amount: string;
  description: string;
  receiptPhotoUri?: string;
  isMileageOverridden?: boolean;
  overrideDistance?: string;
  overrideReason?: string;
}
