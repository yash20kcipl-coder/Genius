import {
  Animated,
  Easing,
  LayoutChangeEvent,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  CalendarRange,
  Clock,
  LucideIcon,
} from 'lucide-react-native';
import { Colors } from '../../../theme';
import { scheduleStyles } from '../styles';
import { AppText } from '../../../components/common';
import { CalendarViewMode } from '../../../types/schedule';
import React, { memo, useEffect, useMemo, useRef, useState } from 'react';

interface CalendarHeaderProps {
  currentView: CalendarViewMode;
  onViewChange: (view: CalendarViewMode) => void;
  title: string; // e.g. "Sep 7 – 13, 2026" or "Mon, 7 Sep 2026"
  onPrev: () => void;
  onNext: () => void;
  onToday?: () => void;
  isToday?: boolean;
  position?: Animated.AnimatedInterpolation<number>;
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

const SEGMENT_PADDING = 4;

export const CalendarHeader: React.FC<CalendarHeaderProps> = memo(({
  currentView,
  onViewChange,
  title,
  onPrev,
  onNext,
  onToday,
  isToday = false,
  position,
}) => {
  const prevTitle = useRef(title);
  const navDirection = useRef<-1 | 0 | 1>(0);
  const [segmentWidth, setSegmentWidth] = useState(0);
  const titleOpacity = useRef(new Animated.Value(1)).current;
  const fallbackPillX = useRef(new Animated.Value(0)).current;
  const titleTranslateX = useRef(new Animated.Value(0)).current;
  const innerWidth = Math.max(0, segmentWidth - SEGMENT_PADDING * 2);
  const tabWidth = TABS.length > 0 ? innerWidth / TABS.length : 0;
  const activeIndex = Math.max(0, TABS.findIndex((t) => t.key === currentView));
  const fallbackTabProgress = useRef(
    TABS.map((_, idx) => new Animated.Value(idx === activeIndex ? 1 : 0))
  ).current;

  // Native-driven interpolation when TabView's `position` is available
  const pillTranslateX = useMemo(() => {
    if (position && tabWidth > 0) {
      return position.interpolate({
        inputRange: TABS.map((_, i) => i),
        outputRange: TABS.map((_, i) => i * tabWidth),
        extrapolate: 'clamp',
      });
    }
    return fallbackPillX;
  }, [position, tabWidth, fallbackPillX]);

  const tabAnimations = useMemo(() => {
    return TABS.map((_, idx) => {
      if (position) {
        return {
          scale: position.interpolate({
            inputRange: [idx - 1, idx, idx + 1],
            outputRange: [0.95, 1, 0.95],
            extrapolate: 'clamp',
          }),
          activeOpacity: position.interpolate({
            inputRange: [idx - 0.7, idx, idx + 0.7],
            outputRange: [0, 1, 0],
            extrapolate: 'clamp',
          }),
          inactiveOpacity: position.interpolate({
            inputRange: [idx - 0.7, idx, idx + 0.7],
            outputRange: [1, 0, 1],
            extrapolate: 'clamp',
          }),
        };
      }
      const progress = fallbackTabProgress[idx];
      return {
        scale: progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0.95, 1],
        }),
        activeOpacity: progress,
        inactiveOpacity: progress.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 0],
        }),
      };
    });
  }, [position, fallbackTabProgress]);

  const handleSegmentLayout = (e: LayoutChangeEvent) => {
    const nextWidth = e.nativeEvent.layout.width;
    if (nextWidth !== segmentWidth) {
      setSegmentWidth(nextWidth);
      if (!position) {
        const nextTabWidth = Math.max(0, nextWidth - SEGMENT_PADDING * 2) / TABS.length;
        fallbackPillX.setValue(activeIndex * nextTabWidth);
      }
    }
  };

  const handlePrevPress = () => {
    navDirection.current = -1;
    onPrev();
  };

  const handleNextPress = () => {
    navDirection.current = 1;
    onNext();
  };

  useEffect(() => {
    if (position) return;

    if (tabWidth > 0) {
      Animated.timing(fallbackPillX, {
        toValue: activeIndex * tabWidth,
        duration: 160,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    }

    fallbackTabProgress.forEach((progress, idx) => {
      Animated.timing(progress, {
        toValue: idx === activeIndex ? 1 : 0,
        duration: 160,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    });
  }, [position, activeIndex, tabWidth, fallbackPillX, fallbackTabProgress]);

  useEffect(() => {
    if (prevTitle.current === title) return;
    prevTitle.current = title;

    const dir = navDirection.current;
    if (dir === 0) return;

    titleOpacity.setValue(0.35);
    titleTranslateX.setValue(dir * 12);

    Animated.parallel([
      Animated.timing(titleOpacity, {
        toValue: 1,
        duration: 180,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(titleTranslateX, {
        toValue: 0,
        duration: 180,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => {
      navDirection.current = 0;
    });
  }, [title, titleOpacity, titleTranslateX]);

  return (
    <View style={scheduleStyles.tabSegmentWrapper}>
      {/* 1. Navigation Row: < 📅 Date Title [Today] > */}
      <View style={scheduleStyles.navRow}>
        <TouchableOpacity
          onPress={handlePrevPress}
          style={scheduleStyles.navArrowBtn}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <ChevronLeft size={18} color={Colors.primary} strokeWidth={2.4} />
        </TouchableOpacity>

        <Animated.View
          style={[
            scheduleStyles.navCenterGroup,
            {
              opacity: titleOpacity,
              transform: [{ translateX: titleTranslateX }],
            },
          ]}
        >
          <View style={scheduleStyles.navIconBadge}>
            <CalendarDays size={15} color={Colors.primary} strokeWidth={2.2} />
          </View>
          <AppText style={scheduleStyles.navTitleText}>{title}</AppText>
        </Animated.View>

        <TouchableOpacity
          onPress={handleNextPress}
          style={scheduleStyles.navArrowBtn}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <ChevronRight size={18} color={Colors.primary} strokeWidth={2.4} />
        </TouchableOpacity>
      </View>

      {/* 2. Segmented Control: [ 🕒 Day | ▦ Week | 🗓 Month ] */}
      <View
        style={[scheduleStyles.segmentedControl, localStyles.segmentedRelative]}
        onLayout={handleSegmentLayout}
      >
        {tabWidth > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              scheduleStyles.segmentTabActive,
              localStyles.slidingPill,
              {
                width: tabWidth,
                transform: [{ translateX: pillTranslateX }],
              },
            ]}
          />
        )}

        {TABS.map((tab, index) => {
          const IconComp = tab.icon;
          const anim = tabAnimations[index];

          return (
            <TouchableOpacity
              key={tab.key}
              activeOpacity={0.8}
              onPress={() => onViewChange(tab.key)}
              style={[scheduleStyles.segmentTab, localStyles.tabZIndex]}
            >
              <Animated.View style={[localStyles.tabStack, { transform: [{ scale: anim.scale }] }]}>
                <Animated.View style={[localStyles.tabInner, { opacity: anim.inactiveOpacity },]}>
                  <IconComp size={12} color="#64748B" strokeWidth={2} />
                  <AppText style={scheduleStyles.segmentText}>
                    {tab.label}
                  </AppText>
                </Animated.View>

                <Animated.View
                  pointerEvents="none"
                  style={[localStyles.tabInner, localStyles.tabActiveOverlay, { opacity: anim.activeOpacity }]}
                >
                  <IconComp size={12} color={Colors.white} strokeWidth={2.4} />
                  <AppText
                    style={[
                      scheduleStyles.segmentText,
                      scheduleStyles.segmentTextActive,
                    ]}
                  >
                    {tab.label}
                  </AppText>
                </Animated.View>
              </Animated.View>
            </TouchableOpacity>
          );
        })}
      </View>
    </View >
  );
});

const localStyles = StyleSheet.create({
  segmentedRelative: {
    position: 'relative',
    overflow: 'hidden',
  },
  slidingPill: {
    borderRadius: 30,
    position: 'absolute',
    top: SEGMENT_PADDING,
    left: SEGMENT_PADDING,
    bottom: SEGMENT_PADDING,
  },
  tabZIndex: {
    zIndex: 1,
  },
  tabStack: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  tabActiveOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
});
