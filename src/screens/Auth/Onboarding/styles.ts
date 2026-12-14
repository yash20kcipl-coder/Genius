import { Dimensions, StyleSheet } from 'react-native';
import { Colors, Typography, Fonts, FontSizes } from '../../../theme';

const { width, height } = Dimensions.get('window');

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  slide: {
    width,
    height: height - 120,
    flexDirection: 'column',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textContainer: {
    paddingTop: 80,
    paddingHorizontal: 32,
    alignItems: 'center',
  },
  title: {
    ...Typography.h1,
    fontSize: FontSizes.display,
    marginBottom: 10,
    textAlign: 'center',
    color: '#2D3142',
    fontFamily: Fonts.bold,
  },
  subtitle: {
    ...Typography.bodyMd,
    color: '#9095A9',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 24,
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingBottom: 20,
  },
  onboardingImage: {
    width: width * 0.85,
    height: height * 0.45,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingBottom: 48,
  },
  skipText: {
    fontSize: FontSizes.md,
    color: Colors.textSecondary,
    fontFamily: Fonts.medium,
  },
  nextBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nextArrow: {
    color: Colors.white,
    fontSize: FontSizes.xl,
    fontFamily: Fonts.semiBold,
  },
});

export default styles;
