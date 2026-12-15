import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Colors, Radius, Spacing } from '../../../theme';
import { BottomDock, SectionCard } from '../../../components/common';
import { ShimmerPlaceholder } from '../../../components/common/ShimmerLoader';

/**
 * Shimmer skeleton placeholder shown while VisitDetailScreen loads survey details.
 */
export const VisitDetailSkeleton: React.FC = () => {
  return (
    <View style={styles.container}>
      {/* Hero Header Placeholder */}
      <View style={styles.heroWrap}>
        <View style={styles.badgeRow}>
          <ShimmerPlaceholder width={82} height={24} borderRadius={12} style={styles.heroShimmer} />
          <ShimmerPlaceholder width={92} height={24} borderRadius={12} style={styles.heroShimmer} />
        </View>
        <ShimmerPlaceholder width={210} height={22} borderRadius={6} style={styles.heroShimmer} />
        <ShimmerPlaceholder width={160} height={14} borderRadius={4} style={styles.heroShimmer} />
      </View>

      {/* TabBar Placeholder */}
      <View style={styles.tabBarWrap}>
        <View style={styles.tabBarTrack}>
          <ShimmerPlaceholder width="31%" height={36} borderRadius={Radius.full} />
          <ShimmerPlaceholder width="31%" height={36} borderRadius={Radius.full} />
          <ShimmerPlaceholder width="31%" height={36} borderRadius={Radius.full} />
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Card 1: Visit Time & Loss Summary */}
        <SectionCard>
          <View style={styles.row}>
            <ShimmerPlaceholder width={48} height={52} borderRadius={12} />
            <View style={styles.flexCol}>
              <ShimmerPlaceholder width={110} height={11} />
              <ShimmerPlaceholder width={170} height={16} />
              <ShimmerPlaceholder width={120} height={12} />
            </View>
          </View>
          <ShimmerPlaceholder width="100%" height={54} borderRadius={12} />
        </SectionCard>

        {/* Card 2: Insured Customer */}
        <SectionCard>
          <View style={styles.row}>
            <ShimmerPlaceholder width={40} height={40} borderRadius={20} />
            <View style={styles.flexCol}>
              <ShimmerPlaceholder width={100} height={10} />
              <ShimmerPlaceholder width={160} height={16} />
            </View>
          </View>
          <ShimmerPlaceholder width="100%" height={44} borderRadius={12} />
          <ShimmerPlaceholder width="100%" height={44} borderRadius={12} />
        </SectionCard>

        {/* Card 3: Site Location */}
        <SectionCard style={styles.locationCard}>
          <ShimmerPlaceholder width="100%" height={100} borderRadius={0} />
          <View style={styles.locationBody}>
            <ShimmerPlaceholder width={90} height={10} />
            <ShimmerPlaceholder width="90%" height={14} />
            <View style={styles.btnRow}>
              <ShimmerPlaceholder width="48%" height={40} borderRadius={10} />
              <ShimmerPlaceholder width="48%" height={40} borderRadius={10} />
            </View>
          </View>
        </SectionCard>
      </ScrollView>

      <BottomDock>
        <ShimmerPlaceholder width="100%" height={46} borderRadius={12} />
      </BottomDock>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F7FB',
  },
  heroWrap: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingTop: 6,
    paddingBottom: 18,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    gap: 10,
  },
  heroShimmer: {
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  badgeRow: {
    flexDirection: 'row',
    gap: 8,
  },
  tabBarWrap: {
    paddingHorizontal: Spacing.lg,
    paddingTop: 12,
    paddingBottom: 4,
  },
  tabBarTrack: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#E2E8F0',
    padding: 4,
    borderRadius: Radius.full,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    gap: 14,
    paddingBottom: 100,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  flexCol: {
    flex: 1,
    gap: 6,
  },
  locationCard: {
    padding: 0,
    gap: 0,
    overflow: 'hidden',
  },
  locationBody: {
    padding: 14,
    gap: 10,
  },
  btnRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
});

export default VisitDetailSkeleton;
