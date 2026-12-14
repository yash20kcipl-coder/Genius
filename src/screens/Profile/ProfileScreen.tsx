import {
  ChevronLeft,
  Phone,
  Mail,
  BadgeCheck,
  MapPin,
  Fingerprint,
  LogOut,
} from 'lucide-react-native';
import { styles } from './styles';
import { Colors } from '../../theme';
import {
  checkBiometricAvailability,
  isBiometricEnabled,
  setBiometricEnabled,
  getBiometricLabel,
  promptBiometricAuth,
} from '../../services/biometricService';
import { useState, useEffect } from 'react';
import { RootStackParamList } from '../../types';
import { showToast } from '../../store/actions/toast';
import { useDispatch, useSelector } from 'react-redux';
import { logoutAction } from '../../store/actions/auth';
import { AppDispatch, RootState } from '../../store/store';
import { SafeView } from '../../components/common/SafeView';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText, ConfirmationModal } from '../../components/common';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { View, TouchableOpacity, Image, ScrollView, Switch } from 'react-native';

type Props = NativeStackScreenProps<RootStackParamList, 'Profile'>;

export default function ProfileScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();
  const userDetail = useSelector((state: RootState) => state.auth.userDetail);
  const userName = `${userDetail?.firstName || ''} ${userDetail?.lastName || ''}`.trim();
  const mobile = userDetail?.mobile || '';
  const designation = userDetail?.designation || null;
  const email = userDetail?.officeEmail || null;
  const employeeCode = userDetail?.employeeCode || null;
  const address = userDetail?.address || null;

  const infoItems = [
    mobile ? { key: 'mobile', label: 'Mobile Number', value: mobile, icon: Phone } : null,
    email ? { key: 'email', label: 'Office Email', value: email, icon: Mail, singleLine: true } : null,
    employeeCode ? { key: 'code', label: 'Employee Code', value: employeeCode, icon: BadgeCheck } : null,
    address ? { key: 'address', label: 'Location', value: address, icon: MapPin } : null,
  ].filter(Boolean) as Array<{
    key: string;
    label: string;
    value: string;
    icon: typeof Phone;
    singleLine?: boolean;
  }>;

  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricEnabled, setBiometricEnabledState] = useState(false);
  const [biometricLabel, setBiometricLabel] = useState('Biometric Login');
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);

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
      {/* Curved Navy Hero Header */}
      <View
        style={[
          styles.heroContainer,
          { paddingTop: insets.top > 0 ? insets.top + 8 : 14 },
        ]}
      >
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
            activeOpacity={0.8}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <ChevronLeft size={20} color={Colors.white} strokeWidth={2.4} />
          </TouchableOpacity>
        </View>

        <View style={styles.heroProfileBlock}>
          <View style={styles.avatarWrapper}>
            <View style={styles.avatarRing}>
              <Image
                source={require('../../assets/image/user.png')}
                style={styles.avatarImg}
              />
            </View>
            <View style={styles.statusDot} />
          </View>

          {userName ? (
            <AppText style={styles.userName} numberOfLines={1}>
              {userName}
            </AppText>
          ) : null}

          {designation ? (
            <View style={styles.badgeRow}>
              <View style={styles.roleBadge}>
                <AppText style={styles.roleBadgeText}>{designation}</AppText>
              </View>
            </View>
          ) : null}
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 28 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Personal Information */}
        {infoItems.length > 0 && (
          <View style={styles.sectionGroup}>
            <AppText style={styles.sectionLabel}>Personal Information</AppText>
            <View style={styles.card}>
              {infoItems.map((item, index) => {
                const IconComponent = item.icon;
                const isLast = index === infoItems.length - 1;
                return (
                  <View
                    key={item.key}
                    style={[styles.infoRow, isLast && styles.lastRow]}
                  >
                    <View style={styles.iconTile}>
                      <IconComponent size={18} color={Colors.primary} strokeWidth={2} />
                    </View>
                    <View style={styles.infoContent}>
                      <AppText style={styles.infoLabel}>{item.label}</AppText>
                      <AppText
                        style={[styles.infoText,]}
                        numberOfLines={item.singleLine ? 1 : undefined}
                      >
                        {(item.value || "")?.trim()}
                      </AppText>
                    </View>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Security & Preferences */}
        {biometricAvailable && (
          <View style={styles.sectionGroup}>
            <AppText style={styles.sectionLabel}>Security & Access</AppText>
            <View style={styles.card}>
              <View style={styles.actionRow}>
                <View style={styles.actionLeft}>
                  <View style={styles.iconTile}>
                    <Fingerprint size={18} color={Colors.primary} strokeWidth={2} />
                  </View>
                  <View style={styles.infoContent}>
                    <AppText style={styles.actionText}>{biometricLabel}</AppText>
                    <AppText style={styles.actionSubtext}>
                      Use biometrics for fast sign-in
                    </AppText>
                  </View>
                </View>
                <Switch
                  value={biometricEnabled}
                  onValueChange={handleToggleBiometric}
                  trackColor={{ false: '#CBD5E1', true: '#93C5FD' }}
                  thumbColor={biometricEnabled ? Colors.primary : Colors.white}
                />
              </View>
            </View>
          </View>
        )}

        {/* Logout Button */}
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={handleLogout}
          activeOpacity={0.85}
        >
          <LogOut size={18} color="#DC2626" strokeWidth={2.2} />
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
