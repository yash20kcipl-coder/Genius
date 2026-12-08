import { useState, useEffect, useRef } from 'react';
import { Animated, Easing, View, StyleSheet, Alert, Linking, Platform, Modal, Image, TouchableOpacity } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types';
import { Colors, Fonts } from '../../theme';
import Splash from '../../assets/svg/splash.svg';
import { useAuthStore, useAssignmentStore } from '../../store';
import DeviceInfo from 'react-native-device-info';
import { checkApkVersion } from '../../services/apiService';
import { initBaseUrl, setBaseUrl, getAppFlavor, FLAVORS } from '../../config/apiConfig';
import {
  checkBiometricAvailability,
  isBiometricEnabled,
  hasLoggedInOnce,
  promptBiometricAuth,
} from '../../services/biometricService';
import { AppText, SafeView } from '../../components/common';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export default function SplashScreen({ navigation }: Props) {
  const initializeAuth = useAuthStore((s) => s.initializeAuth);
  const loadCachedAssignments = useAssignmentStore((s) => s.loadCachedAssignments);
  const logoAnimation = useRef<{ stop: () => void } | null>(null);
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.9)).current;
  const logoTranslateY = useRef(new Animated.Value(14)).current;

  const [updateModalVisible, setUpdateModalVisible] = useState(false);
  const [updateMessage, setUpdateMessage] = useState('We have added new features and fix some bugs to make your experience seamless.');
  const [downloadUrl, setDownloadUrl] = useState('');

  useEffect(() => {
    const animation = Animated.sequence([
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 450,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 6,
          tension: 70,
          useNativeDriver: true,
        }),
        Animated.timing(logoTranslateY, {
          toValue: 0,
          duration: 450,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]),
      Animated.loop(
        Animated.sequence([
          Animated.timing(logoScale, {
            toValue: 1.04,
            duration: 650,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(logoScale, {
            toValue: 1,
            duration: 650,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
      ),
    ]);

    logoAnimation.current = animation;
    animation.start();

    return () => {
      logoAnimation.current?.stop();
      logoOpacity.stopAnimation();
      logoScale.stopAnimation();
      logoTranslateY.stopAnimation();
    };
  }, [logoAnimation, logoOpacity, logoScale, logoTranslateY]);

  useEffect(() => {
    let isMounted = true;
    let navigationTimeout: ReturnType<typeof setTimeout> | undefined;

    const performChecks = async () => {
      await initBaseUrl();
      const isAuthed = await initializeAuth();
      await loadCachedAssignments();
      const userId = useAuthStore.getState().userId || 0;
      await useAssignmentStore.getState().fetchProjectSettings(userId);
      if (!isMounted) return;

      try {
        const platformId = Platform.OS === 'android' ? 1 : 2;
        const currentVersion = Platform.OS === 'android' ? DeviceInfo.getBuildNumber() : DeviceInfo.getBuildNumber();

        const versionRes = await checkApkVersion(platformId, currentVersion);

        if (versionRes && versionRes.status === false) {
          if (versionRes.message) {
            setUpdateMessage(versionRes.message);
          }
          if (versionRes.data) {
            setDownloadUrl(versionRes.data);
          }
          setUpdateModalVisible(true);
          return;
        }

        if (versionRes && versionRes.status === true && versionRes.data) {
          setBaseUrl(versionRes.data);
        }

        await navigateNext(isAuthed);
      } catch (error: any) {
        console.error('APK Version Check Error:', error);
        await navigateNext(isAuthed);
      }
    };

    const navigateNext = async (isAuthed: boolean) => {
      if (!isMounted) return;

      if (!isAuthed) {
        navigationTimeout = setTimeout(() => {
          if (!isMounted) return;
          navigation.replace('Onboarding');
        }, 1000);
        return;
      }

      // Check if user has biometric authentication available and enabled
      let useBiometrics = false;
      try {
        const { available } = await checkBiometricAvailability();
        const biometricOn = await isBiometricEnabled();
        const loggedInBefore = await hasLoggedInOnce();
        useBiometrics = available && (biometricOn || loggedInBefore);
      } catch (e) {
        console.warn('Biometric check in Splash failed:', e);
      }

      if (useBiometrics) {
        // Prompt native biometric verification directly over splash
        const passed = await promptBiometricAuth(
          'Unlock Genius Crawford with your biometrics',
          'Use Credentials'
        );

        if (!isMounted) return;
        if (passed) {
          navigation.replace('MainTabs');
        } else {
          // If cancelled or failed, go to Login screen
          navigation.replace('Login');
        }
      } else {
        navigationTimeout = setTimeout(() => {
          if (!isMounted) return;
          navigation.replace('MainTabs');
        }, 1000);
      }
    };

    performChecks();

    return () => {
      isMounted = false;
      if (navigationTimeout) {
        clearTimeout(navigationTimeout);
      }
    };
  }, [initializeAuth, navigation]);

  return (
    <SafeView style={styles.container}>
      {
        !updateModalVisible &&

        <Animated.View
          style={[
            styles.logoContainer,
            {
              opacity: logoOpacity,
              transform: [
                { translateY: logoTranslateY },
                { scale: logoScale },
              ],
            },
          ]}
        >

          {getAppFlavor() === FLAVORS.CLAIMGENIE ? (
            <Image
              source={require('../../assets/image/splash.png')}
              style={{ width: 260, height: 240 }}
              resizeMode="contain"
            />
          ) : (
            <Splash width={243} height={192} />
          )}
        </Animated.View>
      }

      {/* Premium Custom Update Modal */}
      <Modal
        visible={updateModalVisible}
        transparent
      // animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.imageWrapper}>
              <Image
                source={require('../../assets/image/rocket.png')}
                style={styles.rocketImage}
                resizeMode="contain"

              />
            </View>
            <AppText style={styles.modalTitle}>App Update Required!</AppText>
            <AppText style={styles.modalDescription}>{updateMessage}</AppText>
            <TouchableOpacity
              style={styles.updateButton}
              activeOpacity={0.85}
              onPress={() => {
                Linking.openURL(downloadUrl).catch((err) =>
                  console.error('Failed to open update URL:', err)
                );
              }}
            >
              <AppText style={styles.updateButtonText}>Update App</AppText>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeView >
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(240, 244, 255, 0.92)', // Soft brand background tint overlay
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    width: '100%',
    maxWidth: 320,
    paddingHorizontal: 24,
    paddingBottom: 32,
    paddingTop: 80, // Space for rocket offset
    alignItems: 'center',
    position: 'relative',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
  },
  imageWrapper: {
    position: 'absolute',
    top: -70,
    width: 170,
    height: 170,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rocketImage: {
    width: '100%',
    height: '100%',
    transform: [
      { rotate: '30deg' },     // Rotates 90 degrees clockwise
      { scaleX: -1 },          // Flips horizontally (mirror effect)
    ],
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: Fonts.extraBold,
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalDescription: {
    fontSize: 13,
    color: '#4B5563',
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 8,
  },
  updateButton: {
    backgroundColor: Colors.primary, // Official app primary brand blue
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 40,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
    width: '90%',
  },
  updateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: Fonts.bold,
  },
});
