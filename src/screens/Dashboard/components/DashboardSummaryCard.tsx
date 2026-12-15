import React from 'react';
import {
  ChevronRight,
  ClipboardList,
  Calendar,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react-native';
import { AppText } from '../../../components/common';
import { View, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Radius, Shadow, getAccentBorder, Fonts, FontSizes } from '../../../theme';
import { DashboardTaskAlertsData, DashboardPendingAssignmentsData } from '../types';

const SHOW_TASK = false

// ── 1. COMMAND CENTER HERO: TODAY'S SCHEDULE ─────────────────
interface TodayScheduleHeroCardProps {
  count: number | '';
  onPress?: () => void;
  nextVisitTime?: string;
  completedCount?: number | '';
  nextVisitLocation?: string;
}

export const TodayScheduleHeroCard: React.FC<TodayScheduleHeroCardProps> = ({
  count = '',
  completedCount = '',
  nextVisitTime = '',
  nextVisitLocation = '',
  onPress,
}) => {
  const isNA = count === '';
  const numericCount = isNA ? 0 : count;
  const total = Math.max(numericCount, 1);
  const safeCompleted = completedCount === '' ? 0 : Math.min(completedCount, total);
  const progressPercent = isNA
    ? 0
    : Math.min(100, Math.round((safeCompleted / total) * 100));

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
            {!isNA && numericCount > 0 && safeCompleted > 0 && (
              <CheckCircle2 size={11} color="#059669" strokeWidth={2.4} />
            )}
            <AppText style={heroStyles.progressPillText}>
              {isNA
                ? 'NA'
                : numericCount > 0
                  ? `${safeCompleted} of ${numericCount} Completed`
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
                {numericCount === 1 ? 'Site Visit' : 'Site Visits'}
              </AppText>
            </View>

            {(isNA || numericCount > 0) && (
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
        {(isNA || numericCount > 0) && (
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
  const taskCount = taskAlerts?.totalCount || 10;
  const atRiskCount = taskAlerts?.atRiskCount || 5;
  const overdueCount = taskAlerts?.overdueCount || 5;
  const pendingCount = pendingAssignments?.count ?? 0;

  return (
    <View style={duoStyles.sectionWrapper}>
      <AppText style={duoStyles.sectionTitle}>Needs attention</AppText>

      <View style={duoStyles.listGap}>
        <TouchableOpacity
          activeOpacity={0.82}
          onPress={onPendingPress}
          style={duoStyles.pendingRowCard}
        >
          <View style={duoStyles.iconSquircle}>
            <ClipboardList size={20} color="#B45309" strokeWidth={2.2} />
          </View>

          <View style={duoStyles.textCol}>
            <AppText style={duoStyles.cardTitle}>Pending surveys</AppText>
            <AppText style={duoStyles.subtitleText} numberOfLines={1}>
              {pendingCount === 0 ? 'No pending items' : 'Awaiting your review'}
            </AppText>
          </View>

          <View style={duoStyles.rightCol}>
            <AppText style={duoStyles.metricCount}>{pendingCount}</AppText>
            <ChevronRight size={16} color="#94A3B8" strokeWidth={2.2} />
          </View>
        </TouchableOpacity>

        {SHOW_TASK &&
          <TouchableOpacity
            activeOpacity={0.82}
            onPress={onAlertsPress}
            style={duoStyles.pendingRowCard}
          >
            <View style={[duoStyles.iconSquircle, duoStyles.alertIconSquircle]}>
              <AlertTriangle size={20} color="#DC2626" strokeWidth={2.2} />
            </View>

            <View style={duoStyles.textCol}>
              <AppText style={duoStyles.cardTitle}>Task List</AppText>
              <AppText style={duoStyles.subtitleText} numberOfLines={1}>
                {taskCount === 0
                  ? 'No overdue or at-risk tasks'
                  : `${overdueCount} overdue • ${atRiskCount} at risk`}
              </AppText>
            </View>

            <View style={duoStyles.rightCol}>
              <AppText style={duoStyles.metricCount}>{taskCount}</AppText>
              <ChevronRight size={16} color="#94A3B8" strokeWidth={2.2} />
            </View>
          </TouchableOpacity>
        }
      </View>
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
    fontSize: FontSizes.sm,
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
    fontSize: FontSizes.sm,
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
    fontSize: FontSizes.display,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
    letterSpacing: -0.5,
    lineHeight: 30,
  },
  countLabel: {
    fontSize: FontSizes.xl,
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
    fontSize: FontSizes.md,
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
    fontSize: FontSizes.md,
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
  sectionWrapper: {
    marginBottom: 16,
  },
  sectionTitle: {
    color: '#0F172A',
    marginBottom: 10,
    letterSpacing: -0.2,
    fontFamily: Fonts.bold,
    fontSize: FontSizes.md,
  },
  listGap: {
    gap: 10,
  },
  pendingRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 14,
    ...Shadow.card,
  },
  iconSquircle: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#FEF3C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertIconSquircle: {
    backgroundColor: '#FEE2E2',
  },
  textCol: {
    flex: 1,
  },
  cardTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  subtitleText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.medium,
    color: '#64748B',
  },
  rightCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metricCount: {
    fontSize: FontSizes.xl,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
    letterSpacing: -0.3,
  },
});

export default TodayScheduleHeroCard;
