import { View, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import dayjs from 'dayjs';
import { CalendarDayItem } from '../mockData';
import { Radius, Shadow, Spacing, Fonts } from '../../../theme';
import React, { useState, useMemo } from 'react';
import { ChevronRight, Calendar, Clock } from 'lucide-react-native';
import { AppText } from '../../../components/common';

interface Props {
  days: CalendarDayItem[];
  onSelectDay?: (day: CalendarDayItem) => void;
  onViewAllPress?: () => void;
}

export const WeeklyCalendar: React.FC<Props> = ({
  days,
  onSelectDay,
  onViewAllPress,
}) => {
  const [selectedDateStr, setSelectedDateStr] = useState<string>(() => {
    const found = days.find((d) => d.isSelected || d.isToday);
    return found?.fullDate || days[0]?.fullDate || dayjs().format('YYYY-MM-DD');
  });

  const monthLabel = useMemo(() => {
    const firstDate = days[0]?.fullDate;
    if (firstDate) {
      return dayjs(firstDate).format('MMMM YYYY');
    }
    return dayjs().format('MMMM YYYY');
  }, [days]);

  const selectedDayItem = useMemo(() => {
    return days.find((d) => d.fullDate === selectedDateStr) || days[0];
  }, [days, selectedDateStr]);

  const selectedDayFormatted = useMemo(() => {
    if (!selectedDayItem?.fullDate) {
      return dayjs().format('ddd, D MMM');
    }
    return dayjs(selectedDayItem.fullDate).format('ddd, D MMM');
  }, [selectedDayItem]);

  const selectedCount = selectedDayItem?.count ?? 0;

  const handlePress = (item: CalendarDayItem) => {
    setSelectedDateStr(item.fullDate || '');
    onSelectDay?.(item);
  };

  return (
    <View style={styles.calendarContainer}>
      {/* Section Header with Month Context & Full Schedule Link */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <Calendar size={17} color="#2563EB" strokeWidth={2.4} />
          <AppText style={styles.sectionHeader}>Weekly Schedule</AppText>
          <View style={styles.monthBadge}>
            <AppText style={styles.monthBadgeText}>{monthLabel}</AppText>
          </View>
        </View>

        {onViewAllPress && (
          <TouchableOpacity
            onPress={onViewAllPress}
            activeOpacity={0.7}
            style={styles.viewAllBtn}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <AppText style={styles.viewAllText}>Full Schedule</AppText>
            <ChevronRight size={14} color="#2563EB" strokeWidth={2.4} />
          </TouchableOpacity>
        )}
      </View>

      {/* Main Elevated Card Container */}
      <View style={styles.cardContainer}>
        {/* 7-Day Fluid Row */}
        <View style={styles.calendarRow}>
          {days.map((item) => {
            const isSelected =
              item.fullDate === selectedDateStr ||
              (!item.fullDate && item.date === dayjs().date());
            const hasVisits = item.count > 0;
            const isToday =
              item.isToday || dayjs().format('YYYY-MM-DD') === item.fullDate;

            return (
              <TouchableOpacity
                key={`${item.day}-${item.date}-${item.fullDate}`}
                style={[
                  styles.calendarDayCard,
                  isSelected && styles.calendarDayCardSelected,
                  isToday && !isSelected && styles.calendarDayCardToday,
                ]}
                activeOpacity={0.78}
                onPress={() => handlePress(item)}
              >
                {/* Weekday Label (e.g. MON) */}
                <AppText
                  style={[
                    styles.calendarDayText,
                    isSelected && styles.calendarDayTextSelected,
                    isToday && !isSelected && styles.calendarDayTextToday,
                  ]}
                >
                  {item.day}
                </AppText>

                {/* Date Number Token */}
                <View
                  style={[
                    styles.dateToken,
                    isSelected && styles.dateTokenSelected,
                  ]}
                >
                  <AppText
                    style={[
                      styles.calendarDateText,
                      isSelected && styles.calendarDateTextSelected,
                      isToday && !isSelected && styles.calendarDateTextToday,
                    ]}
                  >
                    {item.date}
                  </AppText>
                </View>

                {/* Event Indicator or Quiet Dot */}
                <View style={styles.eventSlot}>
                  {hasVisits ? (
                    <View
                      style={[
                        styles.eventPill,
                        isSelected && styles.eventPillSelected,
                      ]}
                    >
                      <AppText
                        style={[
                          styles.eventPillText,
                          isSelected && styles.eventPillTextSelected,
                        ]}
                      >
                        {item.count}
                      </AppText>
                    </View>
                  ) : (
                    <View style={styles.eventDotEmpty} />
                  )}
                </View>

                {/* Today Bottom Marker */}
                {isToday && (
                  <View
                    style={[
                      styles.todayIndicator,
                      isSelected && styles.todayIndicatorSelected,
                    ]}
                  />
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Selected Day Context Strip */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            if (selectedDayItem) {
              onSelectDay?.(selectedDayItem);
            }
          }}
          style={styles.selectedDayStrip}
        >
          <View style={styles.stripLeft}>
            <Clock size={13} color="#2563EB" strokeWidth={2.4} />
            <AppText style={styles.stripDateText}>{selectedDayFormatted}</AppText>
            <AppText style={styles.stripDivider}>•</AppText>
            <AppText style={styles.stripCountText}>
              {selectedCount > 0
                ? `${selectedCount} ${selectedCount === 1 ? 'Visit' : 'Visits'} Scheduled`
                : 'No visits scheduled'}
            </AppText>
          </View>
          <View style={styles.stripAction}>
            <AppText style={styles.stripActionText}>View Day</AppText>
            <ChevronRight size={13} color="#2563EB" strokeWidth={2.4} />
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  calendarContainer: {
    marginTop: 6,
    marginBottom: Spacing.xl,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionHeader: {
    fontSize: 15,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  monthBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  monthBadgeText: {
    fontSize: 11,
    fontFamily: Fonts.bold,
    color: '#1D4ED8',
  },
  viewAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  viewAllText: {
    fontSize: 12.5,
    fontFamily: Fonts.bold,
    color: '#2563EB',
  },
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.lg,
    borderWidth: 0.5,
    borderColor: '#E2E8F0',
    padding: 11,
    ...Shadow.card,
  },
  calendarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 5,
  },
  calendarDayCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 7,
    paddingHorizontal: 2,
    alignItems: 'center',
    borderColor: '#F1F5F9',
    backgroundColor: '#F8FAFC',
    position: 'relative',
    minHeight: 74,
    justifyContent: 'space-between',
  },
  calendarDayCardToday: {
    borderColor: '#BFDBFE',
    backgroundColor: '#EFF6FF',
  },
  calendarDayCardSelected: {
    borderColor: '#2563EB',
    backgroundColor: '#2563EB',
    ...Platform.select({
      ios: {
        shadowColor: '#2563EB',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.25,
        shadowRadius: 5,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  calendarDayText: {
    fontSize: 9.5,
    fontFamily: Fonts.bold,
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.2,
  },
  calendarDayTextToday: {
    color: '#1D4ED8',
  },
  calendarDayTextSelected: {
    color: '#DBEAFE',
  },
  dateToken: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 1,
  },
  dateTokenSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  calendarDateText: {
    fontSize: 14,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  calendarDateTextToday: {
    color: '#1D4ED8',
  },
  calendarDateTextSelected: {
    color: '#FFFFFF',
  },
  eventSlot: {
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventPill: {
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: Radius.full,
    backgroundColor: '#DBEAFE',
    minWidth: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventPillSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  eventPillText: {
    fontSize: 9.5,
    fontFamily: Fonts.extraBold,
    color: '#1D4ED8',
  },
  eventPillTextSelected: {
    color: '#FFFFFF',
  },
  eventDotEmpty: {
    width: 3.5,
    height: 3.5,
    borderRadius: 2,
    backgroundColor: '#E2E8F0',
  },
  todayIndicator: {
    position: 'absolute',
    bottom: 2,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#2563EB',
  },
  todayIndicatorSelected: {
    backgroundColor: '#FFFFFF',
  },
  selectedDayStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 10,
    paddingTop: 9,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  stripLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  stripDateText: {
    fontSize: 12,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  stripDivider: {
    fontSize: 12,
    color: '#94A3B8',
  },
  stripCountText: {
    fontSize: 12,
    fontFamily: Fonts.medium,
    color: '#64748B',
  },
  stripAction: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  stripActionText: {
    fontSize: 12,
    fontFamily: Fonts.bold,
    color: '#2563EB',
  },
});

export default WeeklyCalendar;
