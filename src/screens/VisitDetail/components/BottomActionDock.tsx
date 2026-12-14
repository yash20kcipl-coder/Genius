import React from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  PlayCircle,
  RotateCcw,
  StopCircle,
  Upload,
} from 'lucide-react-native';
import { styles } from '../styles';
import { Colors } from '../../../theme';
import { formatTimer } from '../../../utils';
import { AssignmentStatus } from '../../../types';
import { AppText, BottomDock, Button } from '../../../components/common';
import { View, TouchableOpacity } from 'react-native';

interface Props {
  surveyStatus: AssignmentStatus;
  elapsedSeconds: number;
  onProposeDate: () => void;
  onStartSurvey: () => void;
  onComplete: () => void;
  onUploadReport: () => void;
  onReopen: () => void;
  isJourneyTab?: boolean;
  hasActiveJourney?: boolean;
  journeyLoading?: boolean;
  onStartJourney?: () => void;
  onStopJourney?: () => void;
}

export const BottomActionDock: React.FC<Props> = ({
  surveyStatus,
  elapsedSeconds,
  onProposeDate,
  onStartSurvey,
  onComplete,
  onUploadReport,
  onReopen,
  isJourneyTab = false,
  hasActiveJourney = false,
  journeyLoading = false,
  onStartJourney,
  onStopJourney,
}) => {
  if (isJourneyTab) {
    return (
      <BottomDock>
        {hasActiveJourney ? (
          <Button
            size="md"
            loading={journeyLoading}
            title="Stop Journey"
            onPress={onStopJourney ?? (() => { })}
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
            loading={journeyLoading}
            title="Start Journey"
            onPress={onStartJourney ?? (() => { })}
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
    );
  }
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
    return (
      <BottomDock>
        <View style={styles.completedDockBar}>
          <View style={styles.completedDockLeft}>
            <CheckCircle2 size={18} color="#059669" strokeWidth={2.4} />
            <AppText style={styles.completedDockTitle}>Survey Finalized</AppText>
          </View>
          <TouchableOpacity
            style={styles.reopenBtn}
            onPress={onReopen}
            activeOpacity={0.75}
          >
            <RotateCcw size={14} color="#334155" strokeWidth={2.2} />
            <AppText style={styles.reopenBtnText}>Reopen</AppText>
          </TouchableOpacity>
        </View>
      </BottomDock>
    );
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
