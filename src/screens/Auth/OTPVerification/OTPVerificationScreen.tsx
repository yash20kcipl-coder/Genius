import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../../store/store';
import { RootStackParamList } from '../../../types';
import Button from '../../../components/common/Button';
import { useState, useEffect, useRef } from 'react';
import { showToast } from '../../../store/actions/toast';
import { OtpInput, OtpInputRef } from 'react-native-otp-entry';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText, SafeView, ScrollView } from '../../../components/common';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { sendOtpAction, verifyOtpAction } from '../../../store/actions/auth';
import { Colors } from '../../../theme';
import { styles } from './styles';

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
        source={require('../../../assets/image/background.jpg')}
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
        <View style={{ paddingVertical: 12, }}>
          <Button
            loading={loading}
            onPress={() => handleSubmit()}
            title={loading ? 'Verifying...' : 'Submit'}
          />
        </View>
      </ScrollView>
    </SafeView>
  );
}
