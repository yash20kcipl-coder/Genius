import React from 'react';
import { styles } from '../styles';
import { Colors } from '../../../theme';
import { makePhoneCall } from '../../../utils';
import { Users, Phone } from 'lucide-react-native';
import { VisitItem } from '../../../types/schedule';
import { View, TouchableOpacity } from 'react-native';
import { AppText, SectionCard } from '../../../components/common';

interface Props {
  coSurveyors?: VisitItem['coSurveyors'];
}

export const CoSurveyorsCard: React.FC<Props> = ({ coSurveyors }) => {
  if (!coSurveyors || coSurveyors.length === 0) {
    return null;
  }

  const handleCall = (phoneNumber?: string) => { makePhoneCall(phoneNumber) };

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
                  activeOpacity={0.7}
                  style={styles.coSurveyorCallBtn}
                  onPress={() => handleCall(surveyor.phone)}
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
