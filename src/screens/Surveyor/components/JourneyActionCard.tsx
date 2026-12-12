import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { formatDuration } from '../../../utils';
import { JourneyItem } from '../../../store/reducers/journey';
import { MapPin, PlayCircle, StopCircle } from 'lucide-react-native';
import { AppText, AppTextInput, Button } from '../../../components/common';
import { Colors, Fonts, getAccentBorder, Radius, Shadow, Spacing, FontSizes } from '../../../theme';

export interface JourneyActionCardProps {
  activeJourney?: JourneyItem;
  journeyTitle: string;
  onChangeTitle: (text: string) => void;
  locating: boolean;
  onStartPress: () => void;
  onStopPress: () => void;
  vehicleLabel: string;
}

/**
 * Displays either the active in-progress journey with live timer & stop action,
 * or the form to start a new journey.
 */
export const JourneyActionCard: React.FC<JourneyActionCardProps> = ({
  activeJourney,
  journeyTitle,
  onChangeTitle,
  locating,
  onStartPress,
  onStopPress,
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
  return (
    <View
      style={[
        styles.actionCard,
        getAccentBorder(activeJourney ? '#16A34A' : Colors.primary),
      ]}
    >
      {activeJourney ? (
        <View>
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

          <Button
            title="Stop Journey"
            onPress={onStopPress}
            loading={locating}
            icon={<StopCircle size={18} color={Colors.white} strokeWidth={2.2} />}
            style={[styles.ctaButton, styles.stopButton]}
            textStyle={styles.ctaButtonText}
          />
        </View>
      ) : (
        <View>
          <AppText style={styles.cardHeading}>Start a New Journey</AppText>

          <AppTextInput
            style={styles.titleInput}
            placeholder="Journey label (e.g. Hub to Workshop)"
            placeholderTextColor={Colors.textMuted}
            value={journeyTitle}
            onChangeText={onChangeTitle}
          />

          <Button
            loading={locating}
            title="Start Journey"
            textStyle={styles.ctaButtonText}
            onPress={onStartPress}
            style={[styles.ctaButton, styles.startButton]}
            icon={<PlayCircle size={18} color={Colors.white} strokeWidth={2.2} />}
          />
        </View>
      )}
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
  cardHeading: {
    fontSize: FontSizes.md,
    color: Colors.text,
    fontFamily: Fonts.bold,
    marginBottom: Spacing.md,
  },
  titleInput: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    fontSize: FontSizes.md,
    color: Colors.text,
    backgroundColor: Colors.surfaceSecondary,
    marginBottom: Spacing.md,
  },
  ctaButton: {
    marginHorizontal: 0,
    marginBottom: 0,
    paddingVertical: 13,
    borderRadius: Radius.md,
  },
  startButton: {
    backgroundColor: Colors.primary,
  },
  stopButton: {
    backgroundColor: Colors.danger,
  },
  ctaButtonText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: Colors.white,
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
    marginBottom: Spacing.md,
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
