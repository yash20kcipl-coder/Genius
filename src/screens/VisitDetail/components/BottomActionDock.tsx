import React from 'react';
import {
  ArrowRight,
  Check,
  Upload,
} from 'lucide-react-native';
import { styles } from '../styles';
import { formatTimer } from '../../../utils';
import { AssignmentStatus } from '../../../types';
import { AppText, BottomDock } from '../../../components/common';
import { View, TouchableOpacity } from 'react-native';

interface Props {
  surveyStatus: AssignmentStatus;
  elapsedSeconds: number;
  onStartSurvey: () => void;
  onComplete: () => void;
  onUploadReport: () => void;
}

export const BottomActionDock: React.FC<Props> = ({
  surveyStatus,
  elapsedSeconds,
  onStartSurvey,
  onComplete,
  onUploadReport,
}) => {
  if (surveyStatus === 'in_progress') {
    return (
      <BottomDock>
        <TouchableOpacity
          style={styles.completeSurveyBtn}
          onPress={onComplete}
          activeOpacity={0.8}
        >
          <View style={styles.completeBtnLeft}>
            <Check size={15} color="#FFFFFF" strokeWidth={2.6} />
            <AppText style={styles.completeSurveyBtnText}>Complete</AppText>
          </View>
          <AppText style={styles.completeTimerText}>
            {formatTimer(elapsedSeconds)}
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.uploadReportBtn}
          onPress={onUploadReport}
          activeOpacity={0.8}
        >
          <Upload size={16} color="#FFFFFF" strokeWidth={2.3} />
          <AppText style={styles.uploadReportBtnText}>Upload Report</AppText>
        </TouchableOpacity>
      </BottomDock>
    );
  }

  if (surveyStatus === 'completed') {
    return null;
  }

  return (
    <BottomDock>
      {/* <TouchableOpacity
        style={styles.rescheduleSecondaryBtn}
        onPress={onProposeDate}
        activeOpacity={0.7}
      >
        <CalendarClock size={16} color="#334155" strokeWidth={2.2} />
        <AppText style={styles.rescheduleSecondaryBtnText}>Propose Date</AppText>
      </TouchableOpacity> */}

      <TouchableOpacity
        style={styles.startSurveyPrimaryBtn}
        onPress={onStartSurvey}
        activeOpacity={0.8}
      >
        <AppText style={styles.startSurveyPrimaryBtnText}>Start Inspection</AppText>
        <ArrowRight size={16} color="#FFFFFF" strokeWidth={2.5} />
      </TouchableOpacity>
    </BottomDock>
  );
};
