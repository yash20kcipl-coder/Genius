import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  CalendarRange,
  Clock,
  LucideIcon,
} from 'lucide-react-native';
import { CalendarViewMode } from '../../../types/schedule';
import { scheduleStyles } from '../styles';
import { Colors } from '../../../theme';
import { AppText } from '../../../components/common';

interface CalendarHeaderProps {
  currentView: CalendarViewMode;
  onViewChange: (view: CalendarViewMode) => void;
  title: string; // e.g. "Sep 7 – 13, 2026" or "Mon, 7 Sep 2026"
  onPrev: () => void;
  onNext: () => void;
  onToday?: () => void;
  isToday?: boolean;
}

interface TabItem {
  key: CalendarViewMode;
  label: string;
  icon: LucideIcon;
}

const TABS: TabItem[] = [
  { key: 'day', label: 'Day', icon: Clock },
  { key: 'week', label: 'Week', icon: CalendarRange },
  { key: 'month', label: 'Month', icon: CalendarDays },
];

export const CalendarHeader: React.FC<CalendarHeaderProps> = ({
  currentView,
  onViewChange,
  title,
  onPrev,
  onNext,
  onToday,
  isToday = false,
}) => {
  return (
    <View style={scheduleStyles.tabSegmentWrapper}>
      {/* 1. Navigation Row: < 📅 Date Title [Today] > */}
      <View style={scheduleStyles.navRow}>
        <TouchableOpacity
          onPress={onPrev}
          style={scheduleStyles.navArrowBtn}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <ChevronLeft size={18} color={Colors.primary} strokeWidth={2.4} />
        </TouchableOpacity>

        <View style={scheduleStyles.navCenterGroup}>
          <View style={scheduleStyles.navIconBadge}>
            <CalendarDays size={15} color={Colors.primary} strokeWidth={2.2} />
          </View>
          <AppText style={scheduleStyles.navTitleText}>{title}</AppText>
          {onToday && !isToday && (
            <TouchableOpacity
              onPress={onToday}
              style={scheduleStyles.todayPill}
              activeOpacity={0.75}
              hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
            >
              <AppText style={scheduleStyles.todayPillText}>Today</AppText>
            </TouchableOpacity>
          )}
        </View>

        <TouchableOpacity
          onPress={onNext}
          style={scheduleStyles.navArrowBtn}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <ChevronRight size={18} color={Colors.primary} strokeWidth={2.4} />
        </TouchableOpacity>
      </View>

      {/* 2. Segmented Control: [ 🕒 Day | ▦ Week | 🗓 Month ] */}
      <View style={scheduleStyles.segmentedControl}>
        {TABS.map((tab) => {
          const isActive = currentView === tab.key;
          const IconComp = tab.icon;

          return (
            <TouchableOpacity
              key={tab.key}
              style={[
                scheduleStyles.segmentTab,
                isActive && scheduleStyles.segmentTabActive,
              ]}
              onPress={() => onViewChange(tab.key)}
              activeOpacity={0.8}
            >
              <IconComp
                size={14}
                color={isActive ? Colors.white : '#64748B'}
                strokeWidth={isActive ? 2.4 : 2}
              />
              <AppText
                style={[
                  scheduleStyles.segmentText,
                  isActive && scheduleStyles.segmentTextActive,
                ]}
              >
                {tab.label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};
