import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Calendar as CalendarIcon } from 'lucide-react-native';
import { AppText } from '../../components/common';
import { Colors, Fonts, FontSizes } from '../../theme';

interface TabIconProps {
  focused: boolean;
  Icon: React.ComponentType<any>;
  label: string;
  type?: 'fill' | 'stroke';
}

export const CalendarTabIcon: React.FC<{
  width?: number;
  stroke?: string;
  color?: string;
  style?: any;
}> = ({ width = 22, stroke, color, style }) => {
  const iconColor = stroke || color || style?.color || Colors.textMuted;
  return <CalendarIcon size={width || 22} color={iconColor} strokeWidth={2.2} />;
};

export const TabIcon: React.FC<TabIconProps> = ({
  focused,
  Icon,
  label,
  type = 'stroke',
}) => {
  const color = focused ? Colors.primary : Colors.textMuted;

  return (
    <View style={styles.iconContainer}>
      <Icon
        width={22}
        height={22}
        style={{ color }}
        {...(type === 'stroke' ? { stroke: color } : { fill: color })}
      />
      <AppText
        style={[styles.label, focused && styles.labelActive]}
        numberOfLines={1}
        ellipsizeMode="tail"
      >
        {label}
      </AppText>
    </View>
  );
};

const styles = StyleSheet.create({
  iconContainer: {
    width: '100%',
    minWidth: 90,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    paddingTop: 4,
    paddingHorizontal: 4,
  },
  label: {
    fontSize: FontSizes.xs,
    color: Colors.textMuted,
    fontFamily: Fonts.medium,
    textAlign: 'center',
  },
  labelActive: {
    color: Colors.primary,
    fontFamily: Fonts.semiBold,
  },
});
