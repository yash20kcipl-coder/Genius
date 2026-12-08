import { styles } from './styles';
import React, { useState } from 'react';
import { TodaySurveyCard } from './components';
import { RootStackParamList } from '../../types';
import { View, TouchableOpacity } from 'react-native';
import { Calendar as CalendarIcon } from 'lucide-react-native';
import { Header, SafeView, MdFlatList } from '../../components/common';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { TODAY_SURVEY_MOCK_DATA, TodaySurveyScheduleData, TodaySurveyItem } from './mockData';

type Props = NativeStackScreenProps<RootStackParamList, 'TodaySurvey'>;

export const TodaySurveyScreen: React.FC<Props> = ({ navigation }) => {
  const [data, setData] = useState<TodaySurveyScheduleData>(TODAY_SURVEY_MOCK_DATA);

  const onRefresh = async () => {
    // When connecting with API, refresh data here
    setTimeout(() => {
      setData(TODAY_SURVEY_MOCK_DATA);
    }, 500);
  };

  const renderSurveyItem = ({ item }: { item: TodaySurveyItem }) => (
    <TodaySurveyCard
      item={item}
      onPress={() => {
        navigation.navigate('ScheduleVisitDetail', {
          visitId: item.claimId,
        });
      }}
    />
  );

  return (
    <SafeView hideTop style={styles.safeArea}>
      {/* 1. Header Navigation Bar */}
      <Header
        subtitle={data.date}
        statusBarHidden={true}
        title="Today's Survey Schedule"
        onBack={() => navigation.goBack()}
        style={styles.header}
        rightComponent={
          <TouchableOpacity
            onPress={() => navigation.navigate('MainTabs', { screen: 'Schedule' })}
            activeOpacity={0.7}
            style={styles.calendarButton}
          >
            <CalendarIcon size={20} color="#FFFFFF" strokeWidth={2.2} />
          </TouchableOpacity>
        }
      />

      {/* 2. Survey Cards List */}
      <MdFlatList
        data={data.surveys}
        refresh={onRefresh}
        renderItem={renderSurveyItem}
        contentContainerStyle={styles.scrollContent}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
        empty={{
          title: 'No Surveys Scheduled',
          message: 'There are no survey visits scheduled for today.',
        }}
      />
    </SafeView>
  );
};

export default TodaySurveyScreen;
