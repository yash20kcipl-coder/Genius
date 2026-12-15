import { AssignmentStatus } from "../../GeniusCrawford/src/types";

export type VisitStatus = 'completed' | 'on_time' | 'at_risk' | 'overdue' | 'upcoming';

export type LOBType = 'Motor' | 'Home' | 'Health' | 'Fire' | 'Marine' | 'Engineering';

export interface CoSurveyor {
  id: string;
  name: string;
  initials: string;
  role?: string;
  phone?: string;
}

export interface TravelGap {
  duration: string; // e.g. "35 min"
  distance: string; // e.g. "2.4 km"
  trafficCondition?: 'normal' | 'moderate' | 'heavy';
}

export interface LossLocation {
  address: string;
  city: string;
  state: string;
  pincode?: string;
  latitude: number;
  longitude: number;
}

export interface VisitItem {
  id: string;
  claimId: string; // e.g. 'IN98-FRPS-2608-0136'
  time: string; // e.g. '10:30 AM'
  endTime?: string; // e.g. '11:45 AM'
  insuranceCompany: string; // e.g. 'Shree Insurance Co.'
  insuredName: string; // e.g. 'Ramesh Patel'
  insuredPhone: string; // e.g. '+91 98765 43210'
  distance: string; // e.g. '2.4 km'
  lob?: LOBType;
  status: VisitStatus;
  date: string; // YYYY-MM-DD
  lossLocation: LossLocation;
  coSurveyors: CoSurveyor[];
  adminInstructions: string;
  travelToNext?: TravelGap;
  lossType?: string;
  description?: string;
  insuredEmail?: string;
  insuredAddress?: string;
  contactName?: string;
  contactPhone?: string;
  grNo?: string;
  activeSurveyId?: number;

  totalHours?: number;
  vehicleType?: string;
  petrolPrice?: string;
  hotelNights?: string;
  journeysHours?: number;
  journeysDistance?: number;
  rawStartDateTime?: string,
  resolvedStatus?: AssignmentStatus;
}

export interface AvailabilitySetting {
  startDate: string;
  endDate: string;
  isUnavailable: boolean;
  notes?: string;
}

export interface ProposeDateRequest {
  claimId: string;
  proposedDate: string;
  reason?: string;
}

export interface ScheduleSyncState {
  isConnected: boolean;
  lastSyncTime: string;
  isSyncing: boolean;
  scheduleUpdated: boolean;
  newAssignments: boolean;
  statusSynced: boolean;
  messagesSynced: boolean;
}

export type CalendarViewMode = 'day' | 'week' | 'month';
