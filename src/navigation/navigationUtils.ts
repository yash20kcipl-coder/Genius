import { RootStackParamList } from '../types';
import { CommonActions, createNavigationContainerRef, StackActions } from '@react-navigation/native';

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

let navigationQueue: Array<{ name: string; params?: any }> = [];

export function onNavigationReady() {
  while (navigationQueue.length > 0) {
    const next = navigationQueue.shift();
    if (next) {
      try {
        (navigationRef as any).navigate(next.name, next.params);
      } catch (err) {
        console.error('Failed to execute queued navigation:', err);
      }
    }
  }
}

export function navigate(name: string, params?: any) {
  if (navigationRef.isReady()) {
    (navigationRef as any).navigate(name, params);
  } else {
    navigationQueue.push({ name, params });
  }
}

export function replace(name: string, params?: any) {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(StackActions.replace(name, params));
  }
}

export function reset(name: string, params?: any) {
  if (navigationRef.isReady()) {
    navigationRef.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name, params }],
      })
    );
  }
}

export function goBack() {
  if (navigationRef.isReady() && navigationRef.canGoBack()) {
    navigationRef.goBack();
  }
}

export function resetArray(routes: Array<{ name: string; params?: any }>) {
  if (navigationRef.isReady() && routes.length > 0) {
    navigationRef.dispatch(
      CommonActions.reset({
        index: routes.length - 1,
        routes,
      })
    );
  }
}
