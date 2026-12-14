import React from 'react';
import { styles } from '../styles';
import Animated from 'react-native-reanimated';
import { NativeScrollEvent, NativeSyntheticEvent, View } from 'react-native';
import { JourneySection as SurveyorJourneySection } from '../../Surveyor/components/JourneySection';

interface Props {
  grNo: string;
  topInsetOffset?: number;
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
}

export const JourneySection: React.FC<Props> = ({
  grNo,
  topInsetOffset = 0,
  onScroll,
}) => {
  return (
    <Animated.ScrollView
      scrollEventThrottle={16}
      onScroll={onScroll as any}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.scrollContent, { paddingTop: topInsetOffset },]}
    >
      <SurveyorJourneySection grNo={grNo} showActionButton={false} />
      <View style={{ height: 84 }} />
    </Animated.ScrollView>
  );
};

export default JourneySection;
