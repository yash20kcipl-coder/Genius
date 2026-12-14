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
} from '../components';
import React from 'react';
import { styles } from '../styles';
import Animated from 'react-native-reanimated';
import { VisitStatus, VisitItem } from '../../../types/schedule';


interface Props {
  visit: VisitItem;
  onOpenMap: () => void;
  topInsetOffset?: number;
  currentStatus: VisitStatus;
  onStartNavigation: () => void;
  onCall: (phone?: string) => void;
  onSendSMS: (phone?: string) => void;
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
}

export const OverviewSection: React.FC<Props> = ({
  visit,
  onCall,
  onScroll,
  onSendSMS,
  onOpenMap,
  currentStatus,
  onStartNavigation,
  topInsetOffset = 0,
}) => {
  return (
    <Animated.ScrollView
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
      <CustomerLocationCard
        visit={visit}
        onCall={onCall}
        onSendSMS={onSendSMS}
        onOpenMap={onOpenMap}
        onStartNavigation={onStartNavigation}
      />

      {/* 4. Journey Summary */}
      <JourneySummaryCard grNo={visit.claimId || visit.id} />

      {/* 5. Collapsible Admin Instructions & Co-Surveyors */}
      <AdminInstructionsCard instructions={visit.adminInstructions} />

      <CoSurveyorsCard coSurveyors={visit.coSurveyors} onCall={onCall} />

      <View style={{ height: 84 }} />
    </Animated.ScrollView>
  );
};

export default OverviewSection;
