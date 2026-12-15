import React from 'react';
import { Spacing } from '../../../theme';
import { View, StyleSheet } from 'react-native';
import { ShimmerPlaceholder } from '../../../components/common/ShimmerLoader';

interface Props {
  showSkeletonHeader?: boolean;
}

export const DashboardSkeleton: React.FC<Props> = ({ showSkeletonHeader = false }) => {

  return (
    <View style={skeletonStyles.container}>
      {/* Header Skeleton */}
      {showSkeletonHeader && (
        <View style={skeletonStyles.header}>
          <View style={skeletonStyles.userInfo}>
            <ShimmerPlaceholder width={44} height={44} borderRadius={22} />
            <View style={{ marginLeft: 12 }}>
              <ShimmerPlaceholder width={80} height={12} style={{ marginBottom: 6 }} />
              <ShimmerPlaceholder width={120} height={18} borderRadius={4} />
            </View>
          </View>
          <View style={skeletonStyles.headerRight}>
            <ShimmerPlaceholder width={86} height={34} borderRadius={17} style={{ marginRight: 8 }} />
            <ShimmerPlaceholder width={36} height={36} borderRadius={18} />
          </View>
        </View>
      )}

      {/* 1. Needs attention (DashboardActionDuo) Skeleton */}
      <View style={skeletonStyles.sectionBlock}>
        <ShimmerPlaceholder width={120} height={15} borderRadius={5} style={{ marginBottom: 10 }} />
        <View style={skeletonStyles.attentionRowCard}>
          <ShimmerPlaceholder width={42} height={42} borderRadius={12} />
          <View style={skeletonStyles.attentionTextCol}>
            <ShimmerPlaceholder width={120} height={14} borderRadius={5} style={{ marginBottom: 6 }} />
            <ShimmerPlaceholder width={145} height={11} borderRadius={4} />
          </View>
          <View style={skeletonStyles.attentionRightCol}>
            <ShimmerPlaceholder width={24} height={20} borderRadius={6} />
            <ShimmerPlaceholder width={14} height={14} borderRadius={7} />
          </View>
        </View>
      </View>

      {/* 2. This Week (WeeklyCalendar) Skeleton */}
      <View style={skeletonStyles.sectionHeaderRow}>
        <ShimmerPlaceholder width={88} height={16} borderRadius={5} />
        <ShimmerPlaceholder width={96} height={14} borderRadius={5} />
      </View>
      <View style={skeletonStyles.calendarCard}>
        <View style={skeletonStyles.calendarRow}>
          {[1, 2, 3, 4, 5, 6, 7].map((item) => (
            <View key={item} style={skeletonStyles.dayCard}>
              <ShimmerPlaceholder width={20} height={9} borderRadius={4} style={{ marginBottom: 6 }} />
              <ShimmerPlaceholder width={18} height={15} borderRadius={5} style={{ marginBottom: 6 }} />
              <ShimmerPlaceholder width={16} height={12} borderRadius={6} />
            </View>
          ))}
        </View>
        <View style={skeletonStyles.calendarStrip}>
          <ShimmerPlaceholder width={150} height={12} borderRadius={4} />
          <ShimmerPlaceholder width={64} height={12} borderRadius={4} />
        </View>
      </View>

      {/* 3. Performance (PerformanceSnapshot) Skeleton */}
      <View style={skeletonStyles.sectionHeaderRow}>
        <ShimmerPlaceholder width={104} height={16} borderRadius={5} />
      </View>
      <View style={skeletonStyles.perfCardContainer}>
        <ShimmerPlaceholder width={90} height={90} borderRadius={45} />
        <View style={skeletonStyles.perfRightCol}>
          <View style={skeletonStyles.perfMetricRow}>
            <ShimmerPlaceholder width={90} height={13} borderRadius={4} />
            <ShimmerPlaceholder width={42} height={18} borderRadius={5} />
          </View>
          <View style={skeletonStyles.perfRowDivider} />
          <View style={skeletonStyles.perfMetricRow}>
            <ShimmerPlaceholder width={64} height={13} borderRadius={4} />
            <ShimmerPlaceholder width={28} height={18} borderRadius={5} />
          </View>
        </View>
      </View>
    </View>
  );
};

const skeletonStyles = StyleSheet.create({
  container: {
    paddingTop: Spacing.xs,
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionBlock: {
    marginBottom: 16,
  },
  attentionRowCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: '#E2E8F0',
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  attentionTextCol: {
    flex: 1,
  },
  attentionRightCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  calendarCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: '#E2E8F0',
    padding: 12,
    marginBottom: 18,
  },
  calendarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 5,
  },
  dayCard: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  calendarStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  perfCardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 0.5,
    borderColor: '#E2E8F0',
    padding: 16,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  perfRightCol: {
    flex: 1,
  },
  perfMetricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  perfRowDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
});

export default DashboardSkeleton;
