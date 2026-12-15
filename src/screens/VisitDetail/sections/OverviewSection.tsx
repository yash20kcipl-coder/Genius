import {
  NativeScrollEvent,
  NativeSyntheticEvent,
  View,
} from 'react-native';
import {
  InspectionOverviewHeroCard,
  CustomerLocationCard,
  JourneySummaryCard,
  CoSurveyorsCard,
  AdminInstructionsCard,
  BottomActionDock,
} from '../components';
import React from 'react';
import { styles } from '../styles';
import Animated from 'react-native-reanimated';
import { AssignmentStatus } from '../../../types';
import { VisitStatus, VisitItem } from '../../../types/schedule';

interface Props {
  visit: VisitItem;
  topInsetOffset?: number;
  currentStatus: VisitStatus;
  surveyStatus: AssignmentStatus;
  elapsedSeconds: number;
  actionLoading?: boolean;
  onAccept?: () => void;
  onReject?: () => void;
  onStartSurvey: () => void;
  onComplete: () => void;
  onUploadReport: () => void;
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
}

export const OverviewSection: React.FC<Props> = ({
  visit,
  onScroll,
  currentStatus,
  surveyStatus,
  elapsedSeconds,
  actionLoading,
  onAccept,
  onReject,
  onStartSurvey,
  onComplete,
  onUploadReport,
  topInsetOffset = 0,
}) => {
  return (
    <View style={{ flex: 1 }}>
      <Animated.ScrollView
        style={{ flex: 1 }}
        scrollEventThrottle={16}
        onScroll={onScroll as any}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingTop: topInsetOffset }]}
      >
        {/* 1. Visit Time & Loss Summary */}
        <InspectionOverviewHeroCard
          visit={visit}
          currentStatus={currentStatus}
          slaUrgencyHours={(visit as any).slaUrgencyHours}
        />

        {/* 2. Insured Customer + 3. Site Location */}
        <CustomerLocationCard visit={visit} />

        {/* 4. Journey Summary */}
        <JourneySummaryCard visit={visit} />

        {/* 5. Collapsible Admin Instructions & Co-Surveyors */}
        <AdminInstructionsCard instructions={visit.adminInstructions} />

        <CoSurveyorsCard coSurveyors={visit.coSurveyors} />

        <View style={{ height: 84 }} />
      </Animated.ScrollView>

      <BottomActionDock
        surveyStatus={surveyStatus}
        elapsedSeconds={elapsedSeconds}
        actionLoading={actionLoading}
        onAccept={onAccept}
        onReject={onReject}
        onStartSurvey={onStartSurvey}
        onComplete={onComplete}
        onUploadReport={onUploadReport}
      />
    </View>
  );
};

export default OverviewSection;
