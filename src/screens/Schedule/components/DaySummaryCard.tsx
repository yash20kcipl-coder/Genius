import { View, StyleSheet, StyleProp, ViewStyle, Platform } from 'react-native';
import React, { useMemo } from 'react';
import { VisitItem } from '../../../types/schedule';
import { Calendar, CheckCircle2 } from 'lucide-react-native';
import { Colors, Radius, Spacing, Shadow, Fonts, FontSizes } from '../../../theme';
import { AppText } from '../../../components/common';

export interface DaySummaryCardProps {
  dateTitle: string;
  visits: VisitItem[];
  style?: StyleProp<ViewStyle>;
}

export const DaySummaryCard: React.FC<DaySummaryCardProps> = ({
  dateTitle,
  visits,
  style,
}) => {
  const summaryStats = useMemo(() => {
    const total = visits.length;
    const completed = visits.filter((v) => v.status === 'completed').length;
    const onTime = visits.filter((v) => v.status === 'on_time').length;
    const atRisk = visits.filter(
      (v) => v.status === 'at_risk' || v.status === 'overdue'
    ).length;
    const upcoming = visits.filter((v) => v.status === 'upcoming').length;

    // Total route distance
    const totalDist = visits.reduce((acc, v) => {
      const match = v.distance.match(/[\d.]+/);
      return acc + (match ? parseFloat(match[0]) : 0);
    }, 0);

    // Total transit duration
    const totalTransitMins = visits.reduce((acc, v) => {
      if (!v.travelToNext?.duration) return acc;
      const match = v.travelToNext.duration.match(/\d+/);
      return acc + (match ? parseInt(match[0], 10) : 0);
    }, 0);

    return {
      total,
      completed,
      onTime,
      atRisk,
      upcoming,
      totalDist: totalDist > 0 ? `${totalDist.toFixed(1)} km` : '',
      totalTransit:
        totalTransitMins > 0
          ? totalTransitMins >= 60
            ? `${Math.floor(totalTransitMins / 60)}h ${totalTransitMins % 60}m`
            : `${totalTransitMins} min`
          : '',
    };
  }, [visits]);

  if (visits.length === 0) return null;

  return (
    <View style={[styles.summaryCard, style]}>
      {/* Header Row */}
      <View style={styles.summaryHeaderRow}>
        <View style={styles.summaryTitleGroup}>
          <View style={styles.calendarIconBox}>
            <Calendar size={16} color={Colors.primary} strokeWidth={2.3} />
          </View>
          <View>
            <AppText style={styles.summaryMainTitle}>Daily Itinerary</AppText>
            <AppText style={styles.summarySubTitle}>{dateTitle}</AppText>
          </View>
        </View>

        <View style={styles.progressCapsule}>
          <CheckCircle2 size={13} color="#16A34A" strokeWidth={2.4} />
          <AppText style={styles.progressCapsuleText}>
            {summaryStats.completed}/{summaryStats.total} Done
          </AppText>
        </View>
      </View>

      {/* Quick Metrics Bar */}
      <View style={styles.metricsBar}>
        <View style={styles.metricItem}>
          <AppText style={styles.metricValue}>{summaryStats.total}</AppText>
          <AppText style={styles.metricLabel}>Inspections</AppText>
        </View>

        {Boolean(summaryStats.totalDist) && (
          <>
            <View style={styles.metricDivider} />
            <View style={styles.metricItem}>
              <AppText style={styles.metricValue}>{summaryStats.totalDist}</AppText>
              <AppText style={styles.metricLabel}>Total Route</AppText>
            </View>
          </>
        )}

        {Boolean(summaryStats.totalTransit) && (
          <>
            <View style={styles.metricDivider} />
            <View style={styles.metricItem}>
              <AppText style={styles.metricValue}>{summaryStats.totalTransit}</AppText>
              <AppText style={styles.metricLabel}>Est. Transit</AppText>
            </View>
          </>
        )}
      </View>

      {/* Status Breakdown Pills */}
      <View style={styles.statusChipsRow}>
        {summaryStats.onTime > 0 && (
          <View style={[styles.miniChip, { backgroundColor: '#E0F2FE' }]}>
            <View style={[styles.miniDot, { backgroundColor: '#0284C7' }]} />
            <AppText style={[styles.miniChipText, { color: '#0369A1' }]}>
              {summaryStats.onTime} On Time
            </AppText>
          </View>
        )}

        {summaryStats.upcoming > 0 && (
          <View style={[styles.miniChip, { backgroundColor: '#F1F5F9' }]}>
            <View style={[styles.miniDot, { backgroundColor: '#64748B' }]} />
            <AppText style={[styles.miniChipText, { color: '#475569' }]}>
              {summaryStats.upcoming} Upcoming
            </AppText>
          </View>
        )}

        {summaryStats.completed > 0 && (
          <View style={[styles.miniChip, { backgroundColor: '#DCFCE7' }]}>
            <View style={[styles.miniDot, { backgroundColor: '#16A34A' }]} />
            <AppText style={[styles.miniChipText, { color: '#15803D' }]}>
              {summaryStats.completed} Completed
            </AppText>
          </View>
        )}

        {summaryStats.atRisk > 0 && (
          <View style={[styles.miniChip, { backgroundColor: '#FEF3C7' }]}>
            <View style={[styles.miniDot, { backgroundColor: '#D97706' }]} />
            <AppText style={[styles.miniChipText, { color: '#B45309' }]}>
              {summaryStats.atRisk} Attention
            </AppText>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  summaryCard: {
    borderWidth: .5,
    marginBottom: 14,
    padding: Spacing.md,
    borderRadius: Radius.xl,
    borderColor: '#E2E8F0',
    backgroundColor: Colors.white,
    ...Shadow.card
  },
  summaryHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  calendarIconBox: {
    width: 34,
    height: 34,
    borderWidth: .5,
    borderRadius: 10,
    alignItems: 'center',
    borderColor: '#DBEAFE',
    justifyContent: 'center',
    backgroundColor: '#EFF6FF',
  },
  summaryMainTitle: {
    color: '#0F172A',
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
  },
  summarySubTitle: {
    color: '#64748B',
    fontSize: FontSizes.s9,
    fontFamily: Fonts.medium,
  },
  progressCapsule: {
    gap: 5,
    borderWidth: .5,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    borderColor: '#86EFAC',
    borderRadius: Radius.full,
    backgroundColor: '#DCFCE7',
  },
  progressCapsuleText: {
    color: '#15803D',
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },
  metricsBar: {
    borderWidth: 1,
    marginBottom: 12,
    borderRadius: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    borderColor: '#F1F5F9',
    backgroundColor: '#F8FAFC',
    justifyContent: 'space-between',
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricValue: {
    color: '#0F172A',
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
  },
  metricLabel: {
    color: '#64748B',
    fontSize: FontSizes.s9,
  },
  metricDivider: {
    width: 1,
    height: 22,
    backgroundColor: '#E2E8F0',
  },
  statusChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  miniChip: {
    gap: 5,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    borderRadius: Radius.full,
  },
  miniDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
  miniChipText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.semiBold,
  },
});
