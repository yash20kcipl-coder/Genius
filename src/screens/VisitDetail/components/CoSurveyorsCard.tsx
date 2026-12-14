import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { Users, Phone } from 'lucide-react-native';
import { VisitItem } from '../../../types/schedule';
import { Colors } from '../../../theme';
import { styles } from '../styles';
import { AppText, SectionCard } from '../../../components/common';

interface Props {
  coSurveyors?: VisitItem['coSurveyors'];
  onCall: (phone?: string) => void;
}

export const CoSurveyorsCard: React.FC<Props> = ({ coSurveyors, onCall }) => {
  if (!coSurveyors || coSurveyors.length === 0) {
    return null;
  }

  return (
    <SectionCard>
      <View style={styles.sectionTitleRow}>
        <View style={styles.sectionTitleIconBox}>
          <Users size={15} color={Colors.primary} strokeWidth={2.3} />
        </View>
        <AppText style={styles.sectionTitle}>Assigned Co-Surveyors</AppText>
        <View style={styles.counterChip}>
          <AppText style={styles.counterChipText}>{coSurveyors.length}</AppText>
        </View>
      </View>

      <View style={styles.coSurveyorsList}>
        {coSurveyors.map((surveyor, idx) => {
          const initials = surveyor.name
            .split(' ')
            .map((n) => n[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();

          return (
            <View key={surveyor.id || idx} style={styles.coSurveyorCard}>
              <View style={styles.coSurveyorAvatar}>
                <AppText style={styles.coSurveyorAvatarText}>{initials}</AppText>
              </View>

              <View style={styles.coSurveyorInfo}>
                <AppText style={styles.coSurveyorName}>{surveyor.name}</AppText>
                <AppText style={styles.coSurveyorRole}>{surveyor.role}</AppText>
              </View>

              {surveyor.phone && (
                <TouchableOpacity
                  style={styles.coSurveyorCallBtn}
                  onPress={() => onCall(surveyor.phone)}
                  activeOpacity={0.7}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <Phone size={14} color="#0284C7" strokeWidth={2.2} />
                </TouchableOpacity>
              )}
            </View>
          );
        })}
      </View>
    </SectionCard>
  );
};
