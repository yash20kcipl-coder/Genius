import AsyncStorage from '@react-native-async-storage/async-storage';
import ReactNativeBiometrics, { BiometryTypes, BiometryType } from 'react-native-biometrics';

const rnBiometrics = new ReactNativeBiometrics();

const STORAGE_KEYS = {
  BIOMETRIC_ENABLED: 'app_biometric_enabled',
  SAVED_USER_NAME: 'app_biometric_user_name',
  HAS_LOGGED_IN_ONCE: 'app_has_logged_in_once',
  SAVED_USER_MOBILE: 'app_biometric_user_mobile',
};

export interface BiometricAvailability {
  error?: string;
  available: boolean;
  biometryType: BiometryType | null;
}

/**
 * Checks if hardware sensor is available and biometric credentials enrolled on the device.
 */
export async function checkBiometricAvailability(): Promise<BiometricAvailability> {
  try {
    const { available, biometryType, error } = await rnBiometrics.isSensorAvailable();
    return {
      available,
      biometryType: biometryType || null,
      error,
    };
  } catch (err: any) {
    return {
      available: false,
      biometryType: null,
      error: err?.message || 'Biometrics check failed',
    };
  }
}

/**
 * Gets a human-readable title for the biometric sensor (Face ID, Touch ID, Fingerprint).
 */
export function getBiometricLabel(biometryType: BiometryType | null): string {
  switch (biometryType) {
    case BiometryTypes.FaceID:
      return 'Face ID';
    case BiometryTypes.TouchID:
      return 'Touch ID';
    case BiometryTypes.Biometrics:
    default:
      return 'Biometric / Fingerprint';
  }
}

/**
 * Prompts user for biometric authentication (Face ID / Fingerprint)
 */
export async function promptBiometricAuth(
  promptMessage = 'Unlock Genius Crawford with your biometrics',
  cancelButtonText = 'Use Credentials'
): Promise<boolean> {
  try {
    const result = await rnBiometrics.simplePrompt({
      promptMessage,
      cancelButtonText,
    });
    return result.success;
  } catch (err) {
    console.warn('Biometric prompt failed or was cancelled:', err);
    return false;
  }
}

/**
 * Check if the user has enabled biometric login
 */
export async function isBiometricEnabled(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.BIOMETRIC_ENABLED);
    return value === 'true';
  } catch {
    return false;
  }
}

/**
 * Set user biometric login preference
 */
export async function setBiometricEnabled(enabled: boolean): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.BIOMETRIC_ENABLED, enabled ? 'true' : 'false');
  } catch (err) {
    console.error('Failed to save biometric preference', err);
  }
}

/**
 * Check if user has logged in at least once
 */
export async function hasLoggedInOnce(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(STORAGE_KEYS.HAS_LOGGED_IN_ONCE);
    return value === 'true';
  } catch {
    return false;
  }
}

/**
 * Call after first successful login to enable biometric login for subsequent sessions
 */
export async function registerInitialLogin(userName?: string, mobile?: string): Promise<boolean> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.HAS_LOGGED_IN_ONCE, 'true');
    if (userName) await AsyncStorage.setItem(STORAGE_KEYS.SAVED_USER_NAME, userName);
    if (mobile) await AsyncStorage.setItem(STORAGE_KEYS.SAVED_USER_MOBILE, mobile);

    // If device supports biometrics, enable it automatically for subsequent logins
    const { available } = await checkBiometricAvailability();
    if (available) {
      await setBiometricEnabled(true);
      return true;
    }
    return false;
  } catch (err) {
    console.error('Failed to register initial login for biometrics', err);
    return false;
  }
}

/**
 * Get cached user details for Biometric prompt screen
 */
export async function getSavedBiometricUser(): Promise<{ userName: string; mobile: string }> {
  try {
    const userName = (await AsyncStorage.getItem(STORAGE_KEYS.SAVED_USER_NAME)) || '';
    const mobile = (await AsyncStorage.getItem(STORAGE_KEYS.SAVED_USER_MOBILE)) || '';
    return { userName, mobile };
  } catch {
    return { userName: '', mobile: '' };
  }
}

/**
 * Clear biometric configuration (e.g. on full logout if desired)
 */
export async function clearBiometricState(): Promise<void> {
  try {
      await AsyncStorage.removeMany([
        STORAGE_KEYS.BIOMETRIC_ENABLED,
        STORAGE_KEYS.HAS_LOGGED_IN_ONCE,
        STORAGE_KEYS.SAVED_USER_NAME,
        STORAGE_KEYS.SAVED_USER_MOBILE,
      ]);
  } catch (err) {
    console.error('Failed to clear biometric state', err);
  }
}
