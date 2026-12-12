import { Provider } from 'react-redux';
import React, { useEffect } from 'react';
import Toast from 'react-native-toast-message';
import { store, persistor } from './src/store/store';
import { toastConfig } from './src/components/common';
import AppNavigator from './src/navigation/AppNavigator';
import { PersistGate } from 'redux-persist/integration/react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { KeyboardProvider } from 'react-native-keyboard-controller';
import { processOfflineQueue } from './src/services/offlineSyncService';

export default function App() {
  useEffect(() => {
    // Global sync interval: checks and uploads offline queue every 10 seconds
    const interval = setInterval(async () => {
      try {
        const syncCount = await processOfflineQueue();
        if (syncCount > 0) {
          console.log(`[Global Sync] Auto-uploaded ${syncCount} offline files successfully!`);
        }
      } catch (err) {
        console.error('[Global Sync] Error processing offline queue:', err);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <KeyboardProvider>
          <SafeAreaProvider>
            <AppNavigator />
            <Toast config={toastConfig} topOffset={55} />
          </SafeAreaProvider>
        </KeyboardProvider>
      </PersistGate>
    </Provider>
  );
}
