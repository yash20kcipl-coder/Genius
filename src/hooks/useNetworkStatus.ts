import { useState, useEffect, useCallback, useMemo } from 'react';
import NetInfo, {
  NetInfoState,
  NetInfoStateType,
} from '@react-native-community/netinfo';
import {
  NetworkQuality,
  NetworkStatusColors,
  getNetworkQuality,
  getNetworkStatusColors,
  getNetworkStatusLabel,
  checkNetworkPing,
} from '../utils/networkHelper';

export interface UseNetworkStatusOptions {
  /** Format of status label: 'short' ('Online', 'Low', 'Offline') or 'long' ('Online', 'Low Connection', 'Offline') */
  labelFormat?: 'short' | 'long';
  /** If set, forces this status (e.g. for testing or explicit overrides) */
  overrideStatus?: NetworkQuality;
  /** Optionally run an active ping check on connection changes to detect slow latency */
  enablePingCheck?: boolean;
  /** Latency threshold in ms above which connection is considered 'low' (default: 1500) */
  highLatencyThresholdMs?: number;
  /** Custom ping URL for ping latency checks */
  pingUrl?: string;
}

export interface NetworkStatusResult {
  /** Connection quality: 'online' (green), 'low' (yellow), 'offline' (red) */
  status: NetworkQuality;
  /** Formatted label text ('Online' | 'Low' | 'Offline') */
  label: string;
  /** Color styles for dot, text, badge background, and border */
  colors: NetworkStatusColors;
  /** Shortcut for dot color (hex) */
  dotColor: string;
  /** Shortcut for text color (hex) */
  textColor: string;
  /** Shortcut for background color (hex) */
  backgroundColor: string;
  /** Shortcut for border color (hex) */
  borderColor: string;
  /** True when status is 'online' (green) */
  isOnline: boolean;
  /** True when status is 'low' (yellow) */
  isLow: boolean;
  /** True when status is 'offline' (red) */
  isOffline: boolean;
  /** Whether device has an active network link */
  isConnected: boolean;
  /** Whether the internet is reachable */
  isInternetReachable: boolean | null;
  /** Type of connection (wifi, cellular, none, etc.) */
  connectionType: NetInfoStateType | string;
  /** Measured roundtrip latency in ms (if ping check is enabled) */
  latencyMs: number | null;
  /** Raw NetInfo state */
  rawState: NetInfoState | null;
  /** Re-fetch connection status manually */
  refresh: () => Promise<void>;
}

/**
 * Hook to monitor internet connection quality with 3 states:
 * - Green ('online'): Good connection
 * - Yellow ('low'): Weak signal, 2G/3G, high latency, or unstable reachability
 * - Red ('offline'): No network or unreachable
 */
export const useNetworkStatus = (
  options: UseNetworkStatusOptions = {}
): NetworkStatusResult => {
  const {
    labelFormat = 'short',
    overrideStatus,
    enablePingCheck = false,
    highLatencyThresholdMs = 1500,
    pingUrl,
  } = options;

  const [netState, setNetState] = useState<NetInfoState | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);

  const evaluateState = useCallback(
    async (state: NetInfoState) => {
      setNetState((prev) => {
        if (
          prev &&
          getNetworkQuality(prev) === getNetworkQuality(state) &&
          prev.isConnected === state.isConnected &&
          prev.isInternetReachable === state.isInternetReachable &&
          prev.type === state.type
        ) {
          return prev;
        }
        return state;
      });

      if (enablePingCheck && state.isConnected) {
        const pingResult = await checkNetworkPing(pingUrl);
        if (pingResult.isReachable) {
          setLatencyMs(pingResult.latencyMs);
        } else {
          setLatencyMs(null);
        }
      }
    },
    [enablePingCheck, pingUrl]
  );

  // Subscribe to NetInfo (emits initial state immediately on subscribe)
  useEffect(() => {
    let isMounted = true;

    const unsubscribe = NetInfo.addEventListener((state) => {
      if (isMounted) {
        evaluateState(state);
      }
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, [evaluateState]);

  // Compute status
  const computedQuality: NetworkQuality = useMemo(() => {
    if (overrideStatus) {
      return overrideStatus;
    }
    const baseQuality = getNetworkQuality(netState);

    // If base quality is online but ping check revealed high latency, downgrade to 'low'
    if (
      baseQuality === 'online' &&
      latencyMs !== null &&
      latencyMs > highLatencyThresholdMs
    ) {
      return 'low';
    }

    return baseQuality;
  }, [overrideStatus, netState, latencyMs, highLatencyThresholdMs]);

  const colors = useMemo(() => getNetworkStatusColors(computedQuality), [computedQuality]);
  const label = useMemo(
    () => getNetworkStatusLabel(computedQuality, labelFormat),
    [computedQuality, labelFormat]
  );

  const refresh = useCallback(async () => {
    const freshState = await NetInfo.refresh();
    await evaluateState(freshState);
  }, [evaluateState]);

  const isConnected = !!netState?.isConnected;
  const isInternetReachable = netState?.isInternetReachable ?? null;
  const connectionType = netState?.type ?? 'unknown';

  return {
    status: computedQuality,
    label,
    colors,
    dotColor: colors.dotColor,
    textColor: colors.textColor,
    backgroundColor: colors.backgroundColor,
    borderColor: colors.borderColor,
    isOnline: computedQuality === 'online',
    isLow: computedQuality === 'low',
    isOffline: computedQuality === 'offline',
    isConnected,
    isInternetReachable,
    connectionType,
    latencyMs,
    rawState: netState,
    refresh,
  };
};

export default useNetworkStatus;
