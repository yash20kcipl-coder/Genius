import React from 'react';
import { View, Text, StyleSheet, StyleProp, ViewStyle, TextStyle } from 'react-native';
import { useNetworkStatus } from '../../hooks';
import { NetworkQuality } from '../../utils';
import { Radius, Fonts, FontSizes } from '../../theme';
import { AppText } from './AppText';

export interface NetworkStatusBadgeProps {
  /** Optional override for status ('online' | 'low' | 'offline') */
  status?: NetworkQuality;
  /** Label format: 'short' ('Online' / 'Low' / 'Offline') or 'long' ('Online' / 'Low Connection' / 'Offline') */
  labelFormat?: 'short' | 'long';
  /** Whether to show the colored status dot */
  showDot?: boolean;
  /** Container style overrides */
  style?: StyleProp<ViewStyle>;
  /** Text style overrides */
  textStyle?: StyleProp<TextStyle>;
  /** Dot style overrides */
  dotStyle?: StyleProp<ViewStyle>;
}

/**
 * Reusable Network Status Badge component
 * Renders Green (Online), Yellow (Low Connection), or Red (Offline)
 */
export const NetworkStatusBadge: React.FC<NetworkStatusBadgeProps> = ({
  status: statusOverride,
  labelFormat = 'short',
  showDot = true,
  style,
  textStyle,
  dotStyle,
}) => {
  const network = useNetworkStatus({
    overrideStatus: statusOverride,
    labelFormat,
  });

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: network.backgroundColor,
          borderColor: network.borderColor,
        },
        style,
      ]}
    >
      {showDot && (
        <View
          style={[
            styles.dot,
            { backgroundColor: network.dotColor },
            dotStyle,
          ]}
        />
      )}
      <AppText
        adjustsFontSizeToFit
        numberOfLines={1}
        style={[
          styles.text,
          { color: network.textColor },
          textStyle,
        ]}
      >
        {network.label}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginRight: 5,
  },
  text: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.semiBold,
  },
});

export default NetworkStatusBadge;
