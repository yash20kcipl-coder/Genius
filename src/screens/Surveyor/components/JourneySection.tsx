import React from 'react';
import {
  formatDistance,
  getVehicleModeLabel,
  openLocationSettings,
} from '../../../utils/locationHelper';
import { JourneyCard } from './JourneyCard';
import { formatDuration } from '../../../utils';
import { StyleSheet, View } from 'react-native';
import { JourneyActionCard } from './JourneyActionCard';
import { useJourneyActions } from './useJourneyActions';
import { VehicleSelectionModal } from './VehicleSelectionModal';
import { Colors, Fonts, Radius, Spacing, FontSizes, Shadow } from '../../../theme';
import { Clock, Navigation, PlayCircle, Route, StopCircle } from 'lucide-react-native';
import { AppText, Button, MdFlatList, PermissionModal } from '../../../components/common';

interface JourneySectionProps {
  grNo: string;
  surveyId?: number;
  showActionButton?: boolean;
  isClaimActive?: boolean;
}

export const JourneySection: React.FC<JourneySectionProps> = ({
  grNo,
  surveyId,
  showActionButton = true,
  isClaimActive = true,
}) => {
  const {
    journeys,
    activeJourney,
    completedCount,
    totalDistanceKm,
    locating,
    vehicleMode,
    setVehicleMode,
    vehicleModalVisible,
    setVehicleModalVisible,
    permissionModalVisible,
    setPermissionModalVisible,
    handleOpenVehicleModal,
    handleStartJourney,
    handleStopJourney,
  } = useJourneyActions(grNo, surveyId);

  const recordedJourneys = React.useMemo(() => journeys.filter((j) => j.status !== 'in_progress'), [journeys]);

  return (
    <View style={styles.container}>
      {/* Summary Strip */}
      <View style={styles.summaryRow}>
        <View style={styles.summaryPill}>
          <Route size={15} color={Colors.primary} strokeWidth={2.2} />
          <AppText style={styles.summaryValue}>{journeys.length}</AppText>
          <AppText style={styles.summaryLabel}>Journeys</AppText>
        </View>
        <View style={styles.summaryPill}>
          <Navigation size={15} color="#16A34A" strokeWidth={2.2} />
          <AppText style={styles.summaryValue}>{formatDistance(totalDistanceKm)}</AppText>
          <AppText style={styles.summaryLabel}>Total Distance</AppText>
        </View>
        <View style={styles.summaryPill}>
          <Clock size={15} color="#D97706" strokeWidth={2.2} />
          <AppText style={styles.summaryValue}>{completedCount}</AppText>
          <AppText style={styles.summaryLabel}>Completed</AppText>
        </View>
      </View>

      {/* Active Journey Card */}
      <JourneyActionCard
        activeJourney={activeJourney}
        vehicleLabel={activeJourney ? getVehicleModeLabel(activeJourney.vehicleMode) : ''}
      />

      {/* Journey History List */}
      <AppText style={styles.sectionTitle}>
        Recorded Journeys ({recordedJourneys.length})
      </AppText>

      <MdFlatList
        data={recordedJourneys}
        scrollEnabled={false}
        keyExtractor={(item) => item.id}
        nodatatext="No journeys recorded yet"
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <JourneyCard
            journey={item}
            vehicleLabel={getVehicleModeLabel(item.vehicleMode)}
            formattedDuration={formatDuration(item.startTime, item.endTime)}
          />
        )}
      />

      {/* Start / Stop Journey CTA */}
      {showActionButton ? (
        activeJourney ? (
          <Button
            size="md"
            loading={locating}
            title="Stop Journey"
            onPress={handleStopJourney}
            textStyle={styles.ctaButtonText}
            style={[styles.ctaButton, styles.stopButton]}
            icon={<StopCircle size={18} color={Colors.white} strokeWidth={2.2} />}
          />
        ) : isClaimActive ? (
          <Button
            size="md"
            loading={locating}
            title="Start Journey"
            onPress={handleOpenVehicleModal}
            textStyle={styles.ctaButtonText}
            style={[styles.ctaButton, styles.startButton]}
            icon={<PlayCircle size={18} color={Colors.white} strokeWidth={2.2} />}
          />
        ) : null
      ) : null}

      {/* Vehicle Selection Popup */}
      {showActionButton ? (
        <>
          <VehicleSelectionModal
            locating={locating}
            vehicleMode={vehicleMode}
            onSelectMode={setVehicleMode}
            visible={vehicleModalVisible}
            onConfirm={handleStartJourney}
            onClose={() => setVehicleModalVisible(false)}
          />

          {/* Location Permission Popup */}
          <PermissionModal
            type="location"
            visible={permissionModalVisible}
            onClose={() => setPermissionModalVisible(false)}
            onPrimaryPress={() => {
              setPermissionModalVisible(false);
              void openLocationSettings();
            }}
          />
        </>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: Spacing.md,
  },
  summaryRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  summaryPill: {
    gap: 2,
    flex: 1,
    borderWidth: .5,
    alignItems: 'center',
    borderRadius: Radius.xl,
    borderColor: Colors.border,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.sm,
    backgroundColor: Colors.white,
    ...Shadow.card
  },
  summaryValue: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: Colors.text,
  },
  summaryLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.semiBold,
    color: Colors.textSecondary,
  },
  sectionTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: Colors.text,
    marginTop: Spacing.xs,
  },
  listContent: {
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  ctaButton: {
    marginHorizontal: 0,
    marginBottom: 0,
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
});

export default JourneySection;
