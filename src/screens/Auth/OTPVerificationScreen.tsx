import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../store/store';
import { RootStackParamList } from '../../types';
import Button from '../../components/common/Button';
import { useState, useEffect, useRef } from 'react';
import { showToast } from '../../store/actions/toast';
import { OtpInput, OtpInputRef } from 'react-native-otp-entry';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText, SafeView, ScrollView } from '../../components/common';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { sendOtpAction, verifyOtpAction } from '../../store/actions/auth';
import { Colors, Typography, Radius, Fonts, FontSizes } from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'OTPVerification'>;

const OTP_LENGTH = 6;
const TIMER_SECONDS = 120; // 2:00

export default function OTPVerificationScreen({ route }: Props) {
  const { mobile } = route.params;
  const [otp, setOtp] = useState('');
  const otpRef = useRef<OtpInputRef>(null);
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(TIMER_SECONDS);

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

  const handleSubmit = (codeOverride?: string) => {
    const code = typeof codeOverride === 'string' ? codeOverride : otp;
    if (code.length < OTP_LENGTH) {
      showToast('Incomplete OTP', 'Please enter all 6 digits.', 'error');
      return;
    }
    dispatch(verifyOtpAction(mobile, code, setLoading));
  };

  const handleResend = () => {
    dispatch(sendOtpAction(mobile, undefined, () => {
      setSecondsLeft(TIMER_SECONDS);
      setOtp('');
      otpRef.current?.clear();
      otpRef.current?.focus();
    }));
  };

  return (
    <SafeView hideTop style={styles.container}>
      <Image
        resizeMode="cover"
        style={StyleSheet.absoluteFill}
        source={require('../../assets/image/background.jpg')}
      />

      <ScrollView
        isKeyboardAware
        useThemeBackground={false}
        contentContainerStyle={{ flexGrow: 1 }}
        style={{ backgroundColor: 'transparent' }}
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
          <View style={styles.otpWrapper}>
            <OtpInput
              ref={otpRef}
              onTextChange={setOtp}
              numberOfDigits={OTP_LENGTH}
              focusColor={Colors.primary}
              focusStickBlinkingDuration={500}
              onFilled={(code) => handleSubmit(code)}
              theme={{
                containerStyle: styles.otpRow,
                pinCodeContainerStyle: styles.otpBox,
                pinCodeTextStyle: styles.otpBoxText,
                filledPinCodeContainerStyle: styles.otpBoxFilled,
                focusedPinCodeContainerStyle: styles.otpBoxActive,
                focusStickStyle: styles.focusStick,
              }}
            />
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
        <View style={{ paddingVertical: 12, paddingBottom: 20 }}>
          <Button
            loading={loading}
            onPress={() => handleSubmit()}
            title={loading ? 'Verifying...' : 'Submit'}
          />
        </View>
      </ScrollView>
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
    fontSize: FontSizes.h1,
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
    fontSize: FontSizes.xl,
    fontFamily: Fonts.bold,
    color: Colors.primary,
    marginBottom: 28,
  },
  otpWrapper: {
    width: '100%',
    marginBottom: 24,
  },
  otpRow: {
    gap: 10,
    justifyContent: 'center',
  },
  otpBox: {
    width: 46,
    height: 54,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    backgroundColor: Colors.white,
  },
  otpBoxText: {
    fontSize: FontSizes.xxl,
    fontFamily: Fonts.bold,
    color: Colors.text,
  },
  otpBoxFilled: {
    borderColor: Colors.primary,
    backgroundColor: Colors.background,
  },
  otpBoxActive: {
    borderColor: Colors.primary,
    borderWidth: 2,
  },
  focusStick: {
    backgroundColor: Colors.primary,
    height: 22,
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
