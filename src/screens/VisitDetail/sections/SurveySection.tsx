import React from 'react';
import { styles } from '../styles';
import { VisitSurveyTab } from '../components';
import Animated from 'react-native-reanimated';
import { AssignmentStatus } from '../../../types';
import { NativeScrollEvent, NativeSyntheticEvent, View } from 'react-native';
import type { MockDocumentItem, MockMeetingItem, MockSurveyItem, } from '../../Surveyor/components/SurveyorDetailsMockSection';

interface Props {
  surveyStatus: AssignmentStatus;
  elapsedSeconds: number;
  surveys: MockSurveyItem[];
  meetings: MockMeetingItem[];
  documents: MockDocumentItem[];
  selectedSurveyId: number;
  meetingLoading: boolean;
  topInsetOffset?: number;
  onSelectSurvey: (surveyId: number) => void;
  onJoinMeeting: (meeting: MockMeetingItem) => void;
  onPreviewFile: (doc: MockDocumentItem) => void;
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
}

export const SurveySection: React.FC<Props> = ({
  surveyStatus,
  elapsedSeconds,
  surveys,
  meetings,
  documents,
  selectedSurveyId,
  meetingLoading,
  topInsetOffset = 0,
  onSelectSurvey,
  onJoinMeeting,
  onPreviewFile,
  onScroll,
}) => {
  return (
    <Animated.ScrollView
      scrollEventThrottle={16}
      onScroll={onScroll as any}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.scrollContent, { paddingTop: topInsetOffset }]}
    >
      <VisitSurveyTab
        surveys={surveys}
        meetings={meetings}
        documents={documents}
        surveyStatus={surveyStatus}
        onJoinMeeting={onJoinMeeting}
        onPreviewFile={onPreviewFile}
        elapsedSeconds={elapsedSeconds}
        meetingLoading={meetingLoading}
        onSelectSurvey={onSelectSurvey}
        selectedSurveyId={selectedSurveyId}
      />
      <View style={{ height: 84 }} />
    </Animated.ScrollView>
  );
};

export default SurveySection;
