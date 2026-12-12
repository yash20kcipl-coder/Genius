import Toast from 'react-native-toast-message';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export const showToast = (
  title: string,
  message?: string,
  type: ToastType = 'info'
) => {
  Toast.show({
    type,
    text1: title,
    text2: message,
    position: 'top',
    visibilityTime: 3200,
    autoHide: true,
    topOffset: 55,
  });
};

export const hideToast = () => {
  Toast.hide();
};
