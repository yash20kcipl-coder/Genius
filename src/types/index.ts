import { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Login: undefined;
  OTPVerification: { mobile: string };
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  SurveyorDetail: { grNo: string; status: AssignmentStatus };
  SurveyorDetailMock?: { grNo?: string; status?: AssignmentStatus };
  CaptureMedia: { grNo: string };
  CaptureMediaMock?: { grNo?: string; visitId?: string };
  Notifications: undefined;
  Profile: undefined;
  TodaySurvey: undefined;
  ScheduleVisitDetail?: Partial<Assignment> & { visitId?: string };
  VisitDetail?: Partial<Assignment> & { visitId?: string };
  Availability: undefined;
  ScheduleSync: undefined;
  OverdueTasks: undefined;
  PendingAssignments: undefined;
  LogExpense: { claimId?: string; visitId?: string } | undefined;
  ExpenseHistory: undefined;
};

export * from './schedule';
export * from './expense';

export type MainTabParamList = {
  Home: undefined;
  Schedule: { initialView?: 'day' | 'week' | 'month'; selectedDate?: string } | undefined;
  MyAssignment: undefined;
};

export type AssignmentStatus =
  | 'pending'
  | 'accepted'
  | 'in_progress'
  | 'completed'
  | 'rejected';

export interface Assignment {
  id: string;
  grNo: string;
  type: string;
  description: string;
  location: string;
  date: string;
  status: AssignmentStatus;
  timeLeft?: string; // e.g. "53 min left"
  insuredName?: string;
  insuredPhone?: string;
  insuredEmail?: string;
  insuredAddress?: string;
  incidentAddress?: string;
  incidentDate?: string;
  contactName?: string;
  contactPhone?: string;
  startDateTime?: string;
  completedDateTime?: string;
  rawStartDateTime?: string;
  rawAssignedDate?: string;
  rawSurveyDate?: string;
  surveyId?: number;
  claimId?: number;
  surveyStartDateTime?: string | null;
  surveyEndDateTime?: string | null;
  surveys?: any[];
}

export interface UploadFile {
  uri: string;
  name: string;
  type: string;
  size?: number;
}
