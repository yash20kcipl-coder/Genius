import dayjs from 'dayjs';
import Svg, { Circle } from 'react-native-svg';
import { Colors, Fonts, Radius, FontSizes } from '../../../theme';
import { AppText } from '../../../components/common';
import { Calendar } from 'lucide-react-native';
import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, TouchableOpacity, View } from 'react-native';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export interface DashboardTodaySchedule {
  visitId?: string;
  visitsCount: number | '';
  completedCount?: number | '';
  nextVisitTime?: string;
  nextVisitLocation?: string;
  nextVisitDate?: string;
  nextVisitAddress?: string;
  nextVisitLatitude?: number;
  nextVisitLongitude?: number;
}

export type HeroVariant = 'today_visits' | 'next_visit' | 'no_visits';

interface DashboardHeroSectionProps {
  todaySchedule?: DashboardTodaySchedule;
  onPrimaryActionPress?: (variant: HeroVariant) => void;
  onSecondaryActionPress?: (variant: HeroVariant) => void;
}

/**
 * Renders the Dashboard hero section in three states:
 * 1. today_visits: visitsCount > 0
 * 2. next_visit: visitsCount === 0 and API provides upcoming nextVisit data
 * 3. no_visits: default empty state when neither today nor next visit data is available
 */
export const DashboardHeroSection: React.FC<DashboardHeroSectionProps> = ({
  todaySchedule,
  onPrimaryActionPress,
  onSecondaryActionPress,
}) => {
  const totalVisits = typeof todaySchedule?.visitsCount === 'number' ? todaySchedule.visitsCount : 0;
  const hasTodayVisits = totalVisits > 0;
  const completedVisits = typeof todaySchedule?.completedCount === 'number' ? todaySchedule.completedCount : 0;
  const hasNextVisit = Boolean(!hasTodayVisits && (todaySchedule?.nextVisitLocation?.trim() || todaySchedule?.nextVisitDate?.trim()));
  const variant: HeroVariant = hasTodayVisits ? 'today_visits' : hasNextVisit ? 'next_visit' : 'no_visits';
  const currentVisitIndex = hasTodayVisits ? Math.min(completedVisits + 1, totalVisits) : 0;
  const progressRatio = hasTodayVisits ? Math.min(1, completedVisits / totalVisits) : 0;

  const nextVisitMoment = useMemo(() => {
    if (todaySchedule?.nextVisitDate) {
      const parsed = dayjs(todaySchedule.nextVisitDate);
      if (parsed.isValid()) return parsed;
    }
    return dayjs().add(1, 'day');
  }, [todaySchedule?.nextVisitDate]);

  const nextVisitRelativeLabel = useMemo(() => {
    const isTomorrow = nextVisitMoment.isSame(dayjs().add(1, 'day'), 'day');
    return isTomorrow ? 'Tomorrow' : nextVisitMoment.format('ddd, D MMM');
  }, [nextVisitMoment]);

  const ringSize = 62;
  const strokeWidth = 4.5;
  const radius = (ringSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ringScale = useRef(new Animated.Value(0.9)).current;
  const targetDashoffset = circumference * (1 - progressRatio);
  const animatedOffset = useRef(new Animated.Value(circumference)).current;

  useEffect(() => {
    if (variant !== 'today_visits') {
      animatedOffset.setValue(circumference);
      ringScale.setValue(0.9);
      return;
    }

    Animated.parallel([
      Animated.timing(animatedOffset, {
        toValue: targetDashoffset,
        duration: 750,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      }),
      Animated.spring(ringScale, {
        toValue: 1,
        friction: 6,
        tension: 80,
        useNativeDriver: true,
      }),
    ]).start();
  }, [variant, targetDashoffset, circumference, animatedOffset, ringScale]);

  const heroContent = useMemo(() => {
    const configs: Record<
      HeroVariant,
      {
        eyebrow: string;
        title: string;
        subtitle: string;
        primaryLabel: string;
        secondaryLabel: string;
      }
    > = {
      today_visits: {
        eyebrow: 'Next stop',
        title: todaySchedule?.nextVisitLocation || 'Scheduled Site',
        subtitle: `${todaySchedule?.nextVisitTime || '--:--'} · Visit ${currentVisitIndex} of ${totalVisits}`,
        primaryLabel: 'View details',
        // secondaryLabel: 'Show route',
        secondaryLabel: '',
      },
      next_visit: {
        eyebrow: `Next visit · ${nextVisitRelativeLabel}`,
        title: todaySchedule?.nextVisitLocation || 'Upcoming Site',
        subtitle: `${todaySchedule?.nextVisitTime || 'Scheduled'} · ${nextVisitMoment.format('ddd, D MMM')}`,
        primaryLabel: 'View visit',
        secondaryLabel: 'Schedule',
      },
      no_visits: {
        eyebrow: "Today's schedule",
        title: 'No visits today',
        subtitle: 'Your calendar is clear for today',
        primaryLabel: 'View schedule',
        secondaryLabel: '',
      },
    };
    return configs[variant];
  }, [
    variant,
    todaySchedule?.nextVisitLocation,
    todaySchedule?.nextVisitTime,
    currentVisitIndex,
    totalVisits,
    nextVisitRelativeLabel,
    nextVisitMoment,
  ]);

  return (
    <View style={styles.heroSection}>
      <View style={styles.heroTopRow}>
        <View style={styles.heroInfoCol}>
          <AppText style={styles.heroEyebrow}>{heroContent.eyebrow}</AppText>
          <AppText numberOfLines={1} style={styles.heroTitle}>
            {heroContent.title}
          </AppText>
          <AppText numberOfLines={1} style={styles.heroSubtitle}>
            {heroContent.subtitle}
          </AppText>
        </View>

        {variant === 'today_visits' && (
          <Animated.View
            style={[styles.ringWrapper, { transform: [{ scale: ringScale }] }]}
          >
            <Svg width={ringSize} height={ringSize}>
              <Circle
                r={radius}
                fill="none"
                cx={ringSize / 2}
                cy={ringSize / 2}
                strokeWidth={strokeWidth}
                stroke="rgba(255, 255, 255, 0.2)"
              />
              <AnimatedCircle
                r={radius}
                fill="none"
                rotation="-90"
                cx={ringSize / 2}
                cy={ringSize / 2}
                stroke="#FFFFFF"
                strokeLinecap="round"
                strokeWidth={strokeWidth}
                strokeDashoffset={animatedOffset}
                origin={`${ringSize / 2}, ${ringSize / 2}`}
                strokeDasharray={`${circumference} ${circumference}`}
              />
            </Svg>
            <View style={styles.ringCenterText}>
              <AppText style={styles.ringCountText}>
                {completedVisits}/{totalVisits}
              </AppText>
              <AppText style={styles.ringLabelText}>done</AppText>
            </View>
          </Animated.View>
        )}

        {variant === 'next_visit' && (
          <View style={styles.dateBadgeBox}>
            <AppText style={styles.dateBadgeDay}>
              {nextVisitMoment.format('ddd').toUpperCase()}
            </AppText>
            <AppText style={styles.dateBadgeNum}>{nextVisitMoment.format('D')}</AppText>
          </View>
        )}

        {variant === 'no_visits' && (
          <View style={styles.emptyIconBox}>
            <Calendar size={24} color="#DBEAFE" strokeWidth={1.8} />
          </View>
        )}
      </View>

      <View style={styles.heroActionsRow}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => onPrimaryActionPress?.(variant)}
          style={[
            styles.primaryHeroBtn,
            variant !== 'today_visits' && styles.primaryHeroBtnWide,
          ]}
        >
          <AppText style={styles.primaryHeroBtnText}>{heroContent.primaryLabel}</AppText>
        </TouchableOpacity>

        {!!heroContent.secondaryLabel &&
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => onSecondaryActionPress?.(variant)}
            style={styles.secondaryHeroBtn}
          >
            <AppText style={styles.secondaryHeroBtnText}>{heroContent.secondaryLabel}</AppText>
          </TouchableOpacity>
        }
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  heroSection: {
    marginTop: 14,
    paddingBottom: 4,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  heroInfoCol: {
    flex: 1,
  },
  heroEyebrow: {
    fontSize: FontSizes.xs,
    color: '#BFDBFE',
    fontFamily: Fonts.medium,
    marginBottom: 2,
  },
  heroTitle: {
    fontSize: FontSizes.xl,
    color: '#FFFFFF',
    fontFamily: Fonts.extraBold,
    letterSpacing: -0.3,
    marginBottom: 2,
  },
  heroSubtitle: {
    fontSize: FontSizes.xs,
    color: '#BFDBFE',
    fontFamily: Fonts.medium,
  },
  ringWrapper: {
    width: 62,
    height: 62,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  ringCenterText: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringCountText: {
    fontSize: FontSizes.lg,
    color: '#FFFFFF',
    fontFamily: Fonts.extraBold,
    lineHeight: 16,
  },
  ringLabelText: {
    fontSize: FontSizes.xs,
    color: '#BFDBFE',
    fontFamily: Fonts.medium,
    lineHeight: 12,
  },
  dateBadgeBox: {
    width: 58,
    height: 60,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateBadgeDay: {
    fontSize: FontSizes.sm,
    color: Colors.primary,
    fontFamily: Fonts.bold,
    letterSpacing: 0.4,
  },
  dateBadgeNum: {
    fontSize: FontSizes.lg,
    color: Colors.primary,
    fontFamily: Fonts.extraBold,
    lineHeight: 25,
  },
  emptyIconBox: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 16,
  },
  primaryHeroBtn: {
    gap: 8,
    flex: 1.45,
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.full,
    backgroundColor: '#FFFFFF',
  },
  primaryHeroBtnWide: {
    flex: 1.65,
  },
  primaryHeroBtnText: {
    color: Colors.primary,
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
  },
  secondaryHeroBtn: {
    flex: 1,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  secondaryHeroBtnText: {
    color: '#FFFFFF',
    fontSize: FontSizes.md,
    fontFamily: Fonts.semiBold,
  },
});

export default DashboardHeroSection;
