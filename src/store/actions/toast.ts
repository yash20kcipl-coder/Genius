import Toast from 'react-native-toast-message';
import { SHOW_TOAST, HIDE_TOAST } from '../reducers/toast';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export const showToastAction = (
  message: string,
  type: ToastType = 'info',
  title?: string
) => {
  Toast.show({
    type,
    text1: title ?? message,
    text2: title ? message : undefined,
    position: 'top',
    visibilityTime: 3200,
    autoHide: true,
    topOffset: 55,
  });
  return {
    type: SHOW_TOAST,
    payload: message,
  };
};

export const hideToastAction = () => {
  Toast.hide();
  return {
    type: HIDE_TOAST,
  };
};
