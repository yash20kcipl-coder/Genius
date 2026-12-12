import dayjs from 'dayjs';
import {
  fetchMonthScheduleAction,
  setScheduleViewAction,
  setSelectedDateAction,
} from '../../store/actions/schedule';
import { scheduleStyles } from './styles';
import { CalendarCheck2 } from 'lucide-react-native';
import { useDispatch, useSelector } from 'react-redux';
import { Header } from '../../components/common/Header';
import { View, useWindowDimensions } from 'react-native';
import { AppDispatch, RootState } from '../../store/store';
import { SafeView } from '../../components/common/SafeView';
import { CalendarHeader } from './components/CalendarHeader';
import { CompositeScreenProps } from '@react-navigation/native';
import { RootStackParamList, MainTabParamList } from '../../types';
import { DaySection, WeekSection, MonthSection } from './sections';
import { CalendarViewMode, VisitItem } from '../../types/schedule';
import { TabView, Route, TabBarProps } from 'react-native-tab-view';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState, useCallback, useEffect, useMemo } from 'react';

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
  const dispatch = useDispatch<AppDispatch>();
  const [routes] = useState<Route[]>(TAB_ROUTES);
  const { currentView, selectedDate, visits } = useSelector((state: RootState) => state.schedule);
  const tabIndex = Math.max(0, VIEW_MODES.indexOf(currentView));
  const [activeDate, setActiveDate] = useState<string>(
    route.params?.selectedDate || selectedDate || dayjs().format('YYYY-MM-DD')
  );
  const isToday = dayjs(activeDate).isSame(dayjs(), 'day');
  const activeMonthStr = dayjs(activeDate).format('YYYY-MM');

  const setCurrentView = useCallback((view: CalendarViewMode) => {
    dispatch(setScheduleViewAction(view));
  }, [dispatch]);

  const setSelectedDate = useCallback((date: string) => {
    dispatch(setSelectedDateAction(date));
  }, [dispatch]);

  // Fetch month schedule via demo API call when active month changes
  useEffect(() => {
    dispatch(fetchMonthScheduleAction((globalThis as any).userId, activeMonthStr));
  }, [dispatch, activeMonthStr]);

  const handleRefresh = useCallback(() => {
    dispatch(fetchMonthScheduleAction((globalThis as any).userId, activeMonthStr, true));
  }, [dispatch, activeMonthStr]);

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

  const handleIndexChange = useCallback(
    (newIndex: number) => {
      const nextMode = VIEW_MODES[newIndex];
      if (nextMode && nextMode !== currentView) {
        setCurrentView(nextMode);
      }
    },
    [currentView, setCurrentView]
  );

  const handleToday = useCallback(() => {
    const todayStr = dayjs().format('YYYY-MM-DD');
    setActiveDate(todayStr);
    setSelectedDate(todayStr);
  }, [setSelectedDate]);

  // Dynamic header title matching wireframes: "Calendar - Week View" or "Day View"
  const getScreenTitle = () => {
    if (currentView === 'day') return 'Day View';
    if (currentView === 'week') return 'Calendar - Week View';
    return 'Calendar - Month View';
  };

  // Date range title for < Date > subheader
  const subheaderDateTitle = useMemo(() => {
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
  }, [activeDate, currentView]);

  const dayDateTitle = useMemo(
    () => dayjs(activeDate).format('ddd, D MMM YYYY'),
    [activeDate]
  );

  const handlePrev = useCallback(() => {
    const current = dayjs(activeDate);
    if (currentView === 'day') {
      setActiveDate(current.subtract(1, 'day').format('YYYY-MM-DD'));
    } else if (currentView === 'week') {
      setActiveDate(current.subtract(7, 'day').format('YYYY-MM-DD'));
    } else {
      setActiveDate(current.subtract(1, 'month').format('YYYY-MM-DD'));
    }
  }, [activeDate, currentView]);

  const handleNext = useCallback(() => {
    const current = dayjs(activeDate);
    if (currentView === 'day') {
      setActiveDate(current.add(1, 'day').format('YYYY-MM-DD'));
    } else if (currentView === 'week') {
      setActiveDate(current.add(7, 'day').format('YYYY-MM-DD'));
    } else {
      setActiveDate(current.add(1, 'month').format('YYYY-MM-DD'));
    }
  }, [activeDate, currentView]);

  const handleSelectVisit = useCallback(
    (visit: VisitItem) => {
      navigation.navigate('ScheduleVisitDetail', { visitId: visit.id });
    },
    [navigation]
  );

  const handleDaySelectFromWeek = useCallback(
    (dateStr: string) => {
      setActiveDate(dateStr);
      setSelectedDate(dateStr);
      setCurrentView('day');
    },
    [setSelectedDate, setCurrentView]
  );

  const handleOpenDayView = useCallback(
    (d: string) => {
      setActiveDate(d);
      setSelectedDate(d);
      setCurrentView('day');
    },
    [setSelectedDate, setCurrentView]
  );

  const dayVisits = useMemo(() => {
    return visits.filter((v) => v.date === activeDate);
  }, [activeDate, visits]);

  const weekStartStr = dayjs(activeDate).startOf('week').add(1, 'day').format('YYYY-MM-DD');

  const weekVisits = useMemo(() => {
    const start = dayjs(weekStartStr);
    const end = start.add(6, 'day');
    return visits.filter((v) => {
      const vDate = dayjs(v.date);
      return (
        (vDate.isSame(start, 'day') || vDate.isAfter(start, 'day')) &&
        (vDate.isSame(end, 'day') || vDate.isBefore(end, 'day'))
      );
    });
  }, [weekStartStr, visits]);

  const renderScene = useCallback(
    ({ route: sceneRoute }: { route: Route }) => {
      switch (sceneRoute.key) {
        case 'day':
          return (
            <DaySection
              visits={dayVisits}
              dateTitle={dayDateTitle}
              onRefresh={handleRefresh}
              onSelectVisit={handleSelectVisit}
            />
          );
        case 'week':
          return (
            <WeekSection
              visits={weekVisits}
              startDate={weekStartStr}
              onRefresh={handleRefresh}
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
              onRefresh={handleRefresh}
              onSelectDate={setActiveDate}
              onSelectVisit={handleSelectVisit}
              onOpenDayView={handleOpenDayView}
            />
          );
        default:
          return null;
      }
    },
    [
      activeDate,
      dayDateTitle,
      dayVisits,
      weekVisits,
      weekStartStr,
      visits,
      handleRefresh,
      handleSelectVisit,
      handleDaySelectFromWeek,
      handleOpenDayView,
    ]
  );

  const renderTabBar = useCallback(
    (tabBarProps: TabBarProps<Route>) => (
      <CalendarHeader
        isToday={isToday}
        onPrev={handlePrev}
        onNext={handleNext}
        onToday={handleToday}
        currentView={currentView}
        position={tabBarProps.position}
        onViewChange={(view) => tabBarProps.jumpTo(view)}
        title={subheaderDateTitle}
      />
    ),
    [currentView, isToday, handlePrev, handleNext, handleToday, subheaderDateTitle]
  );

  return (
    <SafeView hideTop style={scheduleStyles.container}>
      <Header
        showBack={false}
        title={'Schedule'}
        statusBarHidden={true}
        subtitle={getScreenTitle()}
        LeftComponent={
          <View style={scheduleStyles.iconButton}>
            <CalendarCheck2 size={18} color="#FFFFFF" strokeWidth={2.2} />
          </View>
        }
      // rightComponent={
      //   <View style={scheduleStyles.headerRightActions}>
      //     <TouchableOpacity
      //       style={scheduleStyles.syncPillSmall}
      //       onPress={() => navigation.navigate('ScheduleSync')}
      //       activeOpacity={0.7}
      //     >
      //       <View style={scheduleStyles.syncDot} />
      //       <AppText style={scheduleStyles.syncText}>Connected</AppText>
      //     </TouchableOpacity>

      //     <TouchableOpacity
      //       style={scheduleStyles.iconButton}
      //       onPress={() => navigation.navigate('Availability')}
      //       activeOpacity={0.7}
      //       hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      //     >
      //       <CalendarCheck2 size={18} color="#FFFFFF" strokeWidth={2.2} />
      //     </TouchableOpacity>
      //   </View>
      // }
      />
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
