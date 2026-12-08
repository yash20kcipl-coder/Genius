import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { CalendarClock, ArrowRight } from 'lucide-react-native';
import { styles } from '../styles';
import { AppText } from '../../../components/common';

interface Props {
  onProposeDate: () => void;
  onStartSurvey: () => void;
}

export const BottomActionDock: React.FC<Props> = ({ onProposeDate, onStartSurvey }) => {
  return (
    <View style={styles.bottomDock}>
      <TouchableOpacity
        style={styles.rescheduleSecondaryBtn}
        onPress={onProposeDate}
        activeOpacity={0.7}
      >
        <CalendarClock size={16} color="#334155" strokeWidth={2.2} />
        <AppText style={styles.rescheduleSecondaryBtnText}>Propose Date</AppText>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.startSurveyPrimaryBtn}
        onPress={onStartSurvey}
        activeOpacity={0.8}
      >
        <AppText style={styles.startSurveyPrimaryBtnText}>Start Inspection</AppText>
        <ArrowRight size={16} color="#FFFFFF" strokeWidth={2.5} />
      </TouchableOpacity>
    </View>
  );
};
