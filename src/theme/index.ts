import { Platform } from 'react-native';

export const Fonts = {
  regular: Platform.select({
    ios: 'Inter18pt-Regular',
    android: 'Inter_18pt-Regular',
    default: 'Inter_18pt-Regular',
  }),
  medium: Platform.select({
    ios: 'Inter18pt-Medium',
    android: 'Inter_18pt-Medium',
    default: 'Inter_18pt-Medium',
  }),
  semiBold: Platform.select({
    ios: 'Inter18pt-SemiBold',
    android: 'Inter_18pt-SemiBold',
    default: 'Inter_18pt-SemiBold',
  }),
  bold: Platform.select({
    ios: 'Inter18pt-Bold',
    android: 'Inter_18pt-Bold',
    default: 'Inter_18pt-Bold',
  }),
  extraBold: Platform.select({
    ios: 'Inter18pt-ExtraBold',
    android: 'Inter_18pt-ExtraBold',
    default: 'Inter_18pt-ExtraBold',
  }),
} as const;

export const Colors = {
  primary: '#1A3C8F',       // Deep navy blue (Genius brand)
  primaryLight: '#2E56C8',
  primaryDark: '#0F2460',
  accent: '#22C55E',        // Green for Accepted / Submit
  accentDark: '#16A34A',
  danger: '#EF4444',        // Red for Start Survey / cancel
  dangerDark: '#DC2626',
  warning: '#F97316',       // Orange for timer

  white: '#FFFFFF',
  background: '#F0F4FF',    // Light blue-grey background
  surface: '#FFFFFF',
  surfaceSecondary: '#F8FAFF',

  text: '#111827',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  textLink: '#1A3C8F',

  border: '#E5E7EB',
  borderLight: '#F3F4F6',
  divider: '#E5E7EB',

  gradientStart: '#D6E4FF',
  gradientEnd: '#FFFFFF',

  badgeGreen: '#DCFCE7',
  badgeGreenText: '#16A34A',
  badgeBlue: '#DBEAFE',
  badgeBlueText: '#1D4ED8',

  slideTrack: '#EFF6FF',
  overlayDark: 'rgba(0,0,0,0.5)',
};

export const FontSizes = {
  s8: 8,
  s9: 9,
  xs: 10,
  sm: 11,
  md: 12,
  base: 13,
  lg: 14,
  xl: 15,
  xxl: 16,
  h4: 17,
  h3: 18,
  h2: 20,
  s21: 21,
  h1: 22,
  display: 24,
  s26: 26,
  hero: 28,
  jumbo: 32,
  giant: 36,
  mega: 42,
} as const;

export const Typography = {
  h1: { fontSize: FontSizes.hero, fontFamily: Fonts.bold, color: Colors.text },
  h2: { fontSize: FontSizes.h1, fontFamily: Fonts.bold, color: Colors.text },
  h3: { fontSize: FontSizes.h3, fontFamily: Fonts.semiBold, color: Colors.text },
  h4: { fontSize: FontSizes.xxl, fontFamily: Fonts.semiBold, color: Colors.text },
  body: { fontSize: FontSizes.lg, fontFamily: Fonts.regular, color: Colors.text },
  bodyMd: { fontSize: FontSizes.xl, fontFamily: Fonts.regular, color: Colors.text },
  small: { fontSize: FontSizes.md, fontFamily: Fonts.regular, color: Colors.textSecondary },
  caption: { fontSize: FontSizes.sm, fontFamily: Fonts.regular, color: Colors.textMuted },
  label: { fontSize: FontSizes.base, fontFamily: Fonts.medium, color: Colors.textSecondary },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const Radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  full: 100,
};

export const Shadow = {
  card: {
    shadowRadius: 8,
    shadowOpacity: 0.08,
    shadowColor: '#1A3C8F',
    shadowOffset: { width: 0, height: 2 },
    elevation: Platform.OS === 'ios' ? 1 : 2,
  },
  button: {
    shadowColor: '#1A3C8F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 6,
  },
  header: Platform.select({
    ios: {
      shadowColor: '#0F2460',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.2,
      shadowRadius: 2,
    },
    android: {
      elevation: 6,
    },
    default: {},
  }),
};

export interface AccentBorderOptions {
  side?: 'left' | 'top' | 'right' | 'bottom';
  accentWidth?: number;
  baseWidth?: number;
  baseColor?: string;
}

/**
 * Generates explicit 4-side border widths and colors to reliably render accent borders
 * on cards with borderRadius on Android and iOS.
 */
export const getAccentBorder = (
  accentColor: string,
  options?: AccentBorderOptions
) => {
  const side = options?.side ?? 'left';
  const baseWidth = options?.baseWidth ?? 1;
  const accentWidth = options?.accentWidth ?? 4;
  const baseColor = options?.baseColor ?? '#E2E8F0';

  return {
    borderTopWidth: side === 'top' ? accentWidth : baseWidth,
    borderRightWidth: side === 'right' ? accentWidth : baseWidth,
    borderBottomWidth: side === 'bottom' ? accentWidth : baseWidth,
    borderLeftWidth: side === 'left' ? accentWidth : baseWidth,

    borderTopColor: side === 'top' ? accentColor : baseColor,
    borderRightColor: side === 'right' ? accentColor : baseColor,
    borderBottomColor: side === 'bottom' ? accentColor : baseColor,
    borderLeftColor: side === 'left' ? accentColor : baseColor,
  };
};

