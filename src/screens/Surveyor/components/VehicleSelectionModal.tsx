import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import {
  Bike,
  Bus,
  Car,
  Check,
  Footprints,
  PlayCircle,
  TrainFront,
} from 'lucide-react-native';
import { AppModal, AppText, Button } from '../../../components/common';
import { Colors, Fonts, Radius, Spacing, FontSizes } from '../../../theme';
import { TravelVehicleMode } from '../../../utils/locationHelper';

const VEHICLE_OPTIONS: Array<{
  mode: TravelVehicleMode;
  label: string;
  subtitle: string;
  Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
}> = [
  { mode: 'driving', label: 'Four-Wheeler', subtitle: 'Shortest driving route', Icon: Car },
  { mode: 'two_wheeler', label: 'Two-Wheeler', subtitle: 'Shortest two-wheeler route', Icon: Bike },
  { mode: 'bus', label: 'Bus', subtitle: 'Bus transit route (road fallback)', Icon: Bus },
  { mode: 'train', label: 'Train', subtitle: 'Rail transit route (road fallback)', Icon: TrainFront },
  { mode: 'walking', label: 'Walk', subtitle: 'Shortest pedestrian path', Icon: Footprints },
];

export interface VehicleSelectionModalProps {
  visible: boolean;
  vehicleMode: TravelVehicleMode;
  locating: boolean;
  onSelectMode: (mode: TravelVehicleMode) => void;
  onClose: () => void;
  onConfirm: () => void;
}

/**
 * Bottom-sheet modal allowing the surveyor to select a vehicle type before starting a journey.
 */
export const VehicleSelectionModal: React.FC<VehicleSelectionModalProps> = ({
  visible,
  vehicleMode,
  locating,
  onSelectMode,
  onClose,
  onConfirm,
}) => {
  return (
    <AppModal
      visible={visible}
      onClose={onClose}
      type="bottom"
      dismissible={!locating}
      title="Select Vehicle Type"
      subtitle="Used to calculate the smallest route for this journey"
    >
      <ScrollView
        style={styles.scrollList}
        contentContainerStyle={styles.vehicleOptionList}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {VEHICLE_OPTIONS.map(({ mode, label, subtitle, Icon }) => {
          const selected = vehicleMode === mode;
          return (
            <TouchableOpacity
              key={mode}
              style={[
                styles.vehicleOptionCard,
                selected && styles.vehicleOptionCardActive,
              ]}
              onPress={() => onSelectMode(mode)}
              activeOpacity={0.8}
            >
              <View
                style={[
                  styles.vehicleIconBadge,
                  selected && styles.vehicleIconBadgeActive,
                ]}
              >
                <Icon
                  size={20}
                  color={selected ? Colors.white : Colors.primary}
                  strokeWidth={2.2}
                />
              </View>
              <View style={styles.vehicleOptionInfo}>
                <AppText style={styles.vehicleOptionTitle}>{label}</AppText>
                <AppText style={styles.vehicleOptionSubtitle}>{subtitle}</AppText>
              </View>
              <View
                style={[
                  styles.radioCircle,
                  selected && styles.radioCircleActive,
                ]}
              >
                {selected && <Check size={13} color={Colors.white} strokeWidth={3} />}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <Button
        title="Confirm & Start Journey"
        onPress={onConfirm}
        loading={locating}
        icon={<PlayCircle size={18} color={Colors.white} strokeWidth={2.2} />}
        style={[styles.ctaButton, styles.startButton, { marginTop: Spacing.md }]}
        textStyle={styles.ctaButtonText}
      />
    </AppModal>
  );
};

const styles = StyleSheet.create({
  scrollList: {
    maxHeight: 360,
  },
  vehicleOptionList: {
    gap: Spacing.sm,
  },
  vehicleOptionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: Spacing.md,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.white,
    gap: Spacing.md,
  },
  vehicleOptionCardActive: {
    borderColor: Colors.primary,
    backgroundColor: '#F5F8FF',
  },
  vehicleIconBadge: {
    width: 40,
    height: 40,
    borderRadius: Radius.md,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  vehicleIconBadgeActive: {
    backgroundColor: Colors.primary,
  },
  vehicleOptionInfo: {
    flex: 1,
  },
  vehicleOptionTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: Colors.text,
  },
  vehicleOptionSubtitle: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.regular,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: Radius.full,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioCircleActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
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
  ctaButtonText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: Colors.white,
  },
});

export default VehicleSelectionModal;
