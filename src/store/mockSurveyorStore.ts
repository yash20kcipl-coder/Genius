import { useSelector } from 'react-redux';
import { store, RootState } from './store';
import {
  MockDocument,
  INITIAL_MOCK_DOCUMENTS,
  MockSurveyorState,
} from './reducers/mockSurveyor';
import {
  addMockDocumentAction,
  removeMockDocumentAction,
  resetMockDocumentsAction,
} from './actions/mockSurveyor';

export type { MockDocument };
export { INITIAL_MOCK_DOCUMENTS };

export interface MockSurveyorStoreHook extends MockSurveyorState {
  addDocument: (doc: Omit<MockDocument, 'documentId'>) => MockDocument;
  removeDocument: (documentId: number) => void;
  resetDocuments: () => void;
}

const mockSurveyorActions = {
  addDocument: (doc: Omit<MockDocument, 'documentId'>) => {
    const action = addMockDocumentAction(doc);
    store.dispatch(action);
    return action.payload;
  },
  removeDocument: (documentId: number) =>
    store.dispatch(removeMockDocumentAction(documentId)),
  resetDocuments: () => store.dispatch(resetMockDocumentsAction()),
};

export function useMockSurveyorStore(): MockSurveyorStoreHook;
export function useMockSurveyorStore<T>(selector: (state: MockSurveyorStoreHook) => T): T;
export function useMockSurveyorStore<T>(
  selector?: (state: MockSurveyorStoreHook) => T
): T | MockSurveyorStoreHook {
  const mockSurveyor = useSelector((state: RootState) => state.mockSurveyor);
  const combined: MockSurveyorStoreHook = { ...mockSurveyor, ...mockSurveyorActions };
  return selector ? selector(combined) : combined;
}

useMockSurveyorStore.getState = (): MockSurveyorStoreHook => ({
  ...store.getState().mockSurveyor,
  ...mockSurveyorActions,
});
