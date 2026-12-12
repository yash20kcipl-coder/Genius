import React from 'react';
import dayjs from 'dayjs';
import { AppText } from '../../../components/common';
import { JourneyItem } from '../../../store/journeyStore';
import { formatDistance } from '../../../utils/locationHelper';
import { Clock, Navigation, Trash2 } from 'lucide-react-native';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Colors, Fonts, getAccentBorder, Radius, Shadow, Spacing, FontSizes } from '../../../theme';

export interface JourneyCardProps {
  journey: JourneyItem;
  vehicleLabel: string;
  formattedDuration: string;
  onDelete: (journeyId: string) => void;
}

/**
 * Renders a single recorded or in-progress journey card with start/stop addresses and metrics.
 */
export const JourneyCard: React.FC<JourneyCardProps> = ({
  journey,
  vehicleLabel,
  formattedDuration,
  onDelete,
}) => {
  const isLive = journey.status === 'in_progress';

  return (
    <View
      style={[
        styles.journeyCard,
        getAccentBorder(isLive ? '#16A34A' : '#64748B'),
      ]}
    >
      <View style={styles.journeyCardHeader}>
        <View style={styles.journeyTitleWrap}>
          <AppText style={styles.journeyTitle}>{journey.title}</AppText>
          <AppText style={styles.journeyDate}>
            {dayjs(journey.startTime).format('DD MMM YYYY, hh:mm A')} • {vehicleLabel}
            {journey.routeSummary ? ` (${journey.routeSummary})` : ''}
          </AppText>
        </View>

        <View style={styles.headerRight}>
          <View
            style={[
              styles.statusPill,
              { backgroundColor: isLive ? '#DCFCE7' : '#EFF6FF' },
            ]}
          >
            <AppText
              style={[
                styles.statusPillText,
                { color: isLive ? '#16A34A' : Colors.primary },
              ]}
            >
              {isLive ? 'Active' : 'Completed'}
            </AppText>
          </View>

          {!isLive && (
            <TouchableOpacity
              onPress={() => onDelete(journey.id)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Trash2 size={16} color={Colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Start Point */}
      <View style={styles.pointRow}>
        <View style={[styles.pointDot, { backgroundColor: '#16A34A' }]} />
        <View style={styles.pointInfo}>
          <AppText style={styles.pointLabel}>START</AppText>
          <AppText style={styles.pointAddress}>{journey.startLocation.address}</AppText>
        </View>
      </View>

      {/* End Point */}
      {journey.endLocation && (
        <View style={[styles.pointRow, { marginTop: Spacing.sm }]}>
          <View style={[styles.pointDot, { backgroundColor: Colors.danger }]} />
          <View style={styles.pointInfo}>
            <AppText style={styles.pointLabel}>STOP</AppText>
            <AppText style={styles.pointAddress}>{journey.endLocation.address}</AppText>
          </View>
        </View>
      )}

      {/* Footer Metrics */}
      <View style={styles.metricsRow}>
        <View style={styles.metricItem}>
          <Clock size={13} color={Colors.textSecondary} />
          <AppText style={styles.metricText}>{formattedDuration}</AppText>
        </View>
        {journey.distanceKm !== undefined && (
          <View style={styles.metricItem}>
            <Navigation size={13} color={Colors.primary} />
            <AppText style={[styles.metricText, { color: Colors.primary }]}>
              {formatDistance(journey.distanceKm)}
            </AppText>
          </View>
        )}
        {journey.endTime && (
          <AppText style={styles.metricText}>
            Ended {dayjs(journey.endTime).format('hh:mm A')}
          </AppText>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  journeyCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    ...Shadow.card,
  },
  journeyCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  journeyTitleWrap: {
    flex: 1,
    paddingRight: Spacing.sm,
  },
  journeyTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: Colors.text,
  },
  journeyDate: {
    fontSize: FontSizes.s9,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  statusPillText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.semiBold,
  },
  pointRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  pointDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    marginTop: 4,
  },
  pointInfo: {
    flex: 1,
  },
  pointLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: Colors.textSecondary,
    letterSpacing: 0.4,
  },
  pointAddress: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.medium,
    color: Colors.text,
    marginTop: 1,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  metricItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metricText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.medium,
    color: Colors.textSecondary,
  },
});

export default JourneyCard;
