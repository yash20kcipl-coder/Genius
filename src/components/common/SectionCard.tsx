import React from 'react';
import { Colors, Shadow } from '../../theme';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';

export interface SectionCardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * Reusable white section card container with border, radius, and subtle elevation.
 */
export const SectionCard: React.FC<SectionCardProps> = ({ children, style }) => {
  return <View style={[styles.card, style]}>{children}</View>;
};

const styles = StyleSheet.create({
  card: {
    gap: 12,
    padding: 15,
    borderWidth: .5,
    borderRadius: 20,
    borderColor: '#E2E8F0',
    backgroundColor: Colors.white,
    // ...Shadow.card,
  },
});

export default SectionCard;
