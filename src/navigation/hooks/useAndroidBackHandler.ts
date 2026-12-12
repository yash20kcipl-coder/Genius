import { useEffect, useRef } from 'react';
import { BackHandler, Platform, ToastAndroid } from 'react-native';
import { goBack, navigationRef } from '../navigationUtils';

/**
 * Handles Android hardware back presses:
 * - Double-tap back on Home exits the app.
 * - Otherwise pops the active navigator if possible.
 */
export const useAndroidBackHandler = () => {
  const lastBackPressTime = useRef(0);

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const onBackPress = () => {
      if (!navigationRef.isReady()) return false;

      const currentRoute = navigationRef.getCurrentRoute();
      if (currentRoute?.name === 'Home') {
        const now = Date.now();
        if (now - lastBackPressTime.current < 2000) {
          BackHandler.exitApp();
          return true;
        }
        lastBackPressTime.current = now;
        ToastAndroid.show('Press back again to exit', ToastAndroid.SHORT);
        return true;
      }

      if (navigationRef.canGoBack()) {
        goBack();
        return true;
      }

      return false;
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => backHandler.remove();
  }, []);
};
