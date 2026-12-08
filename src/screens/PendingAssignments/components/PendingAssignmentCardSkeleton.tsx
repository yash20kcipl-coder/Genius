import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { ShimmerPlaceholder } from '../../../components/common/ShimmerLoader';

export const PendingAssignmentCardSkeleton: React.FC = () => {
  return (
    <View style={styles.card}>
      {/* Header Row: Target Icon + Claim ID */}
      <View style={styles.topRow}>
        <ShimmerPlaceholder width={18} height={18} borderRadius={9} />
        <ShimmerPlaceholder width={170} height={16} borderRadius={4} />
      </View>

      {/* LOB Pill Badge */}
      <ShimmerPlaceholder
        width={72}
        height={22}
        borderRadius={11}
        style={{ marginBottom: 10 }}
      />

      {/* Insurer Name */}
      <ShimmerPlaceholder
        width={150}
        height={13}
        borderRadius={4}
        style={{ marginBottom: 6 }}
      />

      {/* Insured Name */}
      <ShimmerPlaceholder
        width={120}
        height={16}
        borderRadius={4}
        style={{ marginBottom: 12 }}
      />

      {/* Deadline Notice */}
      <ShimmerPlaceholder
        width={210}
        height={13}
        borderRadius={4}
        style={{ marginBottom: 16 }}
      />

      {/* Action Buttons Row */}
      <View style={styles.actionRow}>
        <ShimmerPlaceholder width="48%" height={40} borderRadius={10} />
        <ShimmerPlaceholder width="48%" height={40} borderRadius={10} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#1E3A8A',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
});
