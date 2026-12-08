import dayjs from 'dayjs';
import { scheduleStyles } from './styles';
import { CalendarCheck2 } from 'lucide-react-native';
import { TabView, Route } from 'react-native-tab-view';
import { Header } from '../../components/common/Header';
import { SafeView } from '../../components/common/SafeView';
import { useScheduleStore } from '../../store/scheduleStore';
import { CalendarHeader } from './components/CalendarHeader';
import { CompositeScreenProps } from '@react-navigation/native';
import { RootStackParamList, MainTabParamList } from '../../types';
import { DaySection, WeekSection, MonthSection } from './sections';
import { CalendarViewMode, VisitItem } from '../../types/schedule';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { View, TouchableOpacity, useWindowDimensions } from 'react-native';
import { AppText } from '../../components/common';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Schedule'>,
  NativeStackScreenProps<RootStackParamList>
>;

const VIEW_MODES: CalendarViewMode[] = ['day', 'week', 'month'];

const TAB_ROUTES: Route[] = [
  { key: 'day', title: 'Day' },
  { key: 'week', title: 'Week' },
  { key: 'month', title: 'Month' },
];

export const ScheduleScreen: React.FC<Props> = ({ navigation, route }) => {
  const layout = useWindowDimensions();
  const {
    currentView,
    setCurrentView,
    selectedDate,
    setSelectedDate,
    visits,
    getVisitsForDate,
    getVisitsForWeek,
  } = useScheduleStore();

  const [activeDate, setActiveDate] = useState<string>(
    route.params?.selectedDate || selectedDate || dayjs().format('YYYY-MM-DD')
  );

  // Sync route params when navigating into Schedule from Dashboard or other screens
  useEffect(() => {
    if (route.params?.selectedDate) {
      setActiveDate(route.params.selectedDate);
      setSelectedDate(route.params.selectedDate);
    }
    if (route.params?.initialView) {
      setCurrentView(route.params.initialView);
    }
  }, [route.params?.selectedDate, route.params?.initialView, setSelectedDate, setCurrentView]);

  const [routes] = useState<Route[]>(TAB_ROUTES);

  // Tab index synced with currentView
  const tabIndex = Math.max(0, VIEW_MODES.indexOf(currentView));

  const handleIndexChange = (newIndex: number) => {
    const nextMode = VIEW_MODES[newIndex];
    if (nextMode && nextMode !== currentView) {
      setCurrentView(nextMode);
    }
  };

  // Dynamic header title matching wireframes: "Calendar - Week View" or "Day View"
  const getScreenTitle = () => {
    if (currentView === 'day') return 'Day View';
    if (currentView === 'week') return 'Calendar - Week View';
    return 'Calendar - Month View';
  };

  // Date range title for < Date > subheader
  const getSubheaderDateTitle = () => {
    const current = dayjs(activeDate);
    if (currentView === 'day') {
      return current.format('ddd, D MMM YYYY');
    }
    if (currentView === 'week') {
      const weekStart = current.startOf('week').add(1, 'day'); // Monday
      const weekEnd = weekStart.add(6, 'day');
      return `${weekStart.format('MMM D')} – ${weekEnd.format('D, YYYY')}`;
    }
    return current.format('MMMM YYYY');
  };

  const handlePrev = () => {
    const current = dayjs(activeDate);
    if (currentView === 'day') {
      setActiveDate(current.subtract(1, 'day').format('YYYY-MM-DD'));
    } else if (currentView === 'week') {
      setActiveDate(current.subtract(7, 'day').format('YYYY-MM-DD'));
    } else {
      setActiveDate(current.subtract(1, 'month').format('YYYY-MM-DD'));
    }
  };

  const handleNext = () => {
    const current = dayjs(activeDate);
    if (currentView === 'day') {
      setActiveDate(current.add(1, 'day').format('YYYY-MM-DD'));
    } else if (currentView === 'week') {
      setActiveDate(current.add(7, 'day').format('YYYY-MM-DD'));
    } else {
      setActiveDate(current.add(1, 'month').format('YYYY-MM-DD'));
    }
  };

  const handleSelectVisit = (visit: VisitItem) => {
    navigation.navigate('ScheduleVisitDetail', { visitId: visit.id });
  };

  const handleDaySelectFromWeek = (dateStr: string) => {
    setActiveDate(dateStr);
    setSelectedDate(dateStr);
    setCurrentView('day');
  };

  const dayVisits = useMemo(() => {
    return getVisitsForDate(activeDate);
  }, [activeDate, visits, getVisitsForDate]);

  const weekStartStr = dayjs(activeDate).startOf('week').add(1, 'day').format('YYYY-MM-DD');

  const weekVisits = useMemo(() => {
    return getVisitsForWeek(weekStartStr);
  }, [weekStartStr, visits, getVisitsForWeek]);

  const renderScene = useCallback(
    ({ route: sceneRoute }: { route: Route }) => {
      switch (sceneRoute.key) {
        case 'day':
          return (
            <DaySection
              visits={dayVisits}
              onSelectVisit={handleSelectVisit}
              dateTitle={getSubheaderDateTitle()}
            />
          );
        case 'week':
          return (
            <WeekSection
              visits={weekVisits}
              startDate={weekStartStr}
              onSelectVisit={handleSelectVisit}
              onSelectDay={handleDaySelectFromWeek}
            />
          );
        case 'month':
          return (
            <MonthSection
              visits={visits}
              currentMonth={activeDate}
              selectedDate={activeDate}
              onSelectVisit={handleSelectVisit}
              onSelectDate={(d) => setActiveDate(d)}
              onOpenDayView={(d) => {
                setActiveDate(d);
                setSelectedDate(d);
                setCurrentView('day');
              }}
            />
          );
        default:
          return null;
      }
    },
    [activeDate, dayVisits, weekVisits, weekStartStr, visits, currentView]
  );

  const isToday = dayjs(activeDate).isSame(dayjs(), 'day');

  const handleToday = () => {
    const todayStr = dayjs().format('YYYY-MM-DD');
    setActiveDate(todayStr);
    setSelectedDate(todayStr);
  };

  const renderTabBar = useCallback(
    () => (
      <CalendarHeader
        currentView={currentView}
        onViewChange={setCurrentView}
        title={getSubheaderDateTitle()}
        onPrev={handlePrev}
        onNext={handleNext}
        onToday={handleToday}
        isToday={isToday}
      />
    ),
    [currentView, activeDate, isToday]
  );

  return (
    <SafeView hideTop style={scheduleStyles.container}>
      {/* 1. Common Header */}
      <Header
        title={'Schedule'}
        showBack={false}
        statusBarHidden={true}
        subtitle={getScreenTitle()}
        rightComponent={
          <View style={scheduleStyles.headerRightActions}>
            {/* Sync Capsule */}
            <TouchableOpacity
              style={scheduleStyles.syncPillSmall}
              onPress={() => navigation.navigate('ScheduleSync')}
              activeOpacity={0.7}
            >
              <View style={scheduleStyles.syncDot} />
              <AppText style={scheduleStyles.syncText}>Connected</AppText>
            </TouchableOpacity>

            {/* Availability Screen Trigger */}
            <TouchableOpacity
              style={scheduleStyles.iconButton}
              onPress={() => navigation.navigate('Availability')}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <CalendarCheck2 size={18} color="#FFFFFF" strokeWidth={2.2} />
            </TouchableOpacity>
          </View>
        }
      />

      {/* 2. React Native Tab View */}
      <TabView
        swipeEnabled={true}
        renderScene={renderScene}
        renderTabBar={renderTabBar}
        onIndexChange={handleIndexChange}
        initialLayout={{ width: layout.width }}
        navigationState={{ index: tabIndex, routes }}
      />
    </SafeView>
  );
};
