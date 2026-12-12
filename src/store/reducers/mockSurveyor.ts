export const ADD_MOCK_DOCUMENT = 'ADD_MOCK_DOCUMENT';
export const REMOVE_MOCK_DOCUMENT = 'REMOVE_MOCK_DOCUMENT';
export const RESET_MOCK_DOCUMENTS = 'RESET_MOCK_DOCUMENTS';

export interface MockDocument {
  documentId: number;
  surveyId: number;
  name: string;
  type: 'image' | 'pdf' | 'video' | 'excel';
  size: string;
  uri: string;
  uploadedDateTime: string;
  status: 'Approved' | 'Pending Review';
}

export const INITIAL_MOCK_DOCUMENTS: MockDocument[] = [
  {
    documentId: 1,
    surveyId: 101,
    name: 'Front_Bumper_Impact_Crush.jpg',
    type: 'image',
    size: '2.4 MB',
    uri: 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800',
    uploadedDateTime: '2026-10-20T11:45:00Z',
    status: 'Approved',
  },
  {
    documentId: 2,
    surveyId: 101,
    name: 'Subframe_Engine_Bay_Scan.mp4',
    type: 'video',
    size: '14.8 MB',
    uri: 'https://www.w3schools.com/html/mov_bbb.mp4',
    uploadedDateTime: '2026-10-20T11:52:00Z',
    status: 'Pending Review',
  },
  {
    documentId: 3,
    surveyId: 101,
    name: 'Crawford_Preliminary_Estimate.pdf',
    type: 'pdf',
    size: '640 KB',
    uri: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    uploadedDateTime: '2026-10-20T12:05:00Z',
    status: 'Approved',
  },
  {
    documentId: 4,
    surveyId: 101,
    name: 'OEM_Replacement_Parts_BOM.xlsx',
    type: 'excel',
    size: '185 KB',
    uri: 'https://example.com/parts.xlsx',
    uploadedDateTime: '2026-10-20T12:15:00Z',
    status: 'Approved',
  },
  {
    documentId: 5,
    surveyId: 101,
    name: 'Chassis_VIN_Punch_Plate.jpg',
    type: 'image',
    size: '1.9 MB',
    uri: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800',
    uploadedDateTime: '2026-10-20T12:20:00Z',
    status: 'Pending Review',
  },
  {
    documentId: 6,
    surveyId: 102,
    name: 'Towing_Service_Bill_And_FIR.pdf',
    type: 'pdf',
    size: '1.1 MB',
    uri: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    uploadedDateTime: '2026-10-18T16:00:00Z',
    status: 'Approved',
  },
  {
    documentId: 7,
    surveyId: 102,
    name: 'Dismantled_Coolant_Radiator.jpg',
    type: 'image',
    size: '3.1 MB',
    uri: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=800',
    uploadedDateTime: '2026-10-18T16:20:00Z',
    status: 'Approved',
  },
];

export interface MockSurveyorState {
  documents: MockDocument[];
}

const initialState: MockSurveyorState = {
  documents: INITIAL_MOCK_DOCUMENTS,
};

const mockSurveyorReducer = (state = initialState, action: any): MockSurveyorState => {
  switch (action.type) {
    case ADD_MOCK_DOCUMENT:
      return {
        ...state,
        documents: [action.payload, ...state.documents],
      };
    case REMOVE_MOCK_DOCUMENT:
      return {
        ...state,
        documents: state.documents.filter((d) => d.documentId !== action.payload),
      };
    case RESET_MOCK_DOCUMENTS:
      return {
        ...state,
        documents: INITIAL_MOCK_DOCUMENTS,
      };
    default:
      return state;
  }
};

export default mockSurveyorReducer;
