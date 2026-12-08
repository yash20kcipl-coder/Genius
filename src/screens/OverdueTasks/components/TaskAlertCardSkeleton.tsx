import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { ShimmerPlaceholder } from '../../../components/common/ShimmerLoader';

export const TaskAlertCardSkeleton: React.FC = () => {
  return (
    <View style={styles.card}>
      {/* Badge Top Row */}
      <View style={styles.topRow}>
        <ShimmerPlaceholder width={16} height={16} borderRadius={8} />
        <ShimmerPlaceholder width={60} height={14} borderRadius={4} />
        <ShimmerPlaceholder width={50} height={14} borderRadius={4} />
      </View>

      {/* Claim Row with Chevron */}
      <View style={styles.claimRow}>
        <ShimmerPlaceholder width={180} height={17} borderRadius={4} />
        <ShimmerPlaceholder width={16} height={16} borderRadius={4} />
      </View>

      {/* Metadata Row: LOB | Location */}
      <ShimmerPlaceholder width="75%" height={13} borderRadius={4} style={{ marginBottom: 12 }} />

      {/* Footer Time Row */}
      <View style={styles.timeRow}>
        <ShimmerPlaceholder width={14} height={14} borderRadius={7} />
        <ShimmerPlaceholder width={130} height={13} borderRadius={4} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  claimRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});
