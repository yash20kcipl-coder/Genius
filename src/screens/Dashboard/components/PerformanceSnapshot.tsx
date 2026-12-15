import { Check } from 'lucide-react-native';
import Svg, { Circle } from 'react-native-svg';
import React, { useEffect, useRef } from 'react';
import { DashboardPerformanceData } from '../types';
import { AppText } from '../../../components/common';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { Colors, Fonts, Shadow, FontSizes, Radius } from '../../../theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface Props {
  data: DashboardPerformanceData;
}

export const PerformanceSnapshot: React.FC<Props> = ({ data }) => {
  const claimsClosedCurrent = data?.claimsClosed?.current;
  const claimsClosedTotal = data?.claimsClosed?.total;
  const isClaimsNA =
    typeof claimsClosedCurrent !== 'number' || typeof claimsClosedTotal !== 'number';
  const claimsClosedPercent = isClaimsNA
    ? 0
    : Math.min(100, Math.round((claimsClosedCurrent / (claimsClosedTotal || 1)) * 100));

  const slaPercentage = data?.slaAdherencePercentage;
  const slaTargetPercentage =
    typeof data?.slaTargetPercentage === 'number' ? data.slaTargetPercentage : 90;
  const isSlaNA = typeof slaPercentage !== 'number';
  const safeSla = isSlaNA ? 0 : Math.max(0, Math.min(100, slaPercentage));
  const isTargetMet =
    !isSlaNA &&
    (typeof data?.isSlaAboveTarget === 'boolean'
      ? data.isSlaAboveTarget
      : safeSla >= slaTargetPercentage);

  const pendingReportsCount = data?.pendingReports;
  const isPendingNA = typeof pendingReportsCount !== 'number';

  const ringSize = 90;
  const strokeWidth = 8.5;
  const radius = (ringSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const targetDashoffset = circumference * (1 - safeSla / 100);

  const animatedOffset = useRef(new Animated.Value(circumference)).current;

  useEffect(() => {
    Animated.timing(animatedOffset, {
      toValue: targetDashoffset,
      duration: 750,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, [targetDashoffset, animatedOffset]);

  return (
    <View style={styles.container}>
      {/* Section Header */}
      <View style={styles.headerRow}>
        <AppText style={styles.sectionHeader}>Performance</AppText>
        <View style={styles.targetRow}>
          {isTargetMet && <Check size={14} color="#059669" strokeWidth={2.5} />}
          {/* <AppText
            style={[
              styles.targetText,
              isSlaNA && styles.targetTextMuted,
              !isSlaNA && !isTargetMet && styles.targetTextWarn,
            ]}
          >
            {isSlaNA ? 'NA' : isTargetMet ? 'Target met' : 'Below target'}
          </AppText> */}
        </View>
      </View>

      {/* Unified Card */}
      <View style={styles.cardContainer}>
        {/* Left: Circular SLA Ring */}
        <View style={styles.ringWrapper}>
          <Svg width={ringSize} height={ringSize}>
            <Circle
              r={radius}
              fill="none"
              cx={ringSize / 2}
              cy={ringSize / 2}
              strokeWidth={strokeWidth}
              stroke="#E2E8F0"
            />
            <AnimatedCircle
              r={radius}
              fill="none"
              rotation="-90"
              cx={ringSize / 2}
              cy={ringSize / 2}
              stroke="#22C55E"
              strokeLinecap="round"
              strokeWidth={strokeWidth}
              strokeDashoffset={animatedOffset}
              origin={`${ringSize / 2}, ${ringSize / 2}`}
              strokeDasharray={`${circumference} ${circumference}`}
            />
          </Svg>
          <View style={styles.ringCenterText}>
            <AppText style={styles.slaValueText}>
              {isSlaNA ? 'NA' : `${safeSla}%`}
            </AppText>
            <AppText style={styles.slaLabelText}>SLA</AppText>
          </View>
        </View>

        {/* Right: Surveys Done + Pending */}
        <View style={styles.rightCol}>
          <View style={styles.metricRow}>
            <AppText style={styles.metricLabel}>Surveys done</AppText>
            <AppText style={styles.metricValue}>
              {isClaimsNA ? 'NA' : claimsClosedCurrent}
              {!isClaimsNA && (
                <AppText style={styles.metricDenominator}>/{claimsClosedTotal}</AppText>
              )}
            </AppText>
          </View>

          <View style={styles.progressTrack}>
            <View
              style={[styles.progressFill, { width: `${claimsClosedPercent}%` }]}
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.metricRow}>
            <AppText style={styles.metricLabel}>Pending · active</AppText>
            <AppText style={styles.pendingValue}>
              {isPendingNA ? 'NA' : pendingReportsCount}
            </AppText>
          </View>

          <AppText style={styles.slaCaption}>
            SLA target above {slaTargetPercentage}%
          </AppText>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  sectionHeader: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  targetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  targetText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: '#059669',
  },
  targetTextWarn: {
    color: '#D97706',
  },
  targetTextMuted: {
    color: '#64748B',
  },
  cardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.xl,
    paddingVertical: 18,
    paddingHorizontal: 18,
    gap: 20,
    ...Shadow.card,
  },
  ringWrapper: {
    width: 90,
    height: 90,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  ringCenterText: {
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  slaValueText: {
    fontSize: FontSizes.xl,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
    lineHeight: 19,
  },
  slaLabelText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.medium,
    color: '#64748B',
    marginTop: 1,
  },
  rightCol: {
    flex: 1,
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  metricLabel: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.medium,
    color: '#475569',
  },
  metricValue: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
  },
  metricDenominator: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.medium,
    color: '#94A3B8',
  },
  progressTrack: {
    height: 5,
    borderRadius: 3,
    backgroundColor: '#E2E8F0',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: Colors.primary,
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 11,
  },
  pendingValue: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.extraBold,
    color: '#B45309',
  },
  slaCaption: {
    fontSize: FontSizes.s9,
    color: '#64748B',
    fontFamily: Fonts.regular,
  },
});

export default PerformanceSnapshot;
