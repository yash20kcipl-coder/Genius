import { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, Image, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types';
import { Colors, Typography, Radius, Fonts } from '../../theme';
import { useAuthStore } from '../../store';
import { useToastStore, showToast } from '../../store/toastStore';
import Button from '../../components/common/Button';
import { verifyOTP, requestOTP } from '../../services/apiService';
import { registerInitialLogin } from '../../services/biometricService';
import { AppText, AppTextInput, SafeView } from '../../components/common';

type Props = NativeStackScreenProps<RootStackParamList, 'OTPVerification'>;

const OTP_LENGTH = 6;
const TIMER_SECONDS = 120; // 2:00

export default function OTPVerificationScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { mobile } = route.params;
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(''));
  const [secondsLeft, setSecondsLeft] = useState(TIMER_SECONDS);
  const [loading, setLoading] = useState(false);
  const inputs = useRef<(TextInput | null)[]>([]);
  const setAuthData = useAuthStore((s) => s.setAuthData);

  // Countdown timer
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const interval = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(interval);
  }, [secondsLeft]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleChange = (value: string, index: number) => {
    if (value.length > 1) {
      // Handle paste
      const digits = value.replace(/\D/g, '').slice(0, OTP_LENGTH).split('');
      const newOtp = [...otp];
      digits.forEach((d, i) => { if (index + i < OTP_LENGTH) newOtp[index + i] = d; });
      setOtp(newOtp);
      const nextIndex = Math.min(index + digits.length, OTP_LENGTH - 1);
      inputs.current[nextIndex]?.focus();
      return;
    }
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);
    if (value && index < OTP_LENGTH - 1) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async () => {
    const code = otp.join('');
    if (code.length < OTP_LENGTH) {
      showToast('Incomplete OTP', 'Please enter all 6 digits.', 'error');
      return;
    }
    setLoading(true);
    try {
      const res = await verifyOTP(mobile, code);

      console.log('Mobile Login API Response:', res);

      if (res && res.status === false) {
        showToast('Verification Failed', res.message || 'Failed to verify OTP.', 'error');
        return;
      }

      const token = res?.data?.tokens?.accessToken || res?.token || res?.data?.token || 'mock-mobile-token-xyz';

      let name = 'Sandeep Kumar';
      if (res?.data?.userDetail) {
        const first = res.data.userDetail.firstName || '';
        const last = res.data.userDetail.lastName || '';
        name = `${first} ${last}`.trim();
      }

      const userId = res?.data?.userDetail?.userId || res?.userId || res?.data?.userId || 0;

      setAuthData({
        accessToken: token,
        refreshToken: res?.data?.tokens?.refreshToken || undefined,
        userName: name,
        userId: userId,
        mobile: mobile,
        employeeCode: res?.data?.userDetail?.employeeCode || undefined,
        designation: res?.data?.userDetail?.designation || undefined,
        email: res?.data?.userDetail?.officeEmail || undefined,
        userDetail: res?.data?.userDetail || undefined,
      });

      // Register initial login so subsequent app opens prompt biometric authentication
      await registerInitialLogin(name, mobile);

      useToastStore.getState().show(`Welcome, ${name}!`);
      navigation.reset({
        index: 0,
        routes: [{ name: 'MainTabs' }],
      });
    } catch (error: any) {
      console.error('Mobile Login API Error:', error);
      const errMsg = error?.response?.data?.message || error?.message || 'Failed to verify OTP. Please try again.';
      showToast('Verification Failed', errMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    try {
      const res = await requestOTP(mobile);
      if (res && res.status === false) {
        showToast('Failed to Send OTP', res.message || 'Failed to resend OTP.', 'error');
        return;
      }

      showToast('Success', res.message || 'OTP Sent Successfully', 'success');

      setSecondsLeft(TIMER_SECONDS);
      setOtp(Array(OTP_LENGTH).fill(''));
      inputs.current[0]?.focus();
    } catch (error: any) {
      console.error('Resend OTP Error:', error);
      const errMsg = error?.response?.data?.message || error?.message || 'Failed to resend OTP. Please try again.';
      showToast('Error', errMsg, 'error');
    }
  };

  return (
    <SafeView hideTop style={styles.container}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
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
            <AppText style={styles.heading}>OTP Verification</AppText>
            <AppText style={styles.subheading}>
              Enter the code send to{' '}
              <AppText style={styles.mobileText}>{mobile}</AppText>
            </AppText>

            {/* Timer */}
            <AppText style={styles.timer}>
              {secondsLeft > 0 ? formatTime(secondsLeft) : '00:00'}
            </AppText>

            {/* OTP Boxes */}
            <View style={styles.otpRow}>
              {Array(OTP_LENGTH).fill(null).map((_, i) => (
                <AppTextInput
                  key={i}
                  ref={(el) => { inputs.current[i] = el; }}
                  style={[
                    styles.otpBox,
                    otp[i] ? styles.otpBoxFilled : null,
                    i === otp.findIndex((v) => !v) ? styles.otpBoxActive : null,
                  ]}
                  keyboardType="numeric"
                  maxLength={OTP_LENGTH}
                  value={otp[i]}
                  onChangeText={(v) => handleChange(v, i)}
                  onKeyPress={(e) => handleKeyPress(e, i)}
                  textAlign="center"
                  selectionColor={Colors.primary}
                />
              ))}
            </View>

            {/* Resend */}
            <View style={styles.resendRow}>
              <AppText style={styles.resendText}>Don't received the OTP? </AppText>
              <TouchableOpacity onPress={handleResend} disabled={secondsLeft > 0}>
                <AppText style={[styles.resendLink, secondsLeft > 0 && styles.resendDisabled]}>
                  Resend
                </AppText>
              </TouchableOpacity>
            </View>
          </View>

          {/* Submit button */}
          <View style={{ paddingVertical: 12, paddingBottom: insets.bottom > 0 ? insets.bottom + 12 : 20 }}>
            <Button
              title={loading ? 'Verifying...' : 'Submit'}
              onPress={handleSubmit}
              loading={loading}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeView >
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 180,
    backgroundColor: Colors.background,
    borderBottomLeftRadius: 60,
    borderBottomRightRadius: 60,
  },
  content: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 100,
    alignItems: 'center',
  },
  heading: {
    ...Typography.h1,
    fontSize: 28,
    textAlign: 'center',
    marginBottom: 12,
  },
  subheading: {
    ...Typography.body,
    color: Colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  mobileText: {
    color: Colors.text,
    fontFamily: Fonts.semiBold,
  },
  timer: {
    fontSize: 20,
    fontFamily: Fonts.bold,
    color: Colors.primary,
    marginBottom: 28,
  },
  otpRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  otpBox: {
    width: 46,
    height: 54,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    fontSize: 22,
    fontFamily: Fonts.bold,
    color: Colors.text,
    backgroundColor: Colors.white,
    textAlign: 'center',
  },
  otpBoxFilled: {
    borderColor: Colors.primary,
    backgroundColor: Colors.background,
  },
  otpBoxActive: {
    borderColor: Colors.primary,
    borderWidth: 2,
  },
  resendRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  resendText: {
    ...Typography.body,
    color: Colors.textSecondary,
  },
  resendLink: {
    ...Typography.body,
    color: Colors.primary,
    fontFamily: Fonts.semiBold,
    textDecorationLine: 'underline',
  },
  resendDisabled: {
    color: Colors.textMuted,
    textDecorationLine: 'none',
  },
  bottomContainer: {
    paddingHorizontal: 28,
    paddingBottom: 20,
  },
});
