import { WifiOff } from 'lucide-react-native';
import Toast from 'react-native-toast-message';
import { useNetworkStatus } from './src/hooks';
import { StyleSheet, View } from 'react-native';
import React, { useEffect, useRef } from 'react';
import { Provider, useDispatch } from 'react-redux';
import { showToast } from './src/store/actions/toast';
import AppNavigator from './src/navigation/AppNavigator';
import { PersistGate } from 'redux-persist/integration/react';
import { AppText, toastConfig } from './src/components/common';
import { store, persistor, AppDispatch } from './src/store/store';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { syncOfflineDataAction } from './src/store/actions/syncActions';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { processOfflineActionQueue, processOfflineQueue, } from './src/services/offlineSyncService';

const OfflineSyncManager: React.FC = () => {
  const insets = useSafeAreaInsets();
  const network = useNetworkStatus();
  const wasOfflineRef = useRef(false);
  const dispatch = useDispatch<AppDispatch>();

  useEffect(() => {
    if (wasOfflineRef.current && !network.isOffline) {
      dispatch(syncOfflineDataAction()).then((result) => {
        if (result?.syncedCount && result.syncedCount > 0) {
          showToast(
            'Back Online',
            `Synced ${result.syncedCount} offline update${result.syncedCount > 1 ? 's' : ''}.`,
            'success'
          );
        }
      });
    }
    wasOfflineRef.current = network.isOffline;
  }, [dispatch, network.isOffline]);

  useEffect(() => {
    // Global sync interval: checks and uploads offline actions & files every 10 seconds
    const interval = setInterval(async () => {
      try {
        const actionCount = await processOfflineActionQueue();
        const uploadCount = await processOfflineQueue();
        const total = actionCount + uploadCount;
        if (total > 0) {
          console.log(`[Global Sync] Auto-synced ${total} offline items successfully!`);
        }
      } catch (err) {
        console.error('[Global Sync] Error processing offline queue:', err);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  if (!network.isOffline) {
    return null;
  }

  return (
    <View
      pointerEvents="none"
      style={[styles.offlineBanner, { paddingTop: Math.max(insets.top, 6) }]}
    >
      <WifiOff size={13} color="#FFFFFF" strokeWidth={2.3} />
      <AppText style={styles.offlineBannerText}>
        Offline mode — showing cached data
      </AppText>
    </View>
  );
};

export default function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <KeyboardProvider>
          <SafeAreaProvider>
            <AppNavigator />
            <OfflineSyncManager />
            <Toast config={toastConfig} topOffset={55} />
          </SafeAreaProvider>
        </KeyboardProvider>
      </PersistGate>
    </Provider>
  );
}

const styles = StyleSheet.create({
  offlineBanner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: '#B91C1C',
    paddingBottom: 6,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    zIndex: 999,
  },
  offlineBannerText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
});
