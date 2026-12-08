import React from 'react';
import { View, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import {
  ChevronRight,
  AlertTriangle,
  ClipboardList,
  Calendar,
  ArrowRight,
  Clock,
  CheckCircle2,
} from 'lucide-react-native';
import { Radius, Shadow, getAccentBorder, Fonts } from '../../../theme';
import { DashboardTaskAlertsData, DashboardPendingAssignmentsData } from '../mockData';
import { AppText } from '../../../components/common';

// ── 1. COMMAND CENTER HERO: TODAY'S SCHEDULE ─────────────────
interface TodayScheduleHeroCardProps {
  count: number;
  onPress?: () => void;
  nextVisitTime?: string;
  completedCount?: number;
  nextVisitLocation?: string;
}

export const TodayScheduleHeroCard: React.FC<TodayScheduleHeroCardProps> = ({
  count = 0,
  completedCount = 1,
  nextVisitTime = '11:30 AM',
  nextVisitLocation = 'Katargam Site',
  onPress,
}) => {
  const total = Math.max(count, 1);
  const safeCompleted = Math.min(completedCount, total);
  const progressPercent = Math.min(
    100,
    Math.round((safeCompleted / total) * 100)
  );

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.88}
      style={heroStyles.card}
    >
      <View style={heroStyles.cardInner}>
        {/* Header Ribbon: Badge & Progress Tag */}
        <View style={heroStyles.headerRow}>
          <View style={heroStyles.badgePill}>
            <Calendar size={12} color="#1D4ED8" strokeWidth={2.4} />
            <AppText style={heroStyles.badgePillText}>TODAY'S SCHEDULE</AppText>
          </View>

          <View style={heroStyles.progressPill}>
            {count > 0 && safeCompleted > 0 && (
              <CheckCircle2 size={11} color="#059669" strokeWidth={2.4} />
            )}
            <AppText style={heroStyles.progressPillText}>
              {count > 0
                ? `${safeCompleted} of ${count} Completed`
                : 'No Scheduled Visits'}
            </AppText>
          </View>
        </View>

        {/* Center Section: Big Count + Next Visit Info + Action Button */}
        <View style={heroStyles.bodyRow}>
          <View style={heroStyles.bodyLeft}>
            <View style={heroStyles.countRow}>
              <AppText style={heroStyles.countNumber}>{count}</AppText>
              <AppText style={heroStyles.countLabel}>
                {count === 1 ? 'Site Visit' : 'Site Visits'}
              </AppText>
            </View>

            {count > 0 && (
              <View style={heroStyles.nextVisitStrip}>
                <Clock size={12} color="#2563EB" strokeWidth={2.2} />
                <AppText style={heroStyles.nextVisitText} numberOfLines={1}>
                  Next: <AppText style={heroStyles.boldText}>{nextVisitTime}</AppText> •{' '}
                  {nextVisitLocation}
                </AppText>
              </View>
            )}
          </View>

          <View style={heroStyles.bodyRight}>
            <View style={heroStyles.ctaButton}>
              <AppText style={heroStyles.ctaButtonText}>View Route</AppText>
              <ArrowRight size={13} color="#FFFFFF" strokeWidth={2.5} />
            </View>
          </View>
        </View>

        {/* Slim Linear Progress Bar */}
        {count > 0 && (
          <View style={heroStyles.progressTrack}>
            <View
              style={[
                heroStyles.progressFill,
                { width: `${progressPercent}%` },
              ]}
            />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

// ── 2. BENTO ACTION DUO: TASK ALERTS & PENDING REQUESTS ──────
interface DashboardActionDuoProps {
  taskAlerts?: DashboardTaskAlertsData;
  pendingAssignments?: DashboardPendingAssignmentsData;
  onAlertsPress?: () => void;
  onPendingPress?: () => void;
}

export const DashboardActionDuo: React.FC<DashboardActionDuoProps> = ({
  taskAlerts,
  pendingAssignments,
  onAlertsPress,
  onPendingPress,
}) => {
  const alertTotal = taskAlerts?.totalCount ?? 0;
  const overdueCount = taskAlerts?.overdueCount ?? 0;
  const atRiskCount = taskAlerts?.atRiskCount ?? 0;
  const pendingCount = pendingAssignments?.count ?? 0;

  return (
    <View style={duoStyles.containerRow}>
      {/* ── A. Overdue & At-Risk Card ──────────────────────── */}
      <TouchableOpacity
        activeOpacity={0.82}
        onPress={onAlertsPress}
        style={[duoStyles.card, duoStyles.alertCard]}
      >
        <View style={duoStyles.cardContent}>
          {/* Top Bar: Icon Squircle + Sleek Subtle Chevron */}
          <View style={duoStyles.headerBar}>
            <View style={[duoStyles.iconSquircle, duoStyles.iconSquircleAlert]}>
              <AlertTriangle size={15} color="#DC2626" strokeWidth={2.4} />
            </View>
            <ChevronRight size={14} color="#94A3B8" strokeWidth={2.2} />
          </View>

          {/* Metric & Title */}
          <View style={duoStyles.metricBlock}>
            <AppText style={[duoStyles.metricCount, duoStyles.metricCountRed]}>
              {alertTotal}
            </AppText>
            <AppText style={duoStyles.cardTitle}>Task Alerts</AppText>
          </View>

          {/* Clean Subtext */}
          <View style={duoStyles.subtextContainer}>
            {alertTotal === 0 ? (
              <AppText style={duoStyles.statusSuccess}>All caught up</AppText>
            ) : (
              <AppText style={duoStyles.statusText} numberOfLines={1}>
                {overdueCount > 0 && (
                  <AppText style={duoStyles.statusRed}>
                    {overdueCount} overdue
                  </AppText>
                )}
                {overdueCount > 0 && atRiskCount > 0 && ' • '}
                {atRiskCount > 0 && (
                  <AppText style={duoStyles.statusAmber}>
                    {atRiskCount} at risk
                  </AppText>
                )}
                {overdueCount === 0 && atRiskCount === 0 && (
                  <AppText style={duoStyles.statusMuted}>{alertTotal} active</AppText>
                )}
              </AppText>
            )}
          </View>
        </View>
      </TouchableOpacity>

      {/* ── B. Pending Assignments Card ─────────────────────── */}
      <TouchableOpacity
        activeOpacity={0.82}
        onPress={onPendingPress}
        style={[duoStyles.card, duoStyles.pendingCard]}
      >
        <View style={duoStyles.cardContent}>
          {/* Top Bar: Icon Squircle + Sleek Subtle Chevron */}
          <View style={duoStyles.headerBar}>
            <View style={[duoStyles.iconSquircle, duoStyles.iconSquirclePending]}>
              <ClipboardList size={15} color="#D97706" strokeWidth={2.4} />
            </View>
            <ChevronRight size={14} color="#94A3B8" strokeWidth={2.2} />
          </View>

          {/* Metric & Title */}
          <View style={duoStyles.metricBlock}>
            <AppText style={[duoStyles.metricCount, duoStyles.metricCountAmber]}>
              {pendingCount}
            </AppText>
            <AppText style={duoStyles.cardTitle}>Pending Survery</AppText>
          </View>

          {/* Clean Subtext */}
          <View style={duoStyles.subtextContainer}>
            {pendingCount === 0 ? (
              <AppText style={duoStyles.statusSuccess}>No pending items</AppText>
            ) : (
              <AppText style={duoStyles.statusAmber} numberOfLines={1}>
                Awaiting your review
              </AppText>
            )}
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
};

// ── 3. BACKWARD COMPATIBLE EXPORT ─────────────────────────────
export const DashboardSummaryCard = TodayScheduleHeroCard;

// ── STYLES ────────────────────────────────────────────────────
const heroStyles = StyleSheet.create({
  card: {
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#FFFFFF',
    ...getAccentBorder('#2563EB', { side: 'top', baseColor: '#DBEAFE' }),
    ...Platform.select({
      ios: {
        shadowColor: '#1E3A8A',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  cardInner: {
    padding: 14,
    paddingTop: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  badgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  badgePillText: {
    fontSize: 10.5,
    fontFamily: Fonts.extraBold,
    color: '#1D4ED8',
    letterSpacing: 0.5,
  },
  progressPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4.5,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  progressPillText: {
    fontSize: 11,
    fontFamily: Fonts.semiBold,
    color: '#334155',
  },
  bodyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  bodyLeft: {
    flex: 1,
    marginRight: 10,
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginBottom: 4,
  },
  countNumber: {
    fontSize: 26,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
    letterSpacing: -0.5,
    lineHeight: 30,
  },
  countLabel: {
    fontSize: 15,
    fontFamily: Fonts.bold,
    color: '#1E40AF',
  },
  nextVisitStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#E0F2FE',
  },
  nextVisitText: {
    fontSize: 11.5,
    color: '#0369A1',
    fontFamily: Fonts.medium,
  },
  boldText: {
    fontFamily: Fonts.bold,
    color: '#0284C7',
  },
  bodyRight: {
    alignItems: 'flex-end',
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#2563EB',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.full,
    ...Shadow.button,
  },
  ctaButtonText: {
    fontSize: 12,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: '#EFF6FF',
    overflow: 'hidden',
    marginTop: 2,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2563EB',
    borderRadius: 2,
  },
});

const duoStyles = StyleSheet.create({
  containerRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  card: {
    flex: 1,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderTopWidth: 3.5,
    padding: 10,
    minHeight: 104,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#1E3A8A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  alertCard: {
    ...getAccentBorder('#EF4444', { side: 'top', baseColor: '#FEE2E2' }),
    backgroundColor: '#FFFFFF',
  },
  pendingCard: {
    ...getAccentBorder('#F59E0B', { side: 'top', baseColor: '#FEF3C7' }),
    backgroundColor: '#FFFFFF',
  },
  cardContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  iconSquircle: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSquircleAlert: {
    backgroundColor: '#FEE2E2',
  },
  iconSquirclePending: {
    backgroundColor: '#FEF3C7',
  },
  metricBlock: {
    marginVertical: 2,
  },
  metricCount: {
    fontSize: 22,
    fontFamily: Fonts.extraBold,
    letterSpacing: -0.4,
    lineHeight: 26,
    marginBottom: 1,
  },
  metricCountRed: {
    color: '#DC2626',
  },
  metricCountAmber: {
    color: '#D97706',
  },
  cardTitle: {
    fontSize: 12.5,
    fontFamily: Fonts.bold,
    color: '#1E293B',
    letterSpacing: -0.2,
  },
  subtextContainer: {
    marginTop: 2,
    minHeight: 16,
    justifyContent: 'center',
  },
  statusText: {
    fontSize: 11,
    fontFamily: Fonts.medium,
    color: '#64748B',
  },
  statusRed: {
    fontSize: 11,
    fontFamily: Fonts.bold,
    color: '#DC2626',
  },
  statusAmber: {
    fontSize: 11,
    fontFamily: Fonts.bold,
    color: '#B45309',
  },
  statusSuccess: {
    fontSize: 11,
    fontFamily: Fonts.semiBold,
    color: '#059669',
  },
  statusMuted: {
    fontSize: 11,
    fontFamily: Fonts.medium,
    color: '#64748B',
  },
});

export default TodayScheduleHeroCard;
