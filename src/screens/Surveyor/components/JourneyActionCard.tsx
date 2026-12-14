import { StyleSheet, View } from 'react-native';
import { formatDuration } from '../../../utils';
import React, { useEffect, useState } from 'react';
import { JourneyItem } from '../../../store/reducers/journey';
import { MapPin } from 'lucide-react-native';
import { AppText } from '../../../components/common';
import { Colors, Fonts, getAccentBorder, Radius, Shadow, Spacing, FontSizes } from '../../../theme';

export interface JourneyActionCardProps {
  activeJourney?: JourneyItem;
  vehicleLabel: string;
}

/**
 * Displays the active in-progress journey with live timer and start location.
 */
export const JourneyActionCard: React.FC<JourneyActionCardProps> = ({
  activeJourney,
  vehicleLabel,
}) => {
  const [formattedDuration, setFormattedDuration] = useState(() =>
    activeJourney ? formatDuration(activeJourney.startTime) : '00:00:00'
  );

  useEffect(() => {
    if (!activeJourney) {
      setFormattedDuration('00:00:00');
      return;
    }
    setFormattedDuration(formatDuration(activeJourney.startTime));
    const interval = setInterval(() => {
      setFormattedDuration(formatDuration(activeJourney.startTime));
    }, 1000);
    return () => clearInterval(interval);
  }, [activeJourney]);
  if (!activeJourney) {
    return null;
  }

  return (
    <View style={[styles.actionCard, getAccentBorder('#16A34A')]}>
      <View style={styles.activeHeader}>
        <View style={styles.liveBadge}>
          <View style={styles.liveDot} />
          <AppText style={styles.liveBadgeText}>JOURNEY IN PROGRESS</AppText>
        </View>
        <AppText style={styles.timerText}>{formattedDuration}</AppText>
      </View>

      <AppText style={styles.activeTitle}>
        {activeJourney.title} • {vehicleLabel}
      </AppText>

      <View style={styles.coordBox}>
        <View style={styles.coordHeader}>
          <MapPin size={14} color={Colors.primary} strokeWidth={2.2} />
          <AppText style={styles.coordLabel}>Start Location</AppText>
        </View>
        <AppText style={styles.addressText}>
          {activeJourney.startLocation.address}
        </AppText>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  actionCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    ...Shadow.card,
  },
  activeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    gap: 6,
  },
  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#16A34A',
  },
  liveBadgeText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#16A34A',
  },
  timerText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#16A34A',
  },
  activeTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  coordBox: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: Radius.md,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 4,
  },
  coordHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  coordLabel: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: Colors.primary,
  },
  addressText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.medium,
    color: Colors.text,
    lineHeight: 18,
  },
});

export default JourneyActionCard;
