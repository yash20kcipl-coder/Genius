import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Shadow, Spacing } from '../../theme';

export interface BottomDockProps {
  children: React.ReactNode;
  floating?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Reusable bottom-docked action bar with safe-area bottom padding and consistent elevation.
 */
export const BottomDock: React.FC<BottomDockProps> = ({
  children,
  floating = true,
  style,
}) => {
  const insets = useSafeAreaInsets();
  const paddingBottom = Math.max(insets.bottom, 16);

  return (
    <View
      style={[
        styles.dock,
        floating && styles.floating,
        { paddingBottom },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  dock: {
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingHorizontal: Spacing.lg,
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    ...Shadow.card,
  },
  floating: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
});

export default BottomDock;
