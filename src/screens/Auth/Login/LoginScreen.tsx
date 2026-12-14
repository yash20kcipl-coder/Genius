import { useState } from 'react';
import { useDispatch } from 'react-redux';
import LOGO from '../../../assets/svg/logo.svg';
import Svg, { Rect } from 'react-native-svg';
import { AppDispatch } from '../../../store/store';
import { RootStackParamList } from '../../../types';
import { authorize } from 'react-native-app-auth';
import Button from '../../../components/common/Button';
import { showToast } from '../../../store/actions/toast';
import { Colors } from '../../../theme';
import { azureAuthConfig } from '../../../config/azureConfig';
import { getAppFlavor, FLAVORS } from '../../../config/apiConfig';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { View, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { CountryCode } from '@vricosti/react-native-country-picker-modal';
import { sendOtpAction, microsoftLoginAction } from '../../../store/actions/auth';
import { AppText, AppTextInput, SafeView, ScrollView } from '../../../components/common';
import { styles } from './styles';

const MicrosoftIcon = () => (
  <Svg width={18} height={18} viewBox="0 0 23 23">
    <Rect x="0" y="0" width="11" height="11" fill="#F25022" />
    <Rect x="12" y="0" width="11" height="11" fill="#7FBA00" />
    <Rect x="0" y="12" width="11" height="11" fill="#00A4EF" />
    <Rect x="12" y="12" width="11" height="11" fill="#FFB900" />
  </Svg>
);

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const [mobile, setMobile] = useState('');
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState(false);
  const [callingCode, setCallingCode] = useState('+91');
  const [countryCode, setCountryCode] = useState<CountryCode>('IN');

  const handleGetOTP = () => {
    if (mobile.length !== 10) {
      showToast('Invalid Number', 'Please enter a valid 10-digit mobile number.', 'error');
      return;
    }
    const fullMobile = `${callingCode}${mobile}`;
    dispatch(sendOtpAction(fullMobile, setLoading, () => {
      navigation.navigate('OTPVerification', { mobile: fullMobile });
    }));
  };

  const handleMicrosoftLoginPress = async () => {
    if (
      azureAuthConfig.clientId === 'YOUR_AZURE_CLIENT_ID' ||
      azureAuthConfig.issuer.includes('YOUR_AZURE_TENANT_ID')
    ) {
      return;
    }

    try {
      const result = await authorize(azureAuthConfig);
      const idToken = result.idToken;

      if (!idToken) {
        throw new Error('No ID Token returned from Azure authentication.');
      }

      dispatch(microsoftLoginAction(idToken, undefined,
        () => {
          navigation.reset({
            index: 0,
            routes: [{ name: 'MainTabs' }],
          });
        }
      ));
    } catch (error: any) {
      console.error('AppAuth Microsoft Login Error:', error);
    }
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
          {/* Logo */}
          {getAppFlavor() === FLAVORS.CLAIMGENIE ? (
            <Image
              source={require('../../../assets/image/logo.png')}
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
            <AppTextInput
              maxLength={10}
              value={mobile}
              showCountryPicker
              style={styles.input}
              onChangeText={setMobile}
              keyboardType="phone-pad"
              countryCode={countryCode}
              callingCode={callingCode}
              placeholder="Enter mobile number"
              placeholderTextColor={Colors.textMuted}
              onSelectCountry={({ countryCode: code, callingCode: dial }) => {
                setCountryCode(code);
                setCallingCode(dial);
              }}
            />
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
        <View style={{ paddingTop: 12, }}>
          <Button
            loading={loading}
            onPress={handleGetOTP}
            title={loading ? 'Sending OTP...' : 'Get OTP'}
          />
        </View>
      </ScrollView>
    </SafeView>
  );
}
