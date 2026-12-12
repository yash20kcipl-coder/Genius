import { View, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import dayjs from 'dayjs';
import {
  CalendarDays,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react-native';
import { getStatusDotColor } from '../styles';
import React, { useMemo, useCallback } from 'react';
import { VisitItem } from '../../../types/schedule';
import { NoData } from '../../../components/common/NoData';
import { makePhoneCall, startNavigation } from '../../../utils';
import { Colors, Radius, Spacing, Shadow, Fonts, FontSizes } from '../../../theme';
import { ScrollView } from '../../../components/common/ScrollView';
import { VisitStatusLegend } from '../components/VisitStatusLegend';
import { ScheduleVisitCard } from '../components/ScheduleVisitCard';
import { AppText } from '../../../components/common';

export interface MonthSectionProps {
  currentMonth: string; // e.g. "2026-09-01"
  selectedDate: string; // e.g. "2026-09-07"
  visits: VisitItem[];
  onSelectDate: (dateStr: string) => void;
  onOpenDayView: (dateStr: string) => void;
  onSelectVisit?: (visit: VisitItem) => void;
  onRefresh?: () => void;
}

export const MonthSection: React.FC<MonthSectionProps> = ({
  currentMonth,
  selectedDate,
  visits,
  onSelectDate,
  onOpenDayView,
  onSelectVisit,
  onRefresh,
}) => {
  const monthStart = dayjs(currentMonth).startOf('month');
  const monthEnd = monthStart.endOf('month');
  const daysInMonth = monthStart.daysInMonth();

  // Starting day of week (0 for Sun, 1 for Mon) -> Align to Monday as 0
  const startDayOfWeek = (monthStart.day() + 6) % 7;

  const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  // Days grid cells
  const cells: Array<{
    dateStr?: string;
    dayNum?: number;
    isCurrentMonth: boolean;
  }> = [];

  // Blank cells before month starts
  for (let i = 0; i < startDayOfWeek; i++) {
    cells.push({ isCurrentMonth: false });
  }

  // Days of current month
  for (let d = 1; d <= daysInMonth; d++) {
    const dStr = monthStart.date(d).format('YYYY-MM-DD');
    cells.push({
      dateStr: dStr,
      dayNum: d,
      isCurrentMonth: true,
    });
  }

  // Visits helper for a date
  const getVisitsForDay = useCallback(
    (dateStr?: string) => {
      if (!dateStr) return [];
      return visits.filter((v) => v.date === dateStr);
    },
    [visits]
  );

  const selectedDayVisits = useMemo(
    () => getVisitsForDay(selectedDate),
    [getVisitsForDay, selectedDate]
  );

  // Month-wide metrics
  const monthStats = useMemo(() => {
    const monthPrefix = monthStart.format('YYYY-MM');
    const monthVisits = visits.filter((v) => v.date.startsWith(monthPrefix));

    const total = monthVisits.length;
    const completed = monthVisits.filter((v) => v.status === 'completed').length;
    const onTime = monthVisits.filter((v) => v.status === 'on_time').length;
    const atRisk = monthVisits.filter(
      (v) => v.status === 'at_risk' || v.status === 'overdue'
    ).length;
    const upcoming = monthVisits.filter((v) => v.status === 'upcoming').length;

    // Determine peak workload date
    const countsByDate: Record<string, number> = {};
    monthVisits.forEach((v) => {
      countsByDate[v.date] = (countsByDate[v.date] || 0) + 1;
    });

    let peakDayFormatted = '—';
    let maxCount = 0;
    Object.entries(countsByDate).forEach(([dateStr, count]) => {
      if (count > maxCount) {
        maxCount = count;
        peakDayFormatted = `${dayjs(dateStr).format('D MMM')} (${count})`;
      }
    });

    return {
      monthTitle: monthStart.format('MMMM YYYY'),
      total,
      completed,
      pending: onTime + upcoming,
      atRisk,
      peakDayFormatted,
    };
  }, [visits, monthStart]);

  const handleCall = useCallback((phone?: string) => {
    makePhoneCall(phone);
  }, []);

  const handleNavigate = useCallback((visit: VisitItem) => {
    startNavigation(visit.lossLocation, visit.insuredName || 'Survey Inspection');
  }, []);

  return (
    <View style={styles.container}>
      <ScrollView
        useThemeBackground={false}
        showsVerticalScrollIndicator={false}
        refreshApi={onRefresh}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── 1. Monthly Overview Hero Banner ───────────────────── */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryHeaderRow}>
            <View style={styles.summaryTitleGroup}>
              <View style={styles.calendarIconBox}>
                <CalendarDays size={16} color={Colors.primary} strokeWidth={2.3} />
              </View>
              <View>
                <AppText style={styles.summaryMainTitle}>Monthly Overview</AppText>
                <AppText style={styles.summarySubTitle}>{monthStats.monthTitle}</AppText>
              </View>
            </View>

            <View style={styles.progressCapsule}>
              <CheckCircle2 size={13} color="#16A34A" strokeWidth={2.4} />
              <AppText style={styles.progressCapsuleText}>
                {monthStats.completed}/{monthStats.total} Completed
              </AppText>
            </View>
          </View>

          {/* Quick Metrics Bar */}
          <View style={styles.metricsBar}>
            <View style={styles.metricItem}>
              <AppText style={styles.metricValue}>{monthStats.total}</AppText>
              <AppText style={styles.metricLabel}>Total Visits</AppText>
            </View>

            <View style={styles.metricDivider} />

            <View style={styles.metricItem}>
              <AppText style={styles.metricValue}>{monthStats.pending}</AppText>
              <AppText style={styles.metricLabel}>Pending</AppText>
            </View>

            <View style={styles.metricDivider} />

            <View style={styles.metricItem}>
              <AppText
                style={[
                  styles.metricValue,
                  monthStats.atRisk > 0 && { color: '#DC2626' },
                ]}
              >
                {monthStats.atRisk}
              </AppText>
              <AppText style={styles.metricLabel}>At Risk / SLA</AppText>
            </View>

            <View style={styles.metricDivider} />

            <View style={styles.metricItem}>
              <AppText style={styles.metricValue}>{monthStats.peakDayFormatted}</AppText>
              <AppText style={styles.metricLabel}>Peak Day</AppText>
            </View>
          </View>
        </View>

        {/* ── 2. Redesigned Calendar Grid Matrix ─────────────────── */}
        <View style={styles.calendarCard}>
          {/* Weekday headers */}
          <View style={styles.weekdayRow}>
            {weekdays.map((w, idx) => {
              const isWeekend = idx >= 5;
              return (
                <AppText
                  key={w}
                  style={[styles.weekdayText, isWeekend && styles.weekendText]}
                >
                  {w}
                </AppText>
              );
            })}
          </View>

          {/* Calendar Grid */}
          <View style={styles.gridContainer}>
            {cells.map((cell, idx) => {
              if (!cell.isCurrentMonth || !cell.dateStr) {
                return <View key={`blank-${idx}`} style={styles.dayCellEmpty} />;
              }

              const isSelected = cell.dateStr === selectedDate;
              const isToday = cell.dateStr === dayjs().format('YYYY-MM-DD');
              const dayVisits = getVisitsForDay(cell.dateStr);
              const count = dayVisits.length;
              const hasSlaCritical = dayVisits.some(
                (v) => v.status === 'at_risk' || v.status === 'overdue'
              );

              return (
                <TouchableOpacity
                  key={cell.dateStr}
                  style={[
                    styles.dayCell,
                    isSelected && styles.dayCellSelected,
                    isToday && !isSelected && styles.dayCellToday,
                  ]}
                  activeOpacity={0.7}
                  onPress={() => onSelectDate(cell.dateStr!)}
                >
                  <AppText
                    style={[
                      styles.dayNumberText,
                      isSelected && styles.dayNumberSelected,
                      isToday && !isSelected && styles.dayNumberToday,
                    ]}
                  >
                    {cell.dayNum}
                  </AppText>

                  {/* Micro Status Dots / Count Pill */}
                  {count > 0 && (
                    <View style={styles.cellFooterRow}>
                      {count > 1 ? (
                        <View
                          style={[
                            styles.countBadge,
                            isSelected && styles.countBadgeSelected,
                            hasSlaCritical && !isSelected && styles.countBadgeCritical,
                          ]}
                        >
                          <AppText
                            style={[
                              styles.countBadgeText,
                              isSelected && styles.countBadgeTextSelected,
                              hasSlaCritical && !isSelected && styles.countBadgeTextCritical,
                            ]}
                          >
                            {count}
                          </AppText>
                        </View>
                      ) : (
                        <View style={styles.singleDotWrap}>
                          <View
                            style={[
                              styles.microDot,
                              { backgroundColor: isSelected ? '#FFFFFF' : getStatusDotColor(dayVisits[0].status) },
                            ]}
                          />
                        </View>
                      )}
                    </View>
                  )}

                  {/* Pulsing SLA Alert dot at top-right for urgent dates */}
                  {hasSlaCritical && !isSelected && <View style={styles.slaDot} />}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* ── 3. Status Legend Bar ───────────────────────────────── */}
        <View style={styles.legendWrapper}>
          <VisitStatusLegend />
        </View>

        {/* ── 4. Selected Day Inspector Cards ────────────────────── */}
        <View style={styles.dayInspectorCard}>
          <View style={styles.inspectorHeader}>
            <View style={styles.inspectorTitleGroup}>
              <AppText style={styles.inspectorTitle}>
                {dayjs(selectedDate).format('ddd, D MMM YYYY')}
              </AppText>
              <View style={styles.inspectorCountChip}>
                <AppText style={styles.inspectorCountChipText}>
                  {selectedDayVisits.length} {selectedDayVisits.length === 1 ? 'Visit' : 'Visits'}
                </AppText>
              </View>
            </View>

            <TouchableOpacity
              style={styles.openTimelineButton}
              activeOpacity={0.75}
              onPress={() => onOpenDayView(selectedDate)}
            >
              <AppText style={styles.openTimelineButtonText}>Timeline</AppText>
              <ArrowRight size={13} color={Colors.primary} strokeWidth={2.4} />
            </TouchableOpacity>
          </View>

          {/* Cards List for Selected Day */}
          {selectedDayVisits.length === 0 ? (
            <NoData
              title="No Visits for Selected Date"
              message="No survey inspections scheduled on this day. Tap another date on the calendar grid."
              style={{ paddingVertical: 20 }}
            />
          ) : (
            <View style={styles.cardsList}>
              {selectedDayVisits.map((v) => (
                <ScheduleVisitCard
                  visit={v}
                  key={v.id}
                  onCall={handleCall}
                  onNavigate={handleNavigate}
                  style={styles.visitCardItem}
                  onSelect={onSelectVisit ? onSelectVisit : (visit) => onOpenDayView(visit.date)}
                />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: 100,
  },
  // ── Overview Summary Banner ──────────────────────────────────
  summaryCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 0.5,
    borderColor: '#E2E8F0',
    marginBottom: 14,
    ...Shadow.card,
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
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  summaryMainTitle: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  summarySubTitle: {
    fontSize: FontSizes.xs,
    color: '#64748B',
    fontFamily: Fonts.medium,
  },
  progressCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  progressCapsuleText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: '#15803D',
  },
  metricsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
  },
  metricValue: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  metricLabel: {
    fontSize: FontSizes.s9,
    color: '#64748B',
    marginTop: 2,
  },
  metricDivider: {
    width: 1,
    height: 20,
    backgroundColor: '#E2E8F0',
  },
  // ── Calendar Grid ────────────────────────────────────────────
  calendarCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Shadow.card,
  },
  weekdayRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  weekdayText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: '#64748B',
    textAlign: 'center',
    width: 40,
    letterSpacing: 0.2,
  },
  weekendText: {
    color: '#94A3B8',
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 8,
  },
  dayCellEmpty: {
    width: '14.28%',
    height: 52,
  },
  dayCell: {
    width: '14.28%',
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    marginVertical: 2,
    position: 'relative',
  },
  dayCellSelected: {
    backgroundColor: Colors.primary,
    ...Platform.select({
      ios: {
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.28,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  dayCellToday: {
    borderWidth: 1.5,
    borderColor: Colors.primary,
    backgroundColor: '#EFF6FF',
  },
  dayNumberText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.semiBold,
    color: '#334155',
  },
  dayNumberSelected: {
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
  },
  dayNumberToday: {
    color: Colors.primary,
    fontFamily: Fonts.bold,
  },
  cellFooterRow: {
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadge: {
    minWidth: 18,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  countBadgeSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  countBadgeCritical: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  countBadgeText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
    color: Colors.primary,
  },
  countBadgeTextSelected: {
    color: '#FFFFFF',
  },
  countBadgeTextCritical: {
    color: '#EF4444',
  },
  singleDotWrap: {
    height: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  microDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  slaDot: {
    position: 'absolute',
    top: 4,
    right: 6,
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#EF4444',
  },
  // ── Legend ───────────────────────────────────────────────────
  legendWrapper: {
    marginTop: 14,
    borderRadius: Radius.md,
    overflow: 'hidden',
    borderWidth: 0.5,
    borderColor: '#E2E8F0',
    ...Shadow.card,
  },
  // ── Selected Day Inspector ───────────────────────────────────
  dayInspectorCard: {
    marginTop: 18,
  },
  inspectorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 2,
  },
  inspectorTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inspectorTitle: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  inspectorCountChip: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  inspectorCountChipText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
  openTimelineButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  openTimelineButtonText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
  cardsList: {
    gap: 12,
  },
  visitCardItem: {
    marginBottom: 0,
  },
});
