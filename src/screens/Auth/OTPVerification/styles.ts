import { StyleSheet } from 'react-native';
import { Colors, Typography, Radius, Fonts, FontSizes } from '../../../theme';

export const styles = StyleSheet.create({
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

export default styles;
