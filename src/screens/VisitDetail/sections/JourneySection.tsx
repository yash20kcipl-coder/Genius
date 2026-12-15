import React from 'react';
import { styles } from '../styles';
import { Colors } from '../../../theme';
import Animated from 'react-native-reanimated';
import { PlayCircle, StopCircle } from 'lucide-react-native';
import { openLocationSettings } from '../../../utils/locationHelper';
import { NativeScrollEvent, NativeSyntheticEvent, View } from 'react-native';
import { useJourneyActions } from '../../Surveyor/components/useJourneyActions';
import { BottomDock, Button, PermissionModal } from '../../../components/common';
import { VehicleSelectionModal } from '../../Surveyor/components/VehicleSelectionModal';
import { JourneySection as SurveyorJourneySection } from '../../Surveyor/components/JourneySection';

interface Props {
  visitId: string;
  surveyId?: number;
  isClaimActive?: boolean;
  topInsetOffset?: number;
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
}

export const JourneySection: React.FC<Props> = ({
  visitId,
  surveyId,
  isClaimActive = true,
  topInsetOffset = 0,
  onScroll,
}) => {
  const {
    activeJourney,
    locating: journeyLocating,
    vehicleMode,
    setVehicleMode,
    vehicleModalVisible,
    setVehicleModalVisible,
    permissionModalVisible,
    setPermissionModalVisible,
    handleOpenVehicleModal,
    handleStartJourney,
    handleStopJourney,
  } = useJourneyActions(visitId, surveyId);

  return (
    <View style={{ flex: 1 }}>
      <Animated.ScrollView
        style={{ flex: 1 }}
        scrollEventThrottle={16}
        onScroll={onScroll as any}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingTop: topInsetOffset }]}
      >
        <SurveyorJourneySection grNo={visitId} surveyId={surveyId} showActionButton={false} />
        <View style={{ height: 84 }} />
      </Animated.ScrollView>

      {(activeJourney || isClaimActive) && (
        <BottomDock>
          {activeJourney ? (
            <Button
              size="md"
              title="Stop Journey"
              loading={journeyLocating}
              onPress={handleStopJourney}
              style={{
                flex: 1,
                marginHorizontal: 0,
                marginBottom: 0,
                borderRadius: 12,
                backgroundColor: Colors.danger,
              }}
              icon={<StopCircle size={18} color={Colors.white} strokeWidth={2.2} />}
            />
          ) : (
            <Button
              size="md"
              title="Start Journey"
              loading={journeyLocating}
              onPress={handleOpenVehicleModal}
              style={{
                flex: 1,
                marginHorizontal: 0,
                marginBottom: 0,
                borderRadius: 12,
                backgroundColor: Colors.primary,
              }}
              icon={<PlayCircle size={18} color={Colors.white} strokeWidth={2.2} />}
            />
          )}
        </BottomDock>
      )}

      <VehicleSelectionModal
        vehicleMode={vehicleMode}
        locating={journeyLocating}
        onSelectMode={setVehicleMode}
        visible={vehicleModalVisible}
        onConfirm={handleStartJourney}
        onClose={() => setVehicleModalVisible(false)}
      />

      <PermissionModal
        type="location"
        visible={permissionModalVisible}
        onClose={() => setPermissionModalVisible(false)}
        onPrimaryPress={() => {
          setPermissionModalVisible(false);
          void openLocationSettings();
        }}
      />
    </View>
  );
};

export default JourneySection;
