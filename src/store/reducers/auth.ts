export const LOG_IN = 'LOG_IN';
export const LOG_OUT = 'LOG_OUT';
export const FORCE_UPDATE = 'FORCE_UPDATE';
export const SET_AUTH_DATA = 'SET_AUTH_DATA';

export interface UpdateState {
  data: string;
  title: string;
  message: string;
  status: boolean;
}

export interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  userDetail: any | null;
  updateState: UpdateState;
}

const initialState: AuthState = {
  accessToken: null,
  refreshToken: null,
  userDetail: null,
  updateState: {
    data: '',
    title: '',
    message: '',
    status: true,
  },
};

const authReducer = (state = initialState, action: any): AuthState => {
  switch (action.type) {
    case FORCE_UPDATE:
      return {
        ...state,
        updateState: action.payload,
      };
    case LOG_IN:
      return {
        ...state,
        accessToken: action.payload.token || null,
        userDetail: action.payload.userDetail || {
          userId: action.payload.userId || 0,
          firstName: action.payload.userName || '',
        },
      };
    case SET_AUTH_DATA:
      return {
        ...state,
        accessToken: action.payload.accessToken,
        refreshToken: action.payload.refreshToken || null,
        userDetail: action.payload.userDetail || null,
      };
    case LOG_OUT:
      return {
        ...initialState,
      };
    default:
      return state;
  }
};

export default authReducer;
