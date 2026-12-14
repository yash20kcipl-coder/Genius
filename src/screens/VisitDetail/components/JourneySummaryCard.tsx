import dayjs from 'dayjs';
import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { StyleSheet, View } from 'react-native';
import { RootState } from '../../../store/store';
import { AppText, SectionCard } from '../../../components/common';
import { BedDouble, Car, Fuel, Route } from 'lucide-react-native';
import { Colors, Fonts, FontSizes, Radius } from '../../../theme';

interface Props {
  grNo: string;
}

export const JourneySummaryCard: React.FC<Props> = ({ grNo }) => {
  const journeys = useSelector(
    (state: RootState) => state.journey.journeysByGr[grNo] ?? []
  );

  const summary = useMemo(() => {
    const totalDistance = journeys.reduce(
      (sum, j) => sum + (Number(j.distanceKm) || 0),
      0
    );

    const totalMinutes = journeys.reduce((sum, j) => {
      if (!j.startTime || !j.endTime) return sum;
      const diff = dayjs(j.endTime).diff(dayjs(j.startTime), 'minute');
      return sum + (diff > 0 ? diff : 0);
    }, 0);

    const hoursValue =
      totalMinutes > 0
        ? (totalMinutes / 60).toFixed(1).replace(/\.0$/, '')
        : '0';

    const lastVehicle = journeys.find((j) => j.vehicleMode)?.vehicleMode;
    const formattedVehicle = lastVehicle
      ? lastVehicle.charAt(0).toUpperCase() + lastVehicle.slice(1)
      : '—';

    return {
      distance: totalDistance > 0 ? totalDistance.toFixed(1).replace(/\.0$/, '') : '0',
      hours: hoursValue,
      vehicleType: formattedVehicle,
      petrolPrice: '₹0',
      hotelNights: '0',
    };
  }, [journeys]);

  return (
    <SectionCard style={localStyles.card}>
      {/* Header */}
      <View style={localStyles.headerRow}>
        <View style={localStyles.headerIconBox}>
          <Route size={16} color={Colors.primary} strokeWidth={2.2} />
        </View>
        <View style={localStyles.headerTextGroup}>
          <AppText style={localStyles.title}>Journey summary</AppText>
          <AppText style={localStyles.subtitle}>Recorded after completion</AppText>
        </View>
      </View>

      {/* Distance & Journey Time Stat Tiles */}
      <View style={localStyles.statsRow}>
        <View style={localStyles.statBox}>
          <AppText style={localStyles.statLabel}>Distance</AppText>
          <View style={localStyles.statValueRow}>
            <AppText style={localStyles.statValue}>{summary.distance}</AppText>
            <AppText style={localStyles.statUnit}> km</AppText>
          </View>
        </View>

        <View style={localStyles.statBox}>
          <AppText style={localStyles.statLabel}>Journey time</AppText>
          <View style={localStyles.statValueRow}>
            <AppText style={localStyles.statValue}>{summary.hours}</AppText>
            <AppText style={localStyles.statUnit}> hrs</AppText>
          </View>
        </View>
      </View>

      {/* Detail Rows */}
      <View style={localStyles.rowsContainer}>
        <View style={localStyles.detailRow}>
          <View style={[localStyles.rowIconTile, { backgroundColor: '#EFF6FF' }]}>
            <Car size={16} color={Colors.primary} strokeWidth={2.1} />
          </View>
          <AppText style={localStyles.rowLabel}>Vehicle type</AppText>
          <AppText style={localStyles.rowValue}>{summary.vehicleType}</AppText>
        </View>

        <View style={localStyles.rowDivider} />

        <View style={localStyles.detailRow}>
          <View style={[localStyles.rowIconTile, { backgroundColor: '#FFF7ED' }]}>
            <Fuel size={16} color="#EA580C" strokeWidth={2.1} />
          </View>
          <AppText style={localStyles.rowLabel}>Petrol price</AppText>
          <AppText style={localStyles.rowValue}>{summary.petrolPrice}</AppText>
        </View>

        <View style={localStyles.rowDivider} />

        <View style={localStyles.detailRow}>
          <View style={[localStyles.rowIconTile, { backgroundColor: '#F5F3FF' }]}>
            <BedDouble size={16} color="#7C3AED" strokeWidth={2.1} />
          </View>
          <AppText style={localStyles.rowLabel}>Hotel nights</AppText>
          <AppText style={localStyles.rowValue}>{summary.hotelNights}</AppText>
        </View>
      </View>
    </SectionCard>
  );
};

const localStyles = StyleSheet.create({
  card: {
    gap: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTextGroup: {
    flex: 1,
  },
  title: {
    fontSize: FontSizes.base,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  subtitle: {
    color: '#64748B',
    fontSize: FontSizes.xs,
    fontFamily: Fonts.medium,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#F4F7FB',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 2,
  },
  statLabel: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.medium,
    color: '#64748B',
  },
  statValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  statValue: {
    fontSize: FontSizes.h3,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
  },
  statUnit: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.medium,
    color: '#64748B',
  },
  rowsContainer: {
    gap: 10,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowIconTile: {
    width: 32,
    height: 32,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: {
    flex: 1,
    fontSize: FontSizes.sm,
    fontFamily: Fonts.medium,
    color: '#475569',
  },
  rowValue: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  rowDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
});

export default JourneySummaryCard;
