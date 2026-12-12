import {
  ADD_MOCK_DOCUMENT,
  REMOVE_MOCK_DOCUMENT,
  RESET_MOCK_DOCUMENTS,
  MockDocument,
} from '../reducers/mockSurveyor';

export const addMockDocumentAction = (doc: Omit<MockDocument, 'documentId'>): {
  type: string;
  payload: MockDocument;
} => ({
  type: ADD_MOCK_DOCUMENT,
  payload: {
    ...doc,
    documentId: Date.now(),
  },
});

export const removeMockDocumentAction = (documentId: number) => ({
  type: REMOVE_MOCK_DOCUMENT,
  payload: documentId,
});

export const resetMockDocumentsAction = () => ({
  type: RESET_MOCK_DOCUMENTS,
});
