import { useSelector } from 'react-redux';
import { store, persistor, RootState, AppDispatch } from './store';
import { AuthState } from './reducers/auth';
import { AssignmentState } from './reducers/assignment';
import {
  loginAction,
  setAuthDataAction,
  logoutAction,
} from './actions/auth';
import {
  fetchProjectSettingsAction,
  fetchSurveyRequestsAction,
  fetchStatusEnumsAction,
  acceptAssignmentAction,
  rejectAssignmentAction,
  setInProgressAction,
  completeAssignmentAction,
  fetchSurveyDetailsAction,
  endSurveyActionThunk,
} from './actions/assignment';

export { store, persistor };
export type { RootState, AppDispatch };

export interface AuthStoreHook extends AuthState {
  isAuthenticated: boolean;
  token: string | null;
  userId: number | null;
  userName: string;
  mobile: string;
  employeeCode: string | null;
  designation: string | null;
  email: string | null;
  userAvatar: string | null;
  setMobile: (mobile: string) => void;
  login: (name: string, token?: string, userId?: number) => Promise<void>;
  setAuthData: (params: {
    accessToken: string;
    refreshToken?: string;
    userName?: string;
    userId?: number;
    mobile?: string;
    employeeCode?: string;
    designation?: string;
    email?: string;
    userDetail?: any;
  }) => Promise<void>;
  logout: () => Promise<void>;
}

const deriveAuthFields = (auth: AuthState) => {
  const detail = auth.userDetail || {};
  const fullName = `${detail.firstName || ''} ${detail.lastName || ''}`.trim();
  return {
    ...auth,
    isAuthenticated: Boolean(auth.accessToken),
    token: auth.accessToken,
    userId: detail.userId ?? null,
    userName: fullName,
    mobile: detail.mobile || '',
    employeeCode: detail.employeeCode || null,
    designation: detail.designation || null,
    email: detail.officeEmail || null,
    userAvatar: detail.avatarUrl || null,
  };
};

const authActions = {
  setMobile: (_mobile: string) => {},
  login: (name: string, token?: string, userId?: number) =>
    store.dispatch(loginAction(name, token, userId) as any),
  setAuthData: (params: Parameters<typeof setAuthDataAction>[0]) =>
    store.dispatch(setAuthDataAction(params) as any),
  logout: () => store.dispatch(logoutAction() as any),
};

export function useAuthStore(): AuthStoreHook;
export function useAuthStore<T>(selector: (state: AuthStoreHook) => T): T;
export function useAuthStore<T>(selector?: (state: AuthStoreHook) => T): T | AuthStoreHook {
  const auth = useSelector((state: RootState) => state.auth);
  const combined: AuthStoreHook = { ...deriveAuthFields(auth), ...authActions };
  return selector ? selector(combined) : combined;
}

useAuthStore.getState = (): AuthStoreHook => ({
  ...deriveAuthFields(store.getState().auth),
  ...authActions,
});

export interface AssignmentStoreHook extends AssignmentState {
  fetchProjectSettings: (userId?: number) => Promise<void>;
  fetchSurveyRequests: (userId: number, status: number | number[]) => Promise<void>;
  fetchStatusEnums: () => Promise<void>;
  acceptAssignment: (userId: number, investigatorId: number) => Promise<boolean>;
  rejectAssignment: (userId: number, investigatorId: number, reason: string) => Promise<boolean>;
  setInProgress: (id: string) => Promise<string | null>;
  completeAssignment: (id: string) => Promise<string | null>;
  fetchSurveyDetails: (id: string) => Promise<void>;
  endSurveyAction: (id: string, remark: string) => Promise<string | null>;
}

const assignmentActions = {
  fetchProjectSettings: (userId = 0) =>
    store.dispatch(fetchProjectSettingsAction(userId) as any),
  fetchSurveyRequests: (userId: number, status: number | number[]) =>
    store.dispatch(fetchSurveyRequestsAction(userId, status) as any),
  fetchStatusEnums: () => store.dispatch(fetchStatusEnumsAction() as any),
  acceptAssignment: (userId: number, investigatorId: number) =>
    store.dispatch(acceptAssignmentAction(userId, investigatorId) as any),
  rejectAssignment: (userId: number, investigatorId: number, reason: string) =>
    store.dispatch(rejectAssignmentAction(userId, investigatorId, reason) as any),
  setInProgress: (id: string) => store.dispatch(setInProgressAction(id) as any),
  completeAssignment: (id: string) => store.dispatch(completeAssignmentAction(id) as any),
  fetchSurveyDetails: (id: string) => store.dispatch(fetchSurveyDetailsAction(id) as any),
  endSurveyAction: (id: string, remark: string) =>
    store.dispatch(endSurveyActionThunk(id, remark) as any),
};

export function useAssignmentStore(): AssignmentStoreHook;
export function useAssignmentStore<T>(selector: (state: AssignmentStoreHook) => T): T;
export function useAssignmentStore<T>(
  selector?: (state: AssignmentStoreHook) => T
): T | AssignmentStoreHook {
  const assignment = useSelector((state: RootState) => state.assignment);
  const combined: AssignmentStoreHook = { ...assignment, ...assignmentActions };
  return selector ? selector(combined) : combined;
}

useAssignmentStore.getState = (): AssignmentStoreHook => ({
  ...store.getState().assignment,
  ...assignmentActions,
});

export * from './scheduleStore';
