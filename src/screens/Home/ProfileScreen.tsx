import { useState, useEffect } from 'react';
import { View, StyleSheet, TouchableOpacity, Image, ScrollView, Switch } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Circle } from 'react-native-svg';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types';
import { Colors, Typography, Spacing, Radius, Fonts, FontSizes } from '../../theme';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/store';
import { logoutAction } from '../../store/actions/auth';
import { showToast } from '../../store/actions/toast';
import { Header } from '../../components/common/Header';
import { SafeView } from '../../components/common/SafeView';
import {
  checkBiometricAvailability,
  isBiometricEnabled,
  setBiometricEnabled,
  getBiometricLabel,
  promptBiometricAuth,
} from '../../services/biometricService';
import { AppText, ConfirmationModal } from '../../components/common';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

// Inline SVGs

const PhoneIcon = ({ color = '#0059DF', size = 14 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </Svg>
);

const EnvelopeIcon = ({ color = '#0059DF', size = 14 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
    <Path d="M22 6l-10 7L2 6" />
  </Svg>
);

const MapPinIcon = ({ color = '#0059DF', size = 14 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <Circle cx="12" cy="10" r="3" />
  </Svg>
);

const ChevronRightIcon = ({ color = '#9CA3AF', size = 16 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M9 5l7 7-7 7" />
  </Svg>
);

const SettingsIcon = ({ color = '#4B5563', size = 18 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Circle cx="12" cy="12" r="3" />
    <Path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </Svg>
);

const ShieldCheckIcon = ({ color = '#4B5563', size = 18 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <Path d="M9 11l2 2 4-4" />
  </Svg>
);

const LogOutIcon = ({ color = '#EF4444', size = 18 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
  </Svg>
);

const CameraIcon = ({ color = '#FFFFFF', size = 14 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <Circle cx="12" cy="13" r="4" />
  </Svg>
);

const FingerprintProfileIcon = ({ color = '#0059DF', size = 18 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M2 12C2 6.5 6.5 2 12 2a10 10 0 0 1 8 4" />
    <Path d="M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2" />
    <Path d="M8.65 22c.21-.66.45-1.32.75-2" />
    <Path d="M9 6.8a6 6 0 0 1 9 5.2v2" />
    <Path d="M14 13.5v1a4 4 0 0 1-1.6 3.2" />
    <Path d="M17 17.5a8 8 0 0 0 1-4.5c0-1.5-.3-2.9-.8-4.2" />
    <Path d="M12 11a1 1 0 0 1 1 1v4a2 2 0 0 1-4 0v-2a3 3 0 0 1 3-3z" />
  </Svg>
);

export default function ProfileScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();
  const userDetail = useSelector((state: RootState) => state.auth.userDetail);
  const userName = `${userDetail?.firstName || ''} ${userDetail?.lastName || ''}`.trim();
  const mobile = userDetail?.mobile || '';
  const designation = userDetail?.designation || null;
  const email = userDetail?.officeEmail || null;
  const employeeCode = userDetail?.employeeCode || null;

  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricEnabled, setBiometricEnabledState] = useState(false);
  const [biometricLabel, setBiometricLabel] = useState('Biometric Login');

  useEffect(() => {
    const loadBiometricSettings = async () => {
      try {
        const { available, biometryType } = await checkBiometricAvailability();
        setBiometricAvailable(available);
        setBiometricLabel(`${getBiometricLabel(biometryType)} Login`);
        const enabled = await isBiometricEnabled();
        setBiometricEnabledState(enabled);
      } catch (err) {
        console.warn('Failed to load biometric settings in Profile:', err);
      }
    };
    loadBiometricSettings();
  }, []);

  const handleToggleBiometric = async (value: boolean) => {
    if (value) {
      // Prompt user to verify biometrics before enabling
      const success = await promptBiometricAuth('Authenticate to enable Biometric Login');
      if (success) {
        await setBiometricEnabled(true);
        setBiometricEnabledState(true);
        showToast('Enabled', `${biometricLabel} is now enabled for your account.`, 'success');
      } else {
        setBiometricEnabledState(false);
      }
    } else {
      await setBiometricEnabled(false);
      setBiometricEnabledState(false);
    }
  };

  const [logoutModalVisible, setLogoutModalVisible] = useState(false);

  const handleLogout = () => {
    setLogoutModalVisible(true);
  };

  const handleConfirmLogout = async () => {
    setLogoutModalVisible(false);
    await dispatch(logoutAction());
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  return (
    <SafeView hideTop style={styles.safeArea}>

      {/* Header */}
      <Header
        statusBarHidden
        title="Profile"
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 24 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Info */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarWrapper}>
            <Image
              source={require('../../assets/image/user.png')}
              style={styles.avatarImg}
            />
            {/* <TouchableOpacity style={styles.cameraBadge} activeOpacity={0.8}>
              <CameraIcon color={Colors.white} size={12} />
            </TouchableOpacity> */}
          </View>
          <AppText style={styles.userName}>{userName || 'Genius Crawford'}</AppText>
          <AppText style={styles.userRole}>{designation || 'Senior Surveyor'}</AppText>
        </View>

        {/* Contact Info Card */}
        <View style={styles.card}>
          <AppText style={styles.cardTitle}>Personal Information</AppText>

          <View style={styles.infoRow}>
            <View style={styles.iconCircle}>
              <PhoneIcon color="#0059DF" size={14} />
            </View>
            <AppText style={styles.infoText}>{mobile || '+91 98765 43210'}</AppText>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.iconCircle}>
              <EnvelopeIcon color="#0059DF" size={14} />
            </View>
            <AppText style={styles.infoText}>{email || 'surveyor@geniuscrawford.com'}</AppText>
          </View>

          {employeeCode ? (
            <View style={styles.infoRow}>
              <View style={styles.iconCircle}>
                <Svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="#0059DF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <Path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <Circle cx="12" cy="7" r="4" />
                </Svg>
              </View>
              <AppText style={styles.infoText}>Code: {employeeCode}</AppText>
            </View>
          ) : null}

          <View style={styles.infoRow}>
            <View style={styles.iconCircle}>
              <MapPinIcon color="#0059DF" size={14} />
            </View>
            <AppText style={styles.infoText}>{userDetail?.address || 'Kolkata, West Bengal, India'}</AppText>
          </View>
        </View>

        {/* Security & Preferences */}
        {biometricAvailable && (
          <View style={styles.card}>
            <AppText style={styles.cardTitle}>Security & Access</AppText>

            <View style={[styles.actionRow, styles.lastActionRow]}>
              <View style={styles.actionLeft}>
                <View style={styles.iconCircle}>
                  <FingerprintProfileIcon color="#0059DF" size={16} />
                </View>
                <View>
                  <AppText style={styles.actionText}>{biometricLabel}</AppText>
                  <AppText style={styles.actionSubtext}>Use biometrics for fast sign-in</AppText>
                </View>
              </View>
              <Switch
                value={biometricEnabled}
                onValueChange={handleToggleBiometric}
                trackColor={{ false: '#D1D5DB', true: '#93C5FD' }}
                thumbColor={biometricEnabled ? Colors.primary : '#F4F3F4'}
              />
            </View>
          </View>
        )}

        {/* Logout Button */}
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <LogOutIcon color="#EF4444" size={18} />
          <AppText style={styles.logoutBtnText}>Logout Account</AppText>
        </TouchableOpacity>
      </ScrollView>

      <ConfirmationModal
        visible={logoutModalVisible}
        title="Logout"
        message="Are you sure you want to logout?"
        confirmText="Logout"
        cancelText="Cancel"
        destructive
        onConfirm={handleConfirmLogout}
        onClose={() => setLogoutModalVisible(false)}
      />
    </SafeView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F9FAFB' },
  scroll: { flex: 1 },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 40,
    gap: 16,
  },
  avatarSection: {
    alignItems: 'center',
    marginVertical: 10,
  },
  avatarWrapper: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F3F4F6',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    position: 'relative',
    marginBottom: 12,
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    borderRadius: 48,
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#0059DF',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
  },
  userName: {
    fontSize: FontSizes.lg,
    fontFamily: Fonts.bold,
    color: '#1F2937',
    marginBottom: 4,
  },
  userRole: {
    fontSize: FontSizes.md,
    color: '#6B7280',
    fontFamily: Fonts.medium,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 10,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  cardTitle: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#1F2937',
    marginBottom: 14,
  },
  infoRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
    alignItems: 'center',
  },
  iconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoText: {
    fontSize: FontSizes.md,
    color: '#4B5563',
    fontFamily: Fonts.medium,
    flex: 1,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  lastActionRow: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actionText: {
    fontSize: FontSizes.md,
    color: '#4B5563',
    fontFamily: Fonts.semiBold,
  },
  actionSubtext: {
    fontSize: FontSizes.xs,
    color: '#9CA3AF',
    marginTop: 2,
  },
  logoutBtn: {
    backgroundColor: '#FEE2E2',
    height: 48,
    borderRadius: 5,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  logoutBtnText: {
    color: '#EF4444',
    fontSize: FontSizes.sm,
    fontFamily: Fonts.semiBold,
  },
});
