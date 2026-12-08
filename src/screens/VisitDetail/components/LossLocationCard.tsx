import React from 'react';
import { styles } from '../styles';
import { Colors } from '../../../theme';
import { VisitItem } from '../../../types/schedule';
import { MapPin, Navigation } from 'lucide-react-native';
import { View, TouchableOpacity } from 'react-native';
import { AppText } from '../../../components/common';

interface Props {
  visit: VisitItem;
  onOpenMap: () => void;
  onStartNavigation: () => void;
}

export const LossLocationCard: React.FC<Props> = ({ visit, onOpenMap, onStartNavigation }) => {
  const fullAddress =
    typeof visit.lossLocation === 'string'
      ? visit.lossLocation
      : `${visit.lossLocation.address}, ${visit.lossLocation.city}, ${visit.lossLocation.state}${visit.lossLocation.pincode ? ' - ' + visit.lossLocation.pincode : ''
      }`;

  return (
    <View style={styles.sectionCard}>
      <View style={styles.sectionTitleRow}>
        <View style={styles.sectionTitleIconBox}>
          <MapPin size={15} color={Colors.primary} strokeWidth={2.3} />
        </View>
        <AppText style={styles.sectionTitle}>Loss Location & Map</AppText>
        <View style={styles.distanceBadge}>
          <AppText style={styles.distanceBadgeText}>{visit.distance}</AppText>
        </View>
      </View>

      <AppText style={styles.addressText}>{fullAddress}</AppText>

      {/* Interactive Map Visual Mockup */}
      <TouchableOpacity
        style={styles.mapGraphicContainer}
        activeOpacity={0.9}
        onPress={onOpenMap}
      >
        <View style={styles.mapWaterBody} />
        <View style={styles.mapGridPattern} />
        <View style={styles.mapRoadHorizontal} />
        <View style={styles.mapRoadVertical} />
        <View style={styles.mapSecondaryRoad} />

        {/* Pulse Map Pin Marker */}
        <View style={styles.mapPinContainer}>
          <View style={styles.mapPinPulseRing} />
          <View style={styles.mapPinIconBox}>
            <MapPin size={24} color="#DC2626" fill="#EF4444" strokeWidth={2} />
          </View>
          <View style={styles.mapPinShadow} />
        </View>

        {/* Coordinates Tag */}
        <View style={styles.coordinatesPill}>
          <AppText style={styles.coordinatesText}>Tap to open Map View</AppText>
        </View>
      </TouchableOpacity>

      {/* Map Action Buttons */}
      <View style={styles.mapActionsBar}>
        <TouchableOpacity
          style={styles.openMapSecondaryBtn}
          onPress={onOpenMap}
          activeOpacity={0.7}
        >
          <MapPin size={15} color="#334155" strokeWidth={2.2} />
          <AppText style={styles.openMapSecondaryBtnText}>Open Maps</AppText>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navigatePrimaryBtn}
          onPress={onStartNavigation}
          activeOpacity={0.8}
        >
          <Navigation size={15} color="#FFFFFF" strokeWidth={2.4} />
          <AppText style={styles.navigatePrimaryBtnText}>Start Navigation</AppText>
        </TouchableOpacity>
      </View>
    </View>
  );
};
