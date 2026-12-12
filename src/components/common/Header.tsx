import React from 'react';
import { View, TouchableOpacity, StyleSheet, StyleProp, ViewStyle, TextStyle, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { ChevronLeft } from 'lucide-react-native';
import { Colors, Fonts, FontSizes } from '../../theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from './AppText';

export interface HeaderProps {
  /** Title text or custom React element */
  title?: React.ReactNode;
  /** Subtitle text below the title */
  subtitle?: string;
  /** Whether to display the back button (default: true) */
  showBack?: boolean;
  /** Custom callback when back button is pressed. Defaults to navigation.goBack() */
  onBack?: () => void;
  /** Custom back icon node */
  backIcon?: React.ReactNode;
  /** Color of the default back icon */
  backIconColor?: string;
  /** Element(s) to render on the right side of the header */
  rightAction?: React.ReactNode;
  /** Alias for rightAction */
  rightComponent?: React.ReactNode;
  /** Alias for leftComponent */
  LeftComponent?: React.ReactNode;
  /** Whether to center the title horizontally (default: false) */
  centerTitle?: boolean;
  /** Header visual variant: 'primary' (Deep Brand Navy #1A3C8F), 'surface' (white), or 'transparent' */
  variant?: 'primary' | 'surface' | 'transparent';
  /** Header background color override */
  backgroundColor?: string;
  /** Add bottom divider border (default: false) */
  borderBottom?: boolean;
  /** Container style overrides */
  style?: StyleProp<ViewStyle>;
  /** Title text style overrides */
  titleStyle?: StyleProp<TextStyle>;
  /** Subtitle text style overrides */
  subtitleStyle?: StyleProp<TextStyle>;

  statusBarHidden?: boolean | undefined
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  showBack = true,
  onBack,
  backIcon,
  backIconColor,
  rightAction,
  rightComponent,
  centerTitle = false,
  variant = 'primary',
  backgroundColor,
  borderBottom = false,
  style,
  titleStyle,
  subtitleStyle,
  statusBarHidden = false,
  LeftComponent = null
}) => {
  const navigation = useNavigation();
  const { top } = useSafeAreaInsets()
  const rightSlot = rightAction || rightComponent;

  // Determine colors based on variant & overrides
  const isPrimary = variant === 'primary' && (!backgroundColor || backgroundColor === Colors.primary);
  const resolvedBgColor = backgroundColor || (isPrimary ? Colors.primary : variant === 'surface' ? Colors.white : 'transparent');
  const resolvedIconColor = backIconColor || (isPrimary ? '#FFFFFF' : '#0F172A');
  const defaultTitleColor = isPrimary ? '#FFFFFF' : '#0F172A';
  const defaultSubtitleColor = isPrimary ? '#DBEAFE' : Colors.textSecondary;

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else if (navigation?.canGoBack?.()) {
      navigation.goBack();
    }
  };

  const renderTitle = () => {
    if (!title) return null;
    if (typeof title === 'string') {
      return (
        <View style={styles.titleWrap}>
          <AppText
            style={[
              styles.titleText,
              { color: defaultTitleColor },
              centerTitle && styles.centeredText,
              titleStyle,
            ]}
            numberOfLines={1}
          >
            {title}
          </AppText>
          {subtitle ? (
            <AppText
              style={[
                styles.subtitleText,
                { color: defaultSubtitleColor },
                centerTitle && styles.centeredText,
                subtitleStyle,
              ]}
              numberOfLines={1}
            >
              {subtitle}
            </AppText>
          ) : null}
        </View>
      );
    }
    return title;
  };

  const containerDynamicStyle: ViewStyle = {
    backgroundColor: resolvedBgColor,
    borderBottomWidth: borderBottom ? StyleSheet.hairlineWidth : 0,
    borderBottomColor: borderBottom ? (isPrimary ? '#153278' : '#E2E8F0') : 'transparent',
  };

  if (centerTitle) {
    return (
      <View style={[styles.container, containerDynamicStyle, style]}>
        <View style={styles.sideSlot}>
          {showBack && (
            <TouchableOpacity
              style={[
                styles.backButton,
                isPrimary && styles.backButtonPrimary,
              ]}
              activeOpacity={0.7}
              onPress={handleBack}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              {backIcon || (
                <ChevronLeft size={22} color={resolvedIconColor} strokeWidth={2.4} />
              )}
            </TouchableOpacity>
          )}
        </View>
        {LeftComponent &&
          <View style={[styles.sideSlot, styles.leftSlot]}>
            {LeftComponent}
          </View>
        }

        <View style={styles.centerSlot}>{renderTitle()}</View>

        <View style={[styles.sideSlot, styles.rightSlot]}>
          {rightSlot || null}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, statusBarHidden && { paddingTop: top + 10 }, containerDynamicStyle, style]}>
      <View style={styles.leftContainer}>
        {LeftComponent &&
          <View style={[styles.sideSlot, styles.leftSlot]}>
            {LeftComponent}
          </View>
        }
        {showBack && (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={handleBack}
            style={[
              styles.backButton,
              isPrimary && styles.backButtonPrimary,
            ]}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            {backIcon || (<ChevronLeft size={22} color={resolvedIconColor} strokeWidth={2.4} />)}
          </TouchableOpacity>
        )}
        {renderTitle()}
      </View>

      {rightSlot ? <View style={styles.rightSlot}>{rightSlot}</View> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    minHeight: 54,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    justifyContent: 'space-between',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  leftContainer: {
    gap: 8,
    flex: 1,
    marginRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  backButtonPrimary: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  titleWrap: {
    flex: 1,
    justifyContent: 'center',
  },
  titleText: {
    color: '#0F172A',
    fontSize: FontSizes.lg,
    fontFamily: Fonts.bold,
  },
  subtitleText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.regular,
    color: Colors.textSecondary,
  },
  centeredText: {
    textAlign: 'center',
  },
  sideSlot: {
    width: 44,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  centerSlot: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightSlot: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  leftSlot: {
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
});

export default Header;
