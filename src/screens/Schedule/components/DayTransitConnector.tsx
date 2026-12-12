import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Car } from 'lucide-react-native';
import { VisitItem } from '../../../types/schedule';
import { Colors, Fonts, FontSizes } from '../../../theme';
import { AppText } from '../../../components/common';

export interface DayTransitConnectorProps {
  travel: NonNullable<VisitItem['travelToNext']>;
}

export const DayTransitConnector: React.FC<DayTransitConnectorProps> = ({ travel }) => {
  const isHeavy = travel.trafficCondition === 'heavy';
  const isModerate = travel.trafficCondition === 'moderate';

  const trafficBadgeStyle = isHeavy
    ? styles.trafficHeavy
    : isModerate
      ? styles.trafficModerate
      : styles.trafficNormal;

  const trafficDotStyle = isHeavy
    ? { backgroundColor: '#DC2626' }
    : isModerate
      ? { backgroundColor: '#D97706' }
      : { backgroundColor: '#16A34A' };

  const trafficTextStyle = isHeavy
    ? { color: '#B91C1C' }
    : isModerate
      ? { color: '#B45309' }
      : { color: '#15803D' };

  const trafficLabel = isHeavy ? 'Heavy' : isModerate ? 'Moderate' : 'Light';

  return (
    <View style={styles.travelConnectorRow}>
      <View style={styles.travelPill}>
        <View style={styles.travelIconWrap}>
          <Car size={12} color={Colors.primary} strokeWidth={2.3} />
        </View>

        <AppText style={styles.travelText}>
          Transit: <AppText style={styles.travelHighlight}>{travel.duration}</AppText> • ({travel.distance})
        </AppText>

        {travel.trafficCondition && (
          <View style={[styles.trafficTag, trafficBadgeStyle]}>
            <View style={[styles.trafficDot, trafficDotStyle]} />
            <AppText style={[styles.trafficText, trafficTextStyle]}>{trafficLabel}</AppText>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  travelConnectorRow: {
    paddingVertical: 10,
    alignItems: 'flex-start',
  },
  travelPill: {
    gap: 8,
    borderWidth: .5,
    borderRadius: 20,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  travelIconWrap: {
    width: 24,
    height: 24,
    borderRadius: 15,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  travelText: {
    color: '#475569',
    fontSize: FontSizes.xs,
    fontFamily: Fonts.medium,
  },
  travelHighlight: {
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  trafficTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 10,
  },
  trafficNormal: {
    backgroundColor: '#DCFCE7',
  },
  trafficModerate: {
    backgroundColor: '#FEF3C7',
  },
  trafficHeavy: {
    backgroundColor: '#FEE2E2',
  },
  trafficDot: {
    width: 4,
    height: 4,
    borderRadius: 2.5,
  },
  trafficText: {
    fontSize: FontSizes.s8,
    fontFamily: Fonts.bold,
  },
});
