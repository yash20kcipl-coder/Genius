import { useSelector } from 'react-redux';
import { store, RootState } from './store';
import { ToastState } from './reducers/toast';
import { showToastAction, hideToastAction, ToastType } from './actions/toast';

export type { ToastType };

export const showToast = (
  title: string,
  message?: string,
  type: ToastType = 'info'
) => {
  store.dispatch(showToastAction(message ?? title, type, message ? title : undefined));
};

export interface ToastStoreHook extends ToastState {
  show: (message: string, type?: ToastType, title?: string) => void;
  hide: () => void;
}

const toastActions = {
  show: (message: string, type: ToastType = 'info', title?: string) => {
    store.dispatch(showToastAction(message, type, title));
  },
  hide: () => {
    store.dispatch(hideToastAction());
  },
};

export function useToastStore(): ToastStoreHook;
export function useToastStore<T>(selector: (state: ToastStoreHook) => T): T;
export function useToastStore<T>(
  selector?: (state: ToastStoreHook) => T
): T | ToastStoreHook {
  const toast = useSelector((state: RootState) => state.toast);
  const combined: ToastStoreHook = { ...toast, ...toastActions };
  return selector ? selector(combined) : combined;
}

useToastStore.getState = (): ToastStoreHook => ({
  ...store.getState().toast,
  ...toastActions,
});
