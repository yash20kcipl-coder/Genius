import {
  formatDistance,
  getLiveJourneyLocation,
  getPathDistanceKm,
  getVehicleModeLabel,
  openLocationSettings,
  requestLocationPermission,
  TravelVehicleMode,
} from '../../../utils/locationHelper';
import { JourneyCard } from './JourneyCard';
import { StyleSheet, View } from 'react-native';
import { JourneyActionCard } from './JourneyActionCard';
import React, { useEffect, useMemo, useState } from 'react';
import { VehicleSelectionModal } from './VehicleSelectionModal';
import { Colors, Fonts, Radius, Spacing, FontSizes } from '../../../theme';
import { Clock, MapPin, Navigation, Route } from 'lucide-react-native';
import { showToast as showGlobalToast } from '../../../store/toastStore';
import { JourneyItem, useJourneyStore } from '../../../store/journeyStore';
import { AppText, MdFlatList, PermissionModal } from '../../../components/common';

import { formatDuration } from '../../../utils';

interface JourneySectionProps {
  grNo: string;
}

export const JourneySection: React.FC<JourneySectionProps> = ({ grNo }) => {
  const journeysByGr = useJourneyStore((s) => s.journeysByGr);
  const initJourneys = useJourneyStore((s) => s.initJourneys);
  const startJourney = useJourneyStore((s) => s.startJourney);
  const stopJourney = useJourneyStore((s) => s.stopJourney);
  const deleteJourney = useJourneyStore((s) => s.deleteJourney);

  const [tick, setTick] = useState(0);
  const [locating, setLocating] = useState(false);
  const [journeyTitle, setJourneyTitle] = useState('');
  const [vehicleModalVisible, setVehicleModalVisible] = useState(false);
  const [permissionModalVisible, setPermissionModalVisible] = useState(false);
  const [vehicleMode, setVehicleMode] = useState<TravelVehicleMode>('driving');

  const journeys: JourneyItem[] = useMemo(() => journeysByGr[grNo] ?? [], [journeysByGr, grNo]);
  const activeJourney = useMemo(() => journeys.find((j) => j.status === 'in_progress'), [journeys]);
  const completedCount = journeys.filter((j) => j.status === 'completed').length;
  const totalDistanceKm = journeys.reduce((sum, j) => sum + (j.distanceKm ?? 0), 0);

  useEffect(() => {
    initJourneys(grNo);
  }, [grNo, initJourneys]);

  useEffect(() => {
    if (!activeJourney) {
      return;
    }
    const interval = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, [activeJourney]);

  const handleOpenVehicleModal = async () => {
    if (locating || activeJourney) {
      return;
    }
    const allowed = await requestLocationPermission();
    if (!allowed) {
      setPermissionModalVisible(true);
      return;
    }
    setVehicleModalVisible(true);
  };

  const handleStartJourney = async () => {
    if (locating || activeJourney) {
      return;
    }
    setLocating(true);
    try {
      const { point, errorCode, errorMessage } = await getLiveJourneyLocation();
      if (errorCode === 'UNAUTHORIZED') {
        setVehicleModalVisible(false);
        setPermissionModalVisible(true);
        return;
      }
      if (!point) {
        setVehicleModalVisible(false);
        showGlobalToast(
          'Location Unavailable',
          errorMessage || 'Please turn on GPS / Location and try again.',
          'error'
        );
        return;
      }
      startJourney(grNo, point, journeyTitle, vehicleMode);
      setJourneyTitle('');
      setVehicleModalVisible(false);
      showGlobalToast('Journey Started', 'Live location recorded.', 'success');
    } finally {
      setLocating(false);
    }
  };

  const handleStopJourney = async () => {
    if (locating || !activeJourney) {
      return;
    }
    setLocating(true);
    try {
      const { point, errorCode, errorMessage } = await getLiveJourneyLocation();
      if (errorCode === 'UNAUTHORIZED') {
        setPermissionModalVisible(true);
        return;
      }
      if (!point) {
        showGlobalToast(
          'Location Unavailable',
          errorMessage || 'Please turn on GPS / Location to stop the journey.',
          'error'
        );
        return;
      }
      const { distanceKm, isRoadDistance, routeSummary } = await getPathDistanceKm(
        activeJourney.startLocation,
        point,
        activeJourney.vehicleMode
      );
      stopJourney(grNo, activeJourney.id, point, distanceKm, routeSummary);
      const formattedDist = formatDistance(distanceKm);
      showGlobalToast(
        'Journey Stopped',
        `Shortest ${getVehicleModeLabel(activeJourney.vehicleMode).toLowerCase()} ${isRoadDistance ? 'road ' : ''}distance: ${formattedDist}.`,
        'success'
      );
    } finally {
      setLocating(false);
    }
  };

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

      {/* Active / Start Journey Card */}
      <JourneyActionCard
        locating={locating}
        journeyTitle={journeyTitle}
        activeJourney={activeJourney}
        onChangeTitle={setJourneyTitle}
        onStopPress={handleStopJourney}
        onStartPress={handleOpenVehicleModal}
        vehicleLabel={activeJourney ? getVehicleModeLabel(activeJourney.vehicleMode) : ''}
        formattedDuration={activeJourney ? formatDuration(activeJourney.startTime) : '00:00:00'}
      />

      {/* Journey History List */}
      <AppText style={styles.sectionTitle}>
        Recorded Journeys ({journeys.length})
      </AppText>

      <MdFlatList
        data={journeys}
        scrollEnabled={false}
        keyExtractor={(item) => item.id}
        nodatatext="No journeys recorded yet"
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <JourneyCard
            journey={item}
            onDelete={(id) => deleteJourney(grNo, id)}
            vehicleLabel={getVehicleModeLabel(item.vehicleMode)}
            formattedDuration={formatDuration(item.startTime, item.endTime)}
          />
        )}
      />

      {/* Vehicle Selection Popup */}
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
        visible={permissionModalVisible}
        title="Location Permission Required"
        description="Please allow location access in Settings so we can record your journey start and stop points and calculate the shortest route."
        icon={<MapPin size={26} color={Colors.primary} strokeWidth={2.2} />}
        onClose={() => setPermissionModalVisible(false)}
        onPrimaryPress={() => {
          setPermissionModalVisible(false);
          void openLocationSettings();
        }}
      />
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
    flex: 1,
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 2,
  },
  summaryValue: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: Colors.text,
  },
  summaryLabel: {
    fontSize: FontSizes.s9,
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
});

export default JourneySection;
