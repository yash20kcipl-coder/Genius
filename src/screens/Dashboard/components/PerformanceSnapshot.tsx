import React from 'react';
import { View, StyleSheet } from 'react-native';
import { ShieldCheck, CheckCircle2, FileText, TrendingUp } from 'lucide-react-native';
import { DashboardPerformanceData } from '../mockData';
import { Spacing, Radius, Shadow, Fonts } from '../../../theme';
import { AppText } from '../../../components/common';

interface Props {
  data: DashboardPerformanceData;
}

export const PerformanceSnapshot: React.FC<Props> = ({ data }) => {
  const claimsClosedCurrent = data?.claimsClosed?.current ?? 0;
  const claimsClosedTotal = data?.claimsClosed?.total || 1;
  const claimsClosedPercent = Math.min(
    100,
    Math.round((claimsClosedCurrent / claimsClosedTotal) * 100)
  );
  const slaPercentage = data?.slaAdherencePercentage ?? 0;
  const pendingReportsCount = data?.pendingReports ?? 0;

  return (
    <View style={styles.container}>
      {/* Section Header with Status Badge */}
      <View style={styles.headerRow}>
        <AppText style={styles.sectionHeader}>Performance Snapshot</AppText>
        <View style={styles.trendBadge}>
          <TrendingUp size={12} color="#15803D" strokeWidth={2.4} />
          <AppText style={styles.trendText}>Target Met</AppText>
        </View>
      </View>

      {/* Unified Executive Card Container */}
      <View style={styles.cardContainer}>
        <View style={styles.columnsRow}>
          {/* Column 1: SLA Adherence */}
          <View style={styles.metricColumn}>
            <View style={[styles.iconSquircle, styles.iconSquircleGreen]}>
              <ShieldCheck size={14} color="#15803D" strokeWidth={2.4} />
            </View>

            <AppText style={styles.metricLabel} numberOfLines={1}>
              SLA Adherence
            </AppText>

            <View style={styles.valueRow}>
              <AppText style={[styles.metricValue, styles.textGreen]}>
                {slaPercentage}
              </AppText>
              <AppText style={[styles.metricUnit, styles.textGreen]}>%</AppText>
            </View>

            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFillGreen,
                  { width: `${Math.min(100, slaPercentage)}%` },
                ]}
              />
            </View>

            <AppText style={styles.subtextGreen}>Target: &gt;90%</AppText>
          </View>

          {/* Divider 1 */}
          <View style={styles.verticalDivider} />

          {/* Column 2: Claims Closed */}
          <View style={styles.metricColumn}>
            <View style={[styles.iconSquircle, styles.iconSquircleBlue]}>
              <CheckCircle2 size={14} color="#1D4ED8" strokeWidth={2.4} />
            </View>

            <AppText style={styles.metricLabel} numberOfLines={1}>
              Completed Surveys
            </AppText>

            <View style={styles.valueRow}>
              <AppText style={[styles.metricValue, styles.textBlue]}>
                {claimsClosedCurrent}
              </AppText>
              <AppText style={styles.claimsDenominator}>/{claimsClosedTotal}</AppText>
            </View>

            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFillBlue,
                  { width: `${claimsClosedPercent}%` },
                ]}
              />
            </View>

            <AppText style={styles.subtextBlue}>{claimsClosedPercent}% of goal</AppText>
          </View>

          {/* Divider 2 */}
          <View style={styles.verticalDivider} />

          {/* Column 3: Pending Reports */}
          <View style={styles.metricColumn}>
            <View style={[styles.iconSquircle, styles.iconSquircleAmber]}>
              <FileText size={14} color="#B45309" strokeWidth={2.4} />
            </View>

            <AppText style={styles.metricLabel} numberOfLines={1}>
              Pending Survey
            </AppText>

            <View style={styles.valueRow}>
              <AppText style={[styles.metricValue, styles.textAmber]}>
                {pendingReportsCount}
              </AppText>
              <AppText style={styles.reportsUnit}>Active</AppText>
            </View>

            <View style={styles.progressTrack}>
              <View
                style={[
                  styles.progressFillAmber,
                  pendingReportsCount > 0
                    ? styles.progressFillAmberActive
                    : styles.progressFillAmberCleared,
                ]}
              />
            </View>

            <AppText style={styles.subtextAmber}>
              {pendingReportsCount > 0 ? 'Action needed' : 'All cleared'}
            </AppText>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.xl,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionHeader: {
    fontSize: 15,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  trendBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 8,
    paddingVertical: 2.5,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  trendText: {
    fontSize: 11,
    fontFamily: Fonts.bold,
    color: '#15803D',
  },
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.lg,
    borderWidth: 0.5,
    borderColor: '#E2E8F0',
    paddingVertical: 14,
    paddingHorizontal: 10,
    ...Shadow.card,
  },
  columnsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metricColumn: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  verticalDivider: {
    width: 1,
    height: 72,
    backgroundColor: '#F1F5F9',
  },
  iconSquircle: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  iconSquircleGreen: {
    backgroundColor: '#DCFCE7',
  },
  iconSquircleBlue: {
    backgroundColor: '#DBEAFE',
  },
  iconSquircleAmber: {
    backgroundColor: '#FEF3C7',
  },
  metricLabel: {
    fontSize: 11,
    fontFamily: Fonts.semiBold,
    color: '#64748B',
    marginBottom: 4,
    textAlign: 'center',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 6,
  },
  metricValue: {
    fontSize: 20,
    fontFamily: Fonts.extraBold,
    letterSpacing: -0.4,
    lineHeight: 24,
  },
  metricUnit: {
    fontSize: 12,
    fontFamily: Fonts.extraBold,
    marginLeft: 1,
  },
  claimsDenominator: {
    fontSize: 12,
    fontFamily: Fonts.bold,
    color: '#94A3B8',
    marginLeft: 1,
  },
  reportsUnit: {
    fontSize: 10.5,
    fontFamily: Fonts.semiBold,
    color: '#94A3B8',
    marginLeft: 3,
  },
  textGreen: {
    color: '#15803D',
  },
  textBlue: {
    color: '#1D4ED8',
  },
  textAmber: {
    color: '#B45309',
  },
  progressTrack: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    backgroundColor: '#F1F5F9',
    overflow: 'hidden',
    marginBottom: 6,
  },
  progressFillGreen: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: '#16A34A',
  },
  progressFillBlue: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: '#2563EB',
  },
  progressFillAmber: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: '#F59E0B',
  },
  progressFillAmberActive: {
    width: '55%',
  },
  progressFillAmberCleared: {
    width: '100%',
  },
  subtextGreen: {
    fontSize: 10.5,
    fontFamily: Fonts.semiBold,
    color: '#15803D',
    textAlign: 'center',
  },
  subtextBlue: {
    fontSize: 10.5,
    fontFamily: Fonts.semiBold,
    color: '#1D4ED8',
    textAlign: 'center',
  },
  subtextAmber: {
    fontSize: 10.5,
    fontFamily: Fonts.semiBold,
    color: '#B45309',
    textAlign: 'center',
  },
});

export default PerformanceSnapshot;
