import { View, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import dayjs from 'dayjs';
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  ArrowRight,
} from 'lucide-react-native';
import { getStatusDotColor } from '../styles';
import { AppText } from '../../../components/common';
import { NoData } from '../../../components/common/NoData';
import React, { useState, useMemo, useCallback } from 'react';
import { makePhoneCall, startNavigation } from '../../../utils';
import { VisitItem, VisitStatus } from '../../../types/schedule';
import { ScrollView } from '../../../components/common/ScrollView';
import { VisitStatusLegend } from '../components/VisitStatusLegend';
import { ScheduleVisitCard } from '../components/ScheduleVisitCard';
import { Colors, Radius, Spacing, Shadow, getAccentBorder, Fonts, FontSizes } from '../../../theme';

export interface WeekSectionProps {
  startDate: string; // e.g. "2026-09-07"
  visits: VisitItem[];
  onRefresh?: () => void;
  onSelectDay: (dateStr: string) => void;
  onSelectVisit: (visit: VisitItem) => void;
}

const parseVisitHour = (time?: string): number | null => {
  if (!time) return null;
  const match = time.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!match) return null;
  let h = parseInt(match[1], 10);
  const isPM = match[3].toUpperCase() === 'PM';
  if (isPM && h !== 12) h += 12;
  if (!isPM && h === 12) h = 0;
  return h;
};

const STATUS_SEVERITY: Record<VisitStatus, number> = {
  overdue: 5,
  at_risk: 4,
  on_time: 3,
  completed: 2,
  upcoming: 1,
};

export const WeekSection: React.FC<WeekSectionProps> = ({
  startDate,
  visits,
  onSelectVisit,
  onSelectDay,
  onRefresh,
}) => {
  const start = dayjs(startDate);

  // 7 days of the active week
  const days = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = start.add(i, 'day');
      const dateStr = d.format('YYYY-MM-DD');
      const dayVisits = visits.filter((v) => v.date === dateStr);
      return {
        dateStr,
        dayName: d.format('ddd'),
        dayNum: d.format('D'),
        fullDateFormatted: d.format('ddd, D MMM YYYY'),
        isToday: d.isSame(dayjs(), 'day'),
        visitCount: dayVisits.length,
      };
    });
  }, [start, visits]);

  // Selected day for the detailed inspection preview below grid
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    // Default to today if it falls in the week, otherwise startDate
    const todayStr = dayjs().format('YYYY-MM-DD');
    const hasToday = days.some((d) => d.dateStr === todayStr);
    return hasToday ? todayStr : startDate;
  });

  // Calculate week overview metrics
  const weekStats = useMemo(() => {
    const weekDateSet = new Set(days.map((d) => d.dateStr));
    const weekVisits = visits.filter((v) => weekDateSet.has(v.date));

    const total = weekVisits.length;
    const completed = weekVisits.filter((v) => v.status === 'completed').length;
    const onTime = weekVisits.filter((v) => v.status === 'on_time').length;
    const atRisk = weekVisits.filter(
      (v) => v.status === 'at_risk' || v.status === 'overdue'
    ).length;
    const upcoming = weekVisits.filter((v) => v.status === 'upcoming').length;

    // Busiest day
    let busiestDayName = '—';
    let maxVisits = 0;
    days.forEach((d) => {
      if (d.visitCount > maxVisits) {
        maxVisits = d.visitCount;
        busiestDayName = `${d.dayName} (${d.visitCount})`;
      }
    });

    return {
      total,
      completed,
      onTime,
      atRisk,
      upcoming,
      busiestDayName,
      endDate: start.add(6, 'day').format('D MMM YYYY'),
      startDateFormatted: start.format('D MMM'),
    };
  }, [days, visits, start]);

  // Status badge colors
  const getStatusColor = (status: VisitStatus) => {
    const dotColor = getStatusDotColor(status);
    switch (status) {
      case 'completed':
        return { bg: '#DCFCE7', border: '#86EFAC', dot: dotColor, text: '#15803D' };
      case 'on_time':
        return { bg: '#E0F2FE', border: '#BAE6FD', dot: dotColor, text: '#0369A1' };
      case 'at_risk':
        return { bg: '#FEF3C7', border: '#FDE68A', dot: dotColor, text: '#B45309' };
      case 'overdue':
        return { bg: '#FEE2E2', border: '#FECACA', dot: dotColor, text: '#B91C1C' };
      case 'upcoming':
      default:
        return { bg: '#F1F5F9', border: '#CBD5E1', dot: dotColor, text: '#475569' };
    }
  };

  // Dynamic time slots derived from the active week's visits
  const timeSlots = useMemo(() => {
    const weekDateSet = new Set(days.map((d) => d.dateStr));
    const hourSet = new Set<number>();
    let hasUnscheduledTime = false;

    visits.forEach((v) => {
      if (!weekDateSet.has(v.date)) return;
      const h = parseVisitHour(v.time);
      if (h === null) {
        hasUnscheduledTime = true;
      } else {
        hourSet.add(h);
      }
    });

    const slots = Array.from(hourSet)
      .sort((a, b) => a - b)
      .map((hour) => ({
        label: dayjs().hour(hour).minute(0).format('h A'),
        hour,
      }));

    if (hasUnscheduledTime) {
      slots.push({ label: '—', hour: -1 });
    }

    return slots;
  }, [days, visits]);

  // Find all visits for a specific day and time slot
  const getVisitsForSlot = (dateStr: string, slotHour: number) => {
    return visits.filter((v) => {
      if (v.date !== dateStr) return false;
      const h = parseVisitHour(v.time);
      return slotHour === -1 ? h === null : h === slotHour;
    });
  };

  const handleCall = useCallback((phone?: string) => {
    makePhoneCall(phone);
  }, []);

  const handleNavigate = useCallback((visit: VisitItem) => {
    startNavigation(visit.lossLocation, visit.insuredName || 'Survey Inspection');
  }, []);

  // Filter visits for currently selected day
  const selectedDayVisits = useMemo(() => {
    return visits.filter((v) => v.date === selectedDate);
  }, [visits, selectedDate]);

  const selectedDayInfo = days.find((d) => d.dateStr === selectedDate);

  return (
    <View style={styles.container}>
      <ScrollView
        refreshApi={onRefresh}
        useThemeBackground={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── 1. Weekly Executive Overview Hero Card ────────────── */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryHeaderRow}>
            <View style={styles.summaryTitleGroup}>
              <View style={styles.calendarIconBox}>
                <CalendarDays size={16} color={Colors.primary} strokeWidth={2.3} />
              </View>
              <View>
                <AppText style={styles.summaryMainTitle}>Weekly Workload</AppText>
                <AppText style={styles.summarySubTitle}>
                  {weekStats.startDateFormatted} – {weekStats.endDate}
                </AppText>
              </View>
            </View>

            <View style={styles.progressCapsule}>
              <CheckCircle2 size={13} color="#16A34A" strokeWidth={2.4} />
              <AppText style={styles.progressCapsuleText}>
                {weekStats.completed}/{weekStats.total} Completed
              </AppText>
            </View>
          </View>

          {/* Quick Metrics Bar */}
          <View style={styles.metricsBar}>
            <View style={styles.metricItem}>
              <AppText style={styles.metricValue}>{weekStats.total}</AppText>
              <AppText style={styles.metricLabel}>Total Visits</AppText>
            </View>

            <View style={styles.metricDivider} />

            <View style={styles.metricItem}>
              <AppText style={styles.metricValue}>{weekStats.onTime + weekStats.upcoming}</AppText>
              <AppText style={styles.metricLabel}>Pending</AppText>
            </View>

            <View style={styles.metricDivider} />

            <View style={styles.metricItem}>
              <AppText style={styles.metricValue}>{weekStats.busiestDayName}</AppText>
              <AppText style={styles.metricLabel}>Peak Day</AppText>
            </View>
          </View>
        </View>

        {/* ── 2. Interactive 7-Day Grid Matrix ───────────────────── */}
        <View style={styles.gridCard}>
          {/* Header Row: 7 Day Columns */}
          <View style={styles.headerRow}>
            <View style={styles.timeAxisGutter}>
              <Clock size={13} color="#94A3B8" strokeWidth={2} />
            </View>

            {days.map((d) => {
              const isSelected = d.dateStr === selectedDate;

              return (
                <TouchableOpacity
                  key={d.dateStr}
                  activeOpacity={0.7}
                  onPress={() => setSelectedDate(d.dateStr)}
                  style={[
                    styles.dayHeaderCell,
                    isSelected && styles.selectedHeaderCell,
                    d.isToday && !isSelected && styles.todayHeaderCell,
                  ]}
                >
                  <AppText
                    style={[
                      styles.dayHeaderText,
                      isSelected && styles.selectedHeaderText,
                      d.isToday && !isSelected && styles.todayHeaderText,
                    ]}
                  >
                    {d.dayName}
                  </AppText>
                  <AppText
                    style={[
                      styles.dayNumberText,
                      isSelected && styles.selectedDayNumberText,
                      d.isToday && !isSelected && styles.todayNumberText,
                    ]}
                  >
                    {d.dayNum}
                  </AppText>

                  {/* Dot indicator for days with visits */}
                  {d.visitCount > 0 && (
                    <View
                      style={[
                        styles.visitCountIndicator,
                        isSelected && { backgroundColor: '#FFFFFF' },
                      ]}
                    />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Time Slot Rows */}
          {timeSlots.length === 0 ? (
            <View style={styles.emptyGridRow}>
              <AppText style={styles.emptyGridText}>
                No visits scheduled this week
              </AppText>
            </View>
          ) : (
            timeSlots.map((slot, sIdx) => {
              const isLastSlot = sIdx === timeSlots.length - 1;

              return (
                <View
                  key={slot.label}
                  style={[styles.slotRow, isLastSlot && { borderBottomWidth: 0 }]}
                >
                  {/* Left Time Label */}
                  <View style={styles.timeAxisGutter}>
                    <AppText style={styles.timeLabelText}>{slot.label}</AppText>
                  </View>

                  {/* 7 Columns for this slot */}
                  {days.map((d) => {
                    const slotVisits = getVisitsForSlot(d.dateStr, slot.hour);
                    const isDaySelected = d.dateStr === selectedDate;

                    // Find the most critical visit in this slot to drive alert coloring (never mask risk)
                    const mostUrgentVisit =
                      slotVisits.length > 0
                        ? [...slotVisits].sort(
                          (a, b) =>
                            (STATUS_SEVERITY[b.status] || 0) -
                            (STATUS_SEVERITY[a.status] || 0)
                        )[0]
                        : undefined;

                    return (
                      <TouchableOpacity
                        key={`${slot.label}-${d.dateStr}`}
                        style={[
                          styles.gridCell,
                          isDaySelected && styles.selectedColumnCell,
                        ]}
                        activeOpacity={0.7}
                        onPress={() => {
                          setSelectedDate(d.dateStr);
                          if (mostUrgentVisit) {
                            onSelectVisit(mostUrgentVisit);
                          }
                        }}
                      >
                        {mostUrgentVisit && (
                          <View
                            style={[
                              styles.visitPillBlock,
                              {
                                backgroundColor: getStatusColor(mostUrgentVisit.status).bg,
                                ...getAccentBorder(getStatusColor(mostUrgentVisit.status).dot, {
                                  accentWidth: 3.5,
                                  baseColor: getStatusColor(mostUrgentVisit.status).border,
                                }),
                              },
                            ]}
                          >
                            <View style={styles.pillTopRow}>
                              <AppText
                                style={[
                                  styles.visitPillText,
                                  { color: getStatusColor(mostUrgentVisit.status).text },
                                ]}
                                numberOfLines={1}
                              >
                                {mostUrgentVisit.lob
                                  ? mostUrgentVisit.lob.slice(0, 3)
                                  : slotVisits.length}
                              </AppText>

                              {/* Multi-visit count pill */}
                              {Boolean(mostUrgentVisit.lob) && slotVisits.length > 1 && (
                                <View style={styles.multiCountBadge}>
                                  <AppText style={styles.multiCountText}>
                                    +{slotVisits.length - 1}
                                  </AppText>
                                </View>
                              )}
                            </View>

                            {/* Multi-status micro dots showing individual statuses */}
                            {slotVisits.length > 1 && (
                              <View style={styles.multiStatusDotsRow}>
                                {slotVisits.slice(0, 3).map((v, i) => (
                                  <View
                                    key={v.id || i}
                                    style={[
                                      styles.statusMicroDot,
                                      { backgroundColor: getStatusColor(v.status).dot },
                                    ]}
                                  />
                                ))}
                              </View>
                            )}
                          </View>
                        )}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              );
            })
          )}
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
                {selectedDayInfo?.fullDateFormatted || selectedDate}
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
              onPress={() => onSelectDay(selectedDate)}
            >
              <AppText style={styles.openTimelineButtonText}>Timeline</AppText>
              <ArrowRight size={13} color={Colors.primary} strokeWidth={2.4} />
            </TouchableOpacity>
          </View>

          {/* Visit Cards List for Selected Day */}
          {selectedDayVisits.length == 0 ? (
            <NoData
              style={{ paddingVertical: 20 }}
              title="No Visits for this Day"
              message="No survey inspection calls are scheduled on this date. Select another day on the calendar grid."
            />
          ) : (
            <View style={styles.cardsList}>
              {selectedDayVisits.map((v) => (
                <ScheduleVisitCard
                  key={v.id}
                  visit={v}
                  onSelect={onSelectVisit}
                  onCall={handleCall}
                  onNavigate={handleNavigate}
                  style={styles.visitCardItem}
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
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: 100,
  },
  // ── Overview Summary Banner ──────────────────────────────────
  summaryCard: {
    borderWidth: 0.5,
    marginBottom: 14,
    padding: Spacing.md,
    borderRadius: Radius.xl,
    borderColor: '#E2E8F0',
    backgroundColor: Colors.white,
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
    borderWidth: 0.5,
    borderColor: '#DBEAFE',
  },
  summaryMainTitle: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  summarySubTitle: {
    fontSize: FontSizes.s9,
    color: '#64748B',
    fontFamily: Fonts.medium,
  },
  progressCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 0.5,
    borderColor: '#86EFAC',
  },
  progressCapsuleText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#15803D',
  },
  metricsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 0.5,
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
  },
  metricDivider: {
    width: 1,
    height: 20,
    backgroundColor: '#E2E8F0',
  },
  // ── Grid Matrix ──────────────────────────────────────────────
  gridCard: {
    borderWidth: 0.5,
    overflow: 'hidden',
    borderRadius: Radius.xl,
    borderColor: '#E2E8F0',
    backgroundColor: Colors.white,
    ...Shadow.card,
  },
  headerRow: {
    paddingVertical: 5,
    flexDirection: 'row',
    borderBottomWidth: 0.5,
    borderBottomColor: '#E2E8F0',
    backgroundColor: '#FAFCFF',
  },
  timeAxisGutter: {
    width: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayHeaderCell: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 6,
    marginHorizontal: 1,
    paddingHorizontal: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectedHeaderCell: {
    backgroundColor: Colors.primary,
    ...Platform.select({
      ios: {
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  todayHeaderCell: {
    borderWidth: 0,
    borderColor: Colors.primary,
    backgroundColor: '#e4f0feff',
  },
  dayHeaderText: {
    color: '#64748B',
    letterSpacing: 0.3,
    fontSize: FontSizes.s8,
    fontFamily: Fonts.bold,
    textTransform: 'uppercase',
  },
  selectedHeaderText: {
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
  },
  todayHeaderText: {
    color: Colors.primary,
    fontFamily: Fonts.bold,
  },
  dayNumberText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    marginTop: 1,
  },
  selectedDayNumberText: {
    color: '#FFFFFF',
  },
  todayNumberText: {
    color: Colors.primary,
  },
  visitCountIndicator: {
    width: 4,
    height: 4,
    marginTop: 3,
    borderRadius: 2,
    backgroundColor: Colors.primary,
  },
  slotRow: {
    flexDirection: 'row',
    height: 48,
    borderBottomWidth: 0.5,
    borderBottomColor: '#F1F5F9',
    alignItems: 'center',
  },
  timeLabelText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.semiBold,
    color: '#94A3B8',
  },
  emptyGridRow: {
    paddingVertical: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyGridText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.medium,
    color: '#94A3B8',
  },
  gridCell: {
    flex: 1,
    height: '100%',
    borderLeftWidth: 0.5,
    borderLeftColor: '#F1F5F9',
    padding: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedColumnCell: {
    backgroundColor: 'rgba(26, 60, 143, 0.03)',
  },
  visitPillBlock: {
    width: '94%',
    minHeight: 28,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    paddingHorizontal: 2,
    paddingVertical: 2,
  },
  pillTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  visitPillText: {
    fontSize: FontSizes.s8,
    fontFamily: Fonts.extraBold,
    letterSpacing: -0.2,
  },
  multiCountBadge: {
    backgroundColor: '#1E293B',
    borderRadius: 4,
    paddingHorizontal: 3,
    paddingVertical: 0.5,
  },
  multiCountText: {
    fontSize: FontSizes.s8,
    fontFamily: Fonts.extraBold,
    color: '#FFFFFF',
  },
  multiStatusDotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2.5,
    marginTop: 2,
  },
  statusMicroDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  // ── Legend ───────────────────────────────────────────────────
  legendWrapper: {
    marginTop: 14,
    borderWidth: 0.5,
    overflow: 'hidden',
    borderRadius: Radius.lg,
    borderColor: '#E2E8F0',
    ...Shadow.card,
  },
  // ── Selected Day Inspector ───────────────────────────────────
  dayInspectorCard: {
    marginTop: 16,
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
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 0.5,
    borderColor: '#DBEAFE',
  },
  inspectorCountChipText: {
    fontSize: FontSizes.s8,
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
  openTimelineButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.full,
    borderWidth: 0.5,
    borderColor: '#DBEAFE',
  },
  openTimelineButtonText: {
    fontSize: FontSizes.s9,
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
