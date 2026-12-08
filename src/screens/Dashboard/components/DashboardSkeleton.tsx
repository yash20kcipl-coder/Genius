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

      {/* Hero Schedule Card Skeleton */}
      <View style={skeletonStyles.heroCard}>
        <View style={skeletonStyles.heroTopRow}>
          <ShimmerPlaceholder width={110} height={18} borderRadius={9} />
          <ShimmerPlaceholder width={85} height={18} borderRadius={9} />
        </View>
        <View style={skeletonStyles.heroMainRow}>
          <ShimmerPlaceholder width={44} height={44} borderRadius={14} style={{ marginRight: 12 }} />
          <View style={{ flex: 1 }}>
            <ShimmerPlaceholder width={130} height={22} style={{ marginBottom: 6 }} />
            <ShimmerPlaceholder width={180} height={13} />
          </View>
        </View>
      </View>

      {/* Actionable Duo Skeleton */}
      <View style={skeletonStyles.duoRow}>
        <View style={[skeletonStyles.duoCard, { backgroundColor: '#FEF2F2', borderColor: '#FECACA' }]}>
          <ShimmerPlaceholder width={28} height={28} borderRadius={8} style={{ marginBottom: 6 }} />
          <ShimmerPlaceholder width={36} height={18} style={{ marginBottom: 4 }} />
          <ShimmerPlaceholder width={68} height={11} style={{ marginBottom: 4 }} />
          <ShimmerPlaceholder width={80} height={11} borderRadius={4} />
        </View>

        <View style={[skeletonStyles.duoCard, { backgroundColor: '#FFFBEB', borderColor: '#FDE68A' }]}>
          <ShimmerPlaceholder width={28} height={28} borderRadius={8} style={{ marginBottom: 6 }} />
          <ShimmerPlaceholder width={36} height={18} style={{ marginBottom: 4 }} />
          <ShimmerPlaceholder width={68} height={11} style={{ marginBottom: 4 }} />
          <ShimmerPlaceholder width={80} height={11} borderRadius={4} />
        </View>
      </View>

      {/* Weekly Calendar Skeleton */}
      <View style={{ marginTop: 12, marginBottom: 10 }}>
        <ShimmerPlaceholder width={140} height={16} />
      </View>
      <View style={skeletonStyles.calendarCard}>
        <View style={skeletonStyles.calendarRow}>
          {[1, 2, 3, 4, 5, 6, 7].map((item) => (
            <View key={item} style={skeletonStyles.dayCard}>
              <ShimmerPlaceholder width={18} height={9} style={{ marginBottom: 6 }} />
              <ShimmerPlaceholder width={16} height={14} style={{ marginBottom: 6 }} />
              <ShimmerPlaceholder width={16} height={12} borderRadius={6} />
            </View>
          ))}
        </View>
        <View style={skeletonStyles.calendarStrip}>
          <ShimmerPlaceholder width={160} height={12} />
          <ShimmerPlaceholder width={60} height={12} />
        </View>
      </View>

      {/* Performance Snapshot Skeleton */}
      <View style={skeletonStyles.sectionHeaderRow}>
        <ShimmerPlaceholder width={150} height={16} />
        <ShimmerPlaceholder width={76} height={20} borderRadius={10} />
      </View>
      <View style={skeletonStyles.perfCardContainer}>
        <View style={skeletonStyles.perfColumnsRow}>
          {[1, 2, 3].map((item, idx) => (
            <React.Fragment key={item}>
              {idx > 0 && <View style={skeletonStyles.perfDivider} />}
              <View style={skeletonStyles.perfColumn}>
                <ShimmerPlaceholder width={28} height={28} borderRadius={8} style={{ marginBottom: 6 }} />
                <ShimmerPlaceholder width={70} height={10} style={{ marginBottom: 6 }} />
                <ShimmerPlaceholder width={44} height={18} style={{ marginBottom: 6 }} />
                <ShimmerPlaceholder width={60} height={4} borderRadius={2} style={{ marginBottom: 6 }} />
                <ShimmerPlaceholder width={55} height={10} />
              </View>
            </React.Fragment>
          ))}
        </View>
      </View>

      {/* Quick Actions Skeleton */}
      <View style={skeletonStyles.quickActionsHeaderRow}>
        <ShimmerPlaceholder width={120} height={16} />
        <ShimmerPlaceholder width={70} height={18} borderRadius={9} />
      </View>
      <View style={skeletonStyles.actionsCardContainer}>
        {/* Row 1 */}
        <View style={skeletonStyles.actionsTilesRow}>
          <View style={skeletonStyles.actionTile}>
            <ShimmerPlaceholder width={36} height={36} borderRadius={10} style={skeletonStyles.actionIconBox} />
            <View style={skeletonStyles.actionTextCol}>
              <ShimmerPlaceholder width={75} height={12} style={skeletonStyles.actionTitleLine} />
              <ShimmerPlaceholder width={55} height={10} />
            </View>
          </View>
          <View style={skeletonStyles.actionVerticalDivider} />
          <View style={skeletonStyles.actionTile}>
            <ShimmerPlaceholder width={36} height={36} borderRadius={10} style={skeletonStyles.actionIconBox} />
            <View style={skeletonStyles.actionTextCol}>
              <ShimmerPlaceholder width={75} height={12} style={skeletonStyles.actionTitleLine} />
              <ShimmerPlaceholder width={55} height={10} />
            </View>
          </View>
        </View>

        <View style={skeletonStyles.actionHorizontalDivider} />

        {/* Row 2 */}
        <View style={skeletonStyles.actionsTilesRow}>
          <View style={skeletonStyles.actionTile}>
            <ShimmerPlaceholder width={36} height={36} borderRadius={10} style={skeletonStyles.actionIconBox} />
            <View style={skeletonStyles.actionTextCol}>
              <ShimmerPlaceholder width={75} height={12} style={skeletonStyles.actionTitleLine} />
              <ShimmerPlaceholder width={55} height={10} />
            </View>
          </View>
          <View style={skeletonStyles.actionVerticalDivider} />
          <View style={skeletonStyles.actionTile}>
            <ShimmerPlaceholder width={36} height={36} borderRadius={10} style={skeletonStyles.actionIconBox} />
            <View style={skeletonStyles.actionTextCol}>
              <ShimmerPlaceholder width={75} height={12} style={skeletonStyles.actionTitleLine} />
              <ShimmerPlaceholder width={55} height={10} />
            </View>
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
  heroCard: {
    backgroundColor: '#EFF6FF',
    borderColor: '#BFDBFE',
    borderWidth: 1,
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  heroMainRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  duoRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  duoCard: {
    flex: 1,
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    minHeight: 104,
    justifyContent: 'space-between',
  },
  compactCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
  },
  calendarCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 11,
    marginBottom: 16,
  },
  calendarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 5,
  },
  dayCard: {
    flex: 1,
    paddingVertical: 7,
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
    paddingTop: 9,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    marginBottom: 10,
  },
  perfCardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: '#E2E8F0',
    paddingVertical: 14,
    paddingHorizontal: 10,
    marginBottom: 16,
  },
  perfColumnsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  perfColumn: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  perfDivider: {
    width: 1,
    height: 72,
    backgroundColor: '#F1F5F9',
  },
  quickActionsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    marginBottom: 10,
  },
  actionsCardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 0.5,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  actionsTilesRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionTile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 11,
  },
  actionVerticalDivider: {
    width: 1,
    height: 44,
    backgroundColor: '#F1F5F9',
  },
  actionHorizontalDivider: {
    height: 1,
    width: '100%',
    backgroundColor: '#F1F5F9',
  },
  actionIconBox: {
    marginRight: 9,
  },
  actionTextCol: {
    flex: 1,
  },
  actionTitleLine: {
    marginBottom: 4,
  },
});

export default DashboardSkeleton;
