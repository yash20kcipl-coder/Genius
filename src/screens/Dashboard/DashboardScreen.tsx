import {
  DashboardHeader,
  DashboardActionDuo,
  WeeklyCalendar,
  PerformanceSnapshot,
  QuickActions,
  DashboardSkeleton,
} from './components';
import moment from 'moment';
import { styles } from './styles';
import { CalendarDayItem, } from './types';
import { startNavigation } from '../../utils';
import React, { useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import { SafeView } from '../../components/common/SafeView';
import { ScrollView } from '../../components/common/ScrollView';
import { RootStackParamList, MainTabParamList } from '../../types';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { fetchDashboardDataAction } from '../../store/actions/dashboard';
import { fetchProjectSettingsAction } from '../../store/actions/assignment';
import { CompositeScreenProps, useFocusEffect } from '@react-navigation/native';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

export const DashboardScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    loading,
    isSyncing,
    lastSync,
    unreadNotifications,
    todaySchedule,
    taskAlerts,
    pendingAssignments,
    weeklyCalendar: apiWeeklyCalendar,
    performance,
  } = useSelector((state: RootState) => state.dashboard);
  const user = useSelector((state: RootState) => state.auth);

  const weeklyCalendar = useMemo((): CalendarDayItem[] => {
    if (Array.isArray(apiWeeklyCalendar) && apiWeeklyCalendar.length > 0) {
      return apiWeeklyCalendar;
    }
    const monday = moment().startOf('isoWeek');

    return [0, 1, 2, 3, 4, 5, 6].map((idx) => {
      const d = moment(monday).add(idx, 'days');
      const isToday = d.isSame(moment(), 'day');

      return {
        day: d.format('ddd'),
        date: d.date(),
        fullDate: d.format('YYYY-MM-DD'),
        count: 0,
        isToday,
        isSelected: isToday,
      };
    });
  }, [apiWeeklyCalendar]);

  const onRefresh = useCallback((isRefresh = false) => {
    dispatch(fetchDashboardDataAction((globalThis as any).userId, isRefresh))
  }, [dispatch]);

  useFocusEffect(
    useCallback(() => {
      const userId = (globalThis as any).userId;
      if (userId) { void dispatch(fetchProjectSettingsAction(userId)); }
      onRefresh(false);
    }, [dispatch, onRefresh]));

  return (
    <SafeView hideTop style={styles.safeArea}>
      {/* 1. Header with Executive Brand Navy, Greeting, and Next Stop Hero */}
      <DashboardHeader
        isRefreshing={isSyncing}
        todaySchedule={todaySchedule}
        onRefreshPress={() => onRefresh(true)}
        onPrimaryActionPress={(variant) => {
          const visitId = (todaySchedule as any).visitId;
          if (variant === 'today_visits' || variant === 'next_visit') {
            if (visitId) {
              navigation.navigate('ScheduleVisitDetail', { visitId });
            } else {
              navigation.navigate('Schedule', {
                selectedDate: moment().format('YYYY-MM-DD'),
                initialView: 'day',
              });
            }
          } else {
            navigation.navigate('Schedule', {
              selectedDate: moment().format('YYYY-MM-DD'),
              initialView: 'week',
            });
          }
        }}
        onSecondaryActionPress={(variant) => {
          if (variant === 'today_visits') {
            startNavigation(
              {
                latitude: todaySchedule.nextVisitLatitude,
                longitude: todaySchedule.nextVisitLongitude,
                address:
                  todaySchedule.nextVisitAddress ||
                  todaySchedule.nextVisitLocation,
              },
              todaySchedule.nextVisitLocation || 'Next Stop'
            );
          } else if (variant === 'next_visit') {
            navigation.navigate('Schedule', {
              selectedDate:
                todaySchedule.nextVisitDate ||
                moment().add(1, 'day').format('YYYY-MM-DD'),
              initialView: 'day',
            });
          } else {
            navigation.navigate('MyAssignment');
          }
        }}
        user={{
          lastSync,
          unreadNotifications,
          userAvatar: user.userDetail?.avatarUrl || undefined,
          userName: `${user.userDetail?.firstName || ''} ${user.userDetail?.lastName || ''}`.trim(),
        }}
      />

      <ScrollView
        style={styles.container}
        refreshApi={() => onRefresh(true)}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {loading ? (
          <DashboardSkeleton />
        ) : (
          <>
            {/* 2. Actionable Duo: Overdue & At-Risk + Pending Assignments */}
            <DashboardActionDuo
              taskAlerts={taskAlerts}
              pendingAssignments={pendingAssignments}
              onAlertsPress={() => {
                navigation.navigate('OverdueTasks');
              }}
              onPendingPress={() => {
                navigation.navigate('PendingAssignments');
              }}
            />

            {/* 3. Interactive Weekly Calendar */}
            <WeeklyCalendar
              days={weeklyCalendar}
              onViewAllPress={() =>
                navigation.navigate('Schedule', {
                  selectedDate: moment().format('YYYY-MM-DD'),
                  initialView: 'week',
                })
              }
              onSelectDay={(day) => {
                navigation.navigate('Schedule', {
                  selectedDate: day.fullDate || moment().format('YYYY-MM-DD'),
                  initialView: 'day',
                });
              }}
            />

            {/* 4. Visual Performance Snapshot with Progress Indicators */}
            <PerformanceSnapshot data={performance} />

            {/* 5. Dual-Tone Quick Actions */}
            {/* <QuickActions
              actions={[
                {
                  id: 'start-survey',
                  title: 'Start Survey',
                  subtitle: "Today's visits",
                  type: 'survey',
                  color: '#16A34A',
                  route: 'MyAssignment',
                },
                {
                  id: 'add-expense',
                  title: 'Add Expense',
                  subtitle: 'Log receipts',
                  type: 'expense',
                  color: '#EA580C',
                  route: 'LogExpense',
                }
              ]}
              onActionPress={(action) => {
                if (action.id === 'start-survey') {
                  navigation.navigate('TodaySurvey');
                } else if (action.id === 'add-expense') {
                  navigation.navigate('LogExpense');
                }
              }}
            /> */}
          </>
        )}
      </ScrollView>
    </SafeView>
  );
};

export default DashboardScreen;
