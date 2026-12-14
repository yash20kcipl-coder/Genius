import NetInfo, {
  NetInfoState,
  NetInfoStateType,
  NetInfoCellularGeneration,
} from '@react-native-community/netinfo';
import { EXTERNAL_URLS } from '../config/apiConfig';

export type NetworkQuality = 'online' | 'low' | 'offline';

export interface NetworkStatusColors {
  dotColor: string;
  textColor: string;
  backgroundColor: string;
  borderColor: string;
}

/**
 * Curated color palette for Green (online), Yellow (low/weak), Red (offline)
 */
export const NETWORK_STATUS_COLORS: Record<NetworkQuality, NetworkStatusColors> = {
  online: {
    dotColor: '#10B981',        // Green / Emerald
    textColor: '#059669',
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
  },
  low: {
    dotColor: '#F59E0B',        // Yellow / Amber
    textColor: '#D97706',
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  offline: {
    dotColor: '#EF4444',        // Red
    textColor: '#DC2626',
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
};

export const NETWORK_STATUS_LABELS: Record<
  NetworkQuality,
  { short: string; long: string }
> = {
  online: {
    short: 'Online',
    long: 'Online',
  },
  low: {
    short: 'Low',
    long: 'Low Connection',
  },
  offline: {
    short: 'Offline',
    long: 'Offline',
  },
};

/**
 * Evaluates a NetInfo state and determines if it is:
 * - 'online' (Green): Connected, reachable, strong signal
 * - 'low' (Yellow): Connected but 2G/3G, weak WiFi, or slow/unstable
 * - 'offline' (Red): Disconnected, unreachable, or type 'none'
 */
export const getNetworkQuality = (state: NetInfoState | null): NetworkQuality => {
  if (!state) {
    return 'online';
  }

  // 1. Offline checks
  if (
    state.isConnected === false ||
    state.isInternetReachable === false ||
    state.type === NetInfoStateType.none
  ) {
    return 'offline';
  }

  // 2. If connection is active, inspect connection details for slow / weak conditions
  if (state.isConnected === true) {
    // Cellular: 2G or 3G is considered Low / Slow
    if (state.type === NetInfoStateType.cellular && state.details) {
      const gen = (state.details as { cellularGeneration?: NetInfoCellularGeneration | null })
        .cellularGeneration;
      if (
        gen === NetInfoCellularGeneration['2g'] ||
        gen === NetInfoCellularGeneration['3g']
      ) {
        return 'low';
      }
    }

    // WiFi: Check signal strength if available (Android provides 0-100 or RSSI)
    if (state.type === NetInfoStateType.wifi && state.details) {
      const strength = (state.details as { strength?: number | null }).strength;
      if (typeof strength === 'number' && strength > 0 && strength < 40) {
        return 'low';
      }
    }

    // If internet reachability is null (connecting, unconfirmed, or high packet drop)
    if (state.isInternetReachable === null) {
      return 'low';
    }

    // Fully reachable
    if (state.isInternetReachable === true) {
      return 'online';
    }
  }

  // Default fallback
  return state.isConnected ? 'online' : 'offline';
};

/**
 * Returns color tokens for a given network quality
 */
export const getNetworkStatusColors = (quality: NetworkQuality): NetworkStatusColors => {
  return NETWORK_STATUS_COLORS[quality] || NETWORK_STATUS_COLORS.offline;
};

/**
 * Returns a user-friendly label for a given network quality
 */
export const getNetworkStatusLabel = (
  quality: NetworkQuality,
  format: 'short' | 'long' = 'short'
): string => {
  const item = NETWORK_STATUS_LABELS[quality] || NETWORK_STATUS_LABELS.offline;
  return format === 'long' ? item.long : item.short;
};

/**
 * Checks whether the device currently has an active internet connection via NetInfo.
 */
export const checkInternetConnection = async (): Promise<boolean> => {
  try {
    const state = await NetInfo.fetch();
    if (!state.isConnected) return false;
    if (state.isInternetReachable === false) return false;
    return true;
  } catch {
    return false;
  }
};

/**
 * Quick ping / latency check utility (optional active test).
 * Can be used to test roundtrip time to any endpoint.
 */
export const checkNetworkPing = async (
  testUrl: string = EXTERNAL_URLS.NETWORK_CHECK_URL,
  timeoutMs: number = 3000
): Promise<{ isReachable: boolean; latencyMs: number }> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  const startTime = Date.now();

  try {
    const response = await fetch(testUrl, {
      method: 'HEAD',
      signal: controller.signal,
      headers: { 'Cache-Control': 'no-cache, no-store' },
    });
    clearTimeout(timeoutId);
    const latencyMs = Date.now() - startTime;
    return {
      isReachable: response.ok || response.status === 204,
      latencyMs,
    };
  } catch (_error) {
    clearTimeout(timeoutId);
    return {
      isReachable: false,
      latencyMs: Date.now() - startTime,
    };
  }
};
