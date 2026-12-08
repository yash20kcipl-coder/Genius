import React, { useEffect } from 'react';
import Toast from 'react-native-toast-message';
import { toastConfig } from './src/components/common';
import AppNavigator from './src/navigation/AppNavigator';
import { SafeAreaProvider } from 'react-native-safe-area-context';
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
    <SafeAreaProvider>
      <AppNavigator />
      <Toast config={toastConfig} topOffset={55} />
    </SafeAreaProvider>
  );
}
