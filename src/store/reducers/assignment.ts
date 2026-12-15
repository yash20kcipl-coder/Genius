import { Assignment } from '../../types';
import type { MockDocumentItem } from '../../screens/Surveyor/components/SurveyorDetailsMockSection';

export const SET_PROJECT_SETTINGS = 'SET_PROJECT_SETTINGS';
export const SET_STATUS_ENUMS = 'SET_STATUS_ENUMS';
export const SET_CURRENT_STATUS_FILTER = 'SET_CURRENT_STATUS_FILTER';
export const SET_ASSIGNMENTS = 'SET_ASSIGNMENTS';
export const UPDATE_ASSIGNMENT_ITEM = 'UPDATE_ASSIGNMENT_ITEM';
export const SET_ASSIGNMENTS_LOADING = 'SET_ASSIGNMENTS_LOADING';
export const SET_LAST_SYNC = 'SET_LAST_SYNC';
export const SET_SURVEY_DOCUMENTS = 'SET_SURVEY_DOCUMENTS';

export interface AssignmentState {
  loading: boolean;
  lastSync: string;
  totalCount: number;
  thisMonthCount: number;
  assignments: Assignment[];
  isSurveyorApprovalRequired: boolean;
  statusEnumMap: { [name: string]: number };
  currentStatusFilter: number | number[] | null;
  surveyDocuments: Record<number, MockDocumentItem[]>;
}

const initialState: AssignmentState = {
  totalCount: 0,
  lastSync: 'NA',
  loading: false,
  assignments: [],
  thisMonthCount: 0,
  statusEnumMap: {},
  surveyDocuments: {},
  currentStatusFilter: null,
  isSurveyorApprovalRequired: true,
};

const assignmentReducer = (state = initialState, action: any): AssignmentState => {
  switch (action.type) {
    case SET_ASSIGNMENTS_LOADING:
      return {
        ...state,
        loading: action.payload,
      };
    case SET_PROJECT_SETTINGS:
      return {
        ...state,
        isSurveyorApprovalRequired: action.payload,
      };
    case SET_STATUS_ENUMS:
      return {
        ...state,
        statusEnumMap: action.payload,
      };
    case SET_CURRENT_STATUS_FILTER:
      return {
        ...state,
        currentStatusFilter: action.payload,
      };
    case SET_ASSIGNMENTS:
      return {
        ...state,
        assignments: action.payload.assignments,
        totalCount: action.payload.totalCount,
        thisMonthCount: action.payload.thisMonthCount,
      };
    case UPDATE_ASSIGNMENT_ITEM:
      return {
        ...state,
        assignments: state.assignments.map((a) =>
          a.id === action.payload.id ? { ...a, ...action.payload.updates } : a
        ),
      };
    case SET_LAST_SYNC:
      return {
        ...state,
        lastSync: action.payload,
      };
    case SET_SURVEY_DOCUMENTS:
      return {
        ...state,
        surveyDocuments: {
          ...state.surveyDocuments,
          [action.payload.surveyId]: action.payload.documents,
        },
      };
    default:
      return state;
  }
};

export default assignmentReducer;
