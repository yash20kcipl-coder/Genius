import { create } from 'zustand';
import Toast from 'react-native-toast-message';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

/**
 * Displays a global toast notification using react-native-toast-message.
 */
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

interface ToastState {
  visible: boolean;
  message: string;
  show: (message: string, type?: ToastType, title?: string) => void;
  hide: () => void;
}

export const useToastStore = create<ToastState>((set) => ({
  visible: false,
  message: '',
  show: (message, type = 'info', title) => {
    showToast(title ?? message, title ? message : undefined, type);
    set({ visible: true, message });
  },
  hide: () => {
    Toast.hide();
    set({ visible: false });
  },
}));
