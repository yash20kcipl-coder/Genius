import React from 'react';
import { View, TouchableOpacity, StyleSheet, StyleProp, ViewStyle, TextStyle } from 'react-native';
import { Inbox, RefreshCw } from 'lucide-react-native';
import { Colors, Fonts, FontSizes } from '../../theme';
import { AppText } from './AppText';

export interface NoDataProps {
  /** Main title for empty state (default: "No Data Found") */
  title?: string;
  /** Secondary descriptive message */
  message?: string;
  /** Custom icon node */
  icon?: React.ReactNode;
  /** Color of default icon (default: Colors.primary) */
  iconColor?: string;
  /** Label for optional action button (e.g., "Refresh", "Retry") */
  actionLabel?: string;
  /** Action button handler */
  onAction?: () => void;
  /** Action button loading state */
  actionLoading?: boolean;
  /** Container style overrides */
  style?: StyleProp<ViewStyle>;
  /** Title text style overrides */
  titleStyle?: StyleProp<TextStyle>;
  /** Message text style overrides */
  messageStyle?: StyleProp<TextStyle>;
}

export const NoData: React.FC<NoDataProps> = ({
  title = 'No Data Available',
  message = 'There are no items to display at the moment.',
  icon,
  iconColor = Colors.primary,
  actionLabel,
  onAction,
  style,
  titleStyle,
  messageStyle,
}) => {
  return (
    <View style={[styles.container, style]}>
      {/* Icon with soft layered circular background */}
      <View style={styles.iconOuterRing}>
        <View style={styles.iconInnerCircle}>
          {icon || <Inbox size={32} color={iconColor} strokeWidth={1.8} />}
        </View>
      </View>

      {/* Title */}
      <AppText style={[styles.title, titleStyle]}>{title}</AppText>

      {/* Message */}
      {message ? (
        <AppText style={[styles.message, messageStyle]}>{message}</AppText>
      ) : null}

      {/* Optional action button */}
      {actionLabel && onAction ? (
        <TouchableOpacity
          style={styles.actionButton}
          activeOpacity={0.8}
          onPress={onAction}
        >
          <RefreshCw size={14} color="#FFFFFF" strokeWidth={2.2} style={styles.actionIcon} />
          <AppText style={styles.actionButtonText}>{actionLabel}</AppText>
        </TouchableOpacity>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingVertical: 48,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconOuterRing: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  iconInnerCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  title: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: 6,
    letterSpacing: -0.2,
  },
  message: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.regular,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
    maxWidth: 280,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 100,
    marginTop: 18,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  actionIcon: {
    marginRight: 6,
  },
  actionButtonText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.semiBold,
    color: '#FFFFFF',
  },
});

export default NoData;
