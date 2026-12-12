export const SHOW_TOAST = 'SHOW_TOAST';
export const HIDE_TOAST = 'HIDE_TOAST';

export interface ToastState {
  visible: boolean;
  message: string;
}

const initialState: ToastState = {
  visible: false,
  message: '',
};

const toastReducer = (state = initialState, action: any): ToastState => {
  switch (action.type) {
    case SHOW_TOAST:
      return {
        ...state,
        visible: true,
        message: action.payload,
      };
    case HIDE_TOAST:
      return {
        ...state,
        visible: false,
      };
    default:
      return state;
  }
};

export default toastReducer;
