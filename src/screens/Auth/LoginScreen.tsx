import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform, Image, Modal, ScrollView } from 'react-native';
import { showToast } from '../../store/toastStore';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types';
import { Colors, Fonts } from '../../theme';
import { useAuthStore } from '../../store';
import LOGO from '../../assets/svg/logo.svg';
import CountryPicker, { CountryCode, Country } from '@vricosti/react-native-country-picker-modal';
import Button from '../../components/common/Button';
import Svg, { Rect } from 'react-native-svg';
import { loginWithAPI, requestOTP } from '../../services/apiService';
import { authorize } from 'react-native-app-auth';
import { azureAuthConfig } from '../../config/azureConfig';
import { getAppFlavor, FLAVORS } from '../../config/apiConfig';
import { registerInitialLogin } from '../../services/biometricService';
import { AppText, AppTextInput, SafeView } from '../../components/common';

const MicrosoftIcon = () => (
  <Svg width={18} height={18} viewBox="0 0 23 23">
    <Rect x="0" y="0" width="11" height="11" fill="#F25022" />
    <Rect x="12" y="0" width="11" height="11" fill="#7FBA00" />
    <Rect x="0" y="12" width="11" height="11" fill="#00A4EF" />
    <Rect x="12" y="12" width="11" height="11" fill="#FFB900" />
  </Svg>
);

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

const getFlagEmoji = (cca2: string) => {
  const codePoints = cca2
    .toUpperCase()
    .split('')
    .map((char) => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
};

export default function LoginScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [mobile, setMobile] = useState('');
  const [loading, setLoading] = useState(false);
  const [countryCode, setCountryCode] = useState<CountryCode>('IN');
  const [callingCode, setCallingCode] = useState('+91');
  const [flagEmoji, setFlagEmoji] = useState('🇮🇳');
  const setMobileStore = useAuthStore((s) => s.setMobile);
  const setAuthData = useAuthStore((s) => s.setAuthData);

  const [modalVisible, setModalVisible] = useState(false);
  const [customToken, setCustomToken] = useState('');
  const [apiLoading, setApiLoading] = useState(false);

  const handleGetOTP = async () => {
    if (mobile.length !== 10) {
      showToast('Invalid Number', 'Please enter a valid 10-digit mobile number.', 'error');
      return;
    }
    setLoading(true);
    try {
      const fullMobile = `${callingCode}${mobile}`;
      const res = await requestOTP(fullMobile);
      console.log('Request OTP API Response:', res);

      if (res && res.status === false) {
        showToast('Failed to Send OTP', res.message || 'Please enter a valid registered mobile number.', 'error');
        return;
      }

      showToast('Success', res.message || 'OTP Sent Successfully', 'success');

      setMobileStore(fullMobile);
      navigation.navigate('OTPVerification', { mobile: fullMobile });
    } catch (error: any) {
      console.error('Request OTP API Error:', error);
      const errMsg = error?.response?.data?.message || error?.message || 'Failed to send OTP. Please try again.';
      showToast('Error', errMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleMicrosoftLoginPress = async () => {
    if (
      azureAuthConfig.clientId === 'YOUR_AZURE_CLIENT_ID' ||
      azureAuthConfig.issuer.includes('YOUR_AZURE_TENANT_ID')
    ) {

      return;
    }

    setApiLoading(true);
    try {
      const result = await authorize(azureAuthConfig);
      console.log('AppAuth Result:', result);

      const idToken = result.idToken;
      if (!idToken) {
        throw new Error('No ID Token returned from Azure authentication.');
      }

      const res = await loginWithAPI({
        idToken,
        isMicrosoftLogin: true,
      });

      console.log('Microsoft Login Response:', res);

      if (res && res.status === false) {
        showToast('Authentication Failed', res.message || 'User not found or unauthorized.', 'error');
        return;
      }

      const token = res?.data?.tokens?.accessToken || res?.token || res?.data?.token || result.accessToken || 'api-token-xyz';

      let name = 'Microsoft User';
      if (res?.data?.userDetail) {
        const first = res.data.userDetail.firstName || '';
        const last = res.data.userDetail.lastName || '';
        name = `${first} ${last}`.trim();
      } else if (res?.userName || res?.data?.userName || res?.data?.name) {
        name = res?.userName || res?.data?.userName || res?.data?.name;
      }

      const userId = res?.data?.userDetail?.userId || res?.userId || res?.data?.userId || 0;

      setAuthData({
        accessToken: token,
        refreshToken: res?.data?.tokens?.refreshToken || undefined,
        userName: name,
        userId: userId,
        mobile: res?.data?.userDetail?.mobile || '',
        employeeCode: res?.data?.userDetail?.employeeCode || undefined,
        designation: res?.data?.userDetail?.designation || undefined,
        email: res?.data?.userDetail?.officeEmail || undefined,
        userDetail: res?.data?.userDetail || undefined,
      });

      await registerInitialLogin(name, res?.data?.userDetail?.mobile || '');

      showToast('Login Successful', `Welcome, ${name}!`, 'success');
      navigation.reset({
        index: 0,
        routes: [{ name: 'MainTabs' }],
      });
    } catch (error: any) {
      console.error('AppAuth Microsoft Login Error:', error);
      // Alert.alert(
      //   'Authentication Failed',
      //   error?.message || 'Failed to authenticate via Microsoft browser.',
      //   [
      //     { text: 'Cancel', style: 'cancel' },
      //     { text: 'Try Simulated Options', onPress: () => setModalVisible(true) },
      //   ]
      // );
    } finally {
      setApiLoading(false);
    }
  };

  const handleSimulatedMicrosoftLogin = async () => {
    setApiLoading(true);
    try {
      const mockIdToken = 'eyJhbGciOiJSUzI1NiIsImtpZCI6IjEifQ.eyJpc3MiOiJodHRwczovL2xvZ2luLm1pY3Jvc29mdG9ubGluZS5jb20vOTAxOTJiMDMtM2Y0Yi00YzMxLWFmYjItMTgwMmU0ZjZlMmFhL3YyLjAvIiwic3ViIjoiMSIsIm5hbWUiOiJNaWNyb3NvZnQgVXNlciIsImVtYWlsIjoibWljcm9zb2Z0LnVzZXJAZ2VuaXVzY3Jhd2ZvcmQuY29tIn0.mockSignature';

      const res = await loginWithAPI({
        idToken: mockIdToken,
        isMicrosoftLogin: true,
      });

      console.log('Microsoft Login Response:', res);

      if (res && res.status === false) {
        showToast('Login Failed', res.message || 'Failed to login with Microsoft.', 'error');
        return;
      }

      const token = res?.data?.tokens?.accessToken || res?.token || res?.data?.token || 'mock-api-token-xyz';

      let name = 'Microsoft User';
      if (res?.data?.userDetail) {
        const first = res.data.userDetail.firstName || '';
        const last = res.data.userDetail.lastName || '';
        name = `${first} ${last}`.trim();
      } else if (res?.userName || res?.data?.userName || res?.data?.name) {
        name = res?.userName || res?.data?.userName || res?.data?.name;
      }

      const userId = res?.data?.userDetail?.userId || res?.userId || res?.data?.userId || 0;

      // Save auth details
      setAuthData({
        accessToken: token,
        refreshToken: res?.data?.tokens?.refreshToken || undefined,
        userName: name,
        userId: userId,
        mobile: res?.data?.userDetail?.mobile || '',
        employeeCode: res?.data?.userDetail?.employeeCode || undefined,
        designation: res?.data?.userDetail?.designation || undefined,
        email: res?.data?.userDetail?.officeEmail || undefined,
        userDetail: res?.data?.userDetail || undefined,
      });

      await registerInitialLogin(name, res?.data?.userDetail?.mobile || '');

      setModalVisible(false);

      showToast('Login Successful', `Welcome, ${name}!`, 'success');
      navigation.reset({
        index: 0,
        routes: [{ name: 'MainTabs' }],
      });
    } catch (error: any) {
      console.error('Microsoft Login Error:', error);
      const errMsg = error?.response?.data?.message || error?.message || 'Failed to login with Microsoft.';
      showToast('Login Failed', errMsg, 'error');
    } finally {
      setApiLoading(false);
    }
  };

  const handleCustomTokenSubmit = async () => {
    if (!customToken.trim()) return;
    setApiLoading(true);
    try {
      const res = await loginWithAPI({
        idToken: customToken.trim(),
        isMicrosoftLogin: true,
      });

      console.log('Microsoft Login Response:', res);

      if (res && res.status === false) {
        showToast('Login Failed', res.message || 'Failed to login with custom token.', 'error');
        return;
      }

      const token = res?.data?.tokens?.accessToken || res?.token || res?.data?.token || 'custom-api-token-xyz';

      let name = 'Microsoft User';
      if (res?.data?.userDetail) {
        const first = res.data.userDetail.firstName || '';
        const last = res.data.userDetail.lastName || '';
        name = `${first} ${last}`.trim();
      } else if (res?.userName || res?.data?.userName || res?.data?.name) {
        name = res?.userName || res?.data?.userName || res?.data?.name;
      }

      const userId = res?.data?.userDetail?.userId || res?.userId || res?.data?.userId || 0;

      // Save auth details
      setAuthData({
        accessToken: token,
        refreshToken: res?.data?.tokens?.refreshToken || undefined,
        userName: name,
        userId: userId,
        mobile: res?.data?.userDetail?.mobile || '',
        employeeCode: res?.data?.userDetail?.employeeCode || undefined,
        designation: res?.data?.userDetail?.designation || undefined,
        email: res?.data?.userDetail?.officeEmail || undefined,
        userDetail: res?.data?.userDetail || undefined,
      });

      await registerInitialLogin(name, res?.data?.userDetail?.mobile || '');

      setModalVisible(false);

      showToast('Login Successful', `Welcome, ${name}!`, 'success');
      navigation.reset({
        index: 0,
        routes: [{ name: 'MainTabs' }],
      });
    } catch (error: any) {
      console.error('Microsoft Login Error:', error);
      const errMsg = error?.response?.data?.message || error?.message || 'Failed to login with custom token.';
      showToast('Login Failed', errMsg, 'error');
    } finally {
      setApiLoading(false);
    }
  };

  return (
    <SafeView hideTop style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >

        {/* Background image */}
        <Image
          source={require('../../assets/image/background.jpg')}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />

        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            {/* Logo */}
            {getAppFlavor() === FLAVORS.CLAIMGENIE ? (
              <Image
                source={require('../../assets/image/logo.png')}
                style={{ width: 220, height: 65, alignSelf: 'center', marginTop: 40 }}
                resizeMode="contain"
              />
            ) : (
              <LOGO width={147} height={60} style={{ alignSelf: 'center', marginTop: 40 }} />
            )}

            {/* Heading */}
            <AppText style={styles.heading}>Sign in to your{'\n'}Account</AppText>
            <AppText style={styles.subheading}>Enter your mobile no and otp to log in</AppText>

            {/* Form */}
            <View style={styles.formContainer}>
              <AppText style={styles.label}>
                Enter Registered Mobile No.<AppText style={styles.required}>*</AppText>
              </AppText>
              <View style={styles.inputRow}>
                {/* Country Picker Trigger */}
                <CountryPicker
                  countryCode={countryCode}
                  withFilter
                  withFlag
                  withCallingCode
                  withEmoji
                  onSelect={(country: Country) => {
                    setCountryCode(country.cca2);
                    setCallingCode(country.callingCode[0] ? `+${country.callingCode[0]}` : '');
                    setFlagEmoji(getFlagEmoji(country.cca2));
                  }}
                  renderFlagButton={(flagButtonProps) => (
                    <TouchableOpacity
                      style={styles.countryCodeBox}
                      onPress={flagButtonProps.onOpen}
                      activeOpacity={0.7}
                    >
                      <AppText style={styles.flag}>{flagEmoji}</AppText>
                      <AppText style={styles.dialCode}>{callingCode}</AppText>
                    </TouchableOpacity>
                  )}
                />

                {/* Input Box */}
                <View style={styles.inputBox}>
                  <AppTextInput
                    style={styles.input}
                    placeholder="Enter mobile number"
                    placeholderTextColor={Colors.textMuted}
                    keyboardType="phone-pad"
                    maxLength={10}
                    value={mobile}
                    onChangeText={setMobile}
                  />
                </View>
              </View>
            </View>

            {/* Divider */}
            <View style={styles.dividerRow}>
              <View style={styles.dividerLine} />
              <AppText style={styles.dividerText}>or connect with</AppText>
              <View style={styles.dividerLine} />
            </View>

            {/* Microsoft Sign-In Button */}
            <TouchableOpacity
              style={styles.microsoftButton}
              onPress={handleMicrosoftLoginPress}
              activeOpacity={0.8}
            >
              <MicrosoftIcon />
              <AppText style={styles.microsoftButtonText}>Sign in with Microsoft</AppText>
            </TouchableOpacity>
          </View>

          {/* Bottom CTA */}
          <View style={{ paddingVertical: 12, paddingBottom: insets.bottom > 0 ? insets.bottom + 12 : 20 }}>
            <Button
              title={loading ? 'Sending OTP...' : 'Get OTP'}
              onPress={handleGetOTP}
              loading={loading}
            />
          </View>
        </ScrollView>

        {/* Microsoft Sign-In Dialog Modal */}
        <Modal
          visible={modalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setModalVisible(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <AppText style={styles.modalTitle}>Microsoft Sign-In</AppText>
              <AppText style={styles.modalDescription}>
                Select an option to authenticate with the Microsoft Login API.
              </AppText>

              <TouchableOpacity
                style={styles.modalOptionButton}
                onPress={handleSimulatedMicrosoftLogin}
                disabled={apiLoading}
              >
                <AppText style={styles.modalOptionText}>
                  {apiLoading ? 'Authenticating...' : 'Simulated Sign-In (Test Token)'}
                </AppText>
              </TouchableOpacity>

              <View style={styles.modalDivider} />

              <AppText style={styles.modalInputLabel}>Or enter custom ID Token:</AppText>
              <AppTextInput
                style={styles.modalInput}
                placeholder="Paste azure idToken here"
                placeholderTextColor="#9CA3AF"
                value={customToken}
                onChangeText={setCustomToken}
                multiline
                numberOfLines={3}
              />

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.modalCancelButton}
                  onPress={() => setModalVisible(false)}
                  disabled={apiLoading}
                >
                  <AppText style={styles.modalCancelText}>Cancel</AppText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalSubmitButton, !customToken.trim() && styles.modalSubmitDisabled]}
                  onPress={handleCustomTokenSubmit}
                  disabled={apiLoading || !customToken.trim()}
                >
                  <AppText style={styles.modalSubmitText}>Submit Token</AppText>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </KeyboardAvoidingView>
    </SafeView >
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 80,
  },
  heading: {
    fontSize: 32,
    fontFamily: Fonts.bold,
    color: Colors.text,
    textAlign: 'center',
    lineHeight: 40,
    marginTop: 24,
    marginBottom: 8,
  },
  subheading: {
    fontSize: 16,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 36,
  },
  formContainer: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    color: Colors.text,
    fontFamily: Fonts.semiBold,
    marginBottom: 8,
  },
  required: {
    color: Colors.danger,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  countryCodeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    backgroundColor: Colors.white,
    width: 90,
    height: 56,
    gap: 8,
  },
  flag: {
    width: 20,
    height: 20,
  },
  dialCode: {
    fontSize: 16,
    fontFamily: Fonts.semiBold,
    color: Colors.text,
  },
  inputBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    backgroundColor: Colors.white,
    height: 56,
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    paddingHorizontal: 16,
    fontSize: 16,
    color: Colors.text,
  },
  bottomContainer: {
    paddingHorizontal: 24,
    paddingBottom: 20,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border || '#E5E7EB',
  },
  dividerText: {
    paddingHorizontal: 12,
    fontSize: 14,
    color: Colors.textSecondary || '#6B7280',
    fontFamily: Fonts.medium,
  },
  microsoftButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    backgroundColor: Colors.white,
    height: 56,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  microsoftButtonText: {
    fontSize: 16,
    fontFamily: Fonts.semiBold,
    color: '#1F2937',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 360,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: Fonts.bold,
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalDescription: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  modalOptionButton: {
    backgroundColor: Colors.primary || '#0A52FF',
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOptionText: {
    color: Colors.white,
    fontSize: 15,
    fontFamily: Fonts.semiBold,
  },
  modalDivider: {
    height: 1,
    backgroundColor: '#E5E7EB',
    marginVertical: 20,
  },
  modalInputLabel: {
    fontSize: 14,
    fontFamily: Fonts.semiBold,
    color: '#374151',
    marginBottom: 8,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#1F2937',
    height: 80,
    textAlignVertical: 'top',
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  modalCancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    justifyContent: 'center',
  },
  modalCancelText: {
    color: '#4B5563',
    fontFamily: Fonts.semiBold,
    fontSize: 14,
  },
  modalSubmitButton: {
    backgroundColor: '#10B981',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    justifyContent: 'center',
  },
  modalSubmitDisabled: {
    backgroundColor: '#A7F3D0',
  },
  modalSubmitText: {
    color: Colors.white,
    fontFamily: Fonts.semiBold,
    fontSize: 14,
  },
});
