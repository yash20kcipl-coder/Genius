import {
  DashboardHeader,
  TodayScheduleHeroCard,
  DashboardActionDuo,
  WeeklyCalendar,
  PerformanceSnapshot,
  QuickActions,
  DashboardSkeleton,
} from './components';
import dayjs from 'dayjs';
import { styles } from './styles';
import { SafeView } from '../../components/common/SafeView';
import React, { useState, useCallback } from 'react';
import { useAuthStore, useAssignmentStore } from '../../store';
import { useScheduleStore } from '../../store/scheduleStore';
import { ScrollView } from '../../components/common/ScrollView';
import { RootStackParamList, MainTabParamList } from '../../types';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { processOfflineQueue } from '../../services/offlineSyncService';
import { CompositeScreenProps, useFocusEffect } from '@react-navigation/native';
import { DASHBOARD_MOCK_DATA, DashboardData, CalendarDayItem } from './mockData';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

export const DashboardScreen: React.FC<Props> = ({ navigation }) => {
  const userId = useAuthStore((s) => s.userId);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const authUserName = useAuthStore((s) => s.userName);
  const {
    fetchSurveyRequests,
    statusEnumMap,
    fetchStatusEnums,
    fetchProjectSettings,
  } = useAssignmentStore();

  // Helper to build dynamic 7-day current week
  const buildCurrentWeek = useCallback((): CalendarDayItem[] => {
    const currentDayOfWeek = dayjs().day();
    const mondayOffset = currentDayOfWeek === 0 ? -6 : 1 - currentDayOfWeek;
    const monday = dayjs().add(mondayOffset, 'day');

    return [0, 1, 2, 3, 4, 5, 6].map((idx) => {
      const d = monday.add(idx, 'day');
      const isToday = d.isSame(dayjs(), 'day');
      const fullDate = d.format('YYYY-MM-DD');
      const visitsForDay = useScheduleStore.getState().getVisitsForDate(fullDate);

      return {
        day: d.format('ddd'),
        date: d.date(),
        fullDate,
        count: visitsForDay.length,
        isToday,
        isSelected: isToday,
      };
    });
  }, []);

  const [data, setData] = useState<DashboardData>(() => ({
    ...DASHBOARD_MOCK_DATA,
    user: {
      ...DASHBOARD_MOCK_DATA.user,
      name: authUserName || DASHBOARD_MOCK_DATA.user.name,
    },
    weeklyCalendar: buildCurrentWeek(),
  }));

  // Simulate loading / fetch data
  const loadData = useCallback(async (isRefresh = false) => {
    if (!isRefresh) {
      setLoading(true);
    } else {
      setIsSyncing(true);
    }

    try {
      // Process offline queue if there are pending items
      try {
        await processOfflineQueue();
      } catch (err) {
        console.warn('Offline sync failed:', err);
      }

      let pendingCount = DASHBOARD_MOCK_DATA.pendingAssignments.count;
      let overdueCount = DASHBOARD_MOCK_DATA.taskAlerts.overdueCount;
      let atRiskCount = DASHBOARD_MOCK_DATA.taskAlerts.atRiskCount;

      // Sync user assignment data if logged in
      if (userId) {
        try {
          await fetchProjectSettings(userId);
          let enumMap = statusEnumMap;
          if (Object.keys(enumMap).length === 0) {
            await fetchStatusEnums();
            enumMap = useAssignmentStore.getState().statusEnumMap;
          }
          const pendingId = enumMap['Appoinment Sent'] || 1;
          const inProgressId = enumMap.InProgress || 3;
          const acceptedId = enumMap.Accepted || 5;
          await fetchSurveyRequests(userId, [acceptedId, inProgressId, pendingId]);

          const currentAssignments = useAssignmentStore.getState().assignments;
          const pendingList = currentAssignments.filter((a) => a.status === 'pending');
          const activeList = currentAssignments.filter(
            (a) => a.status === 'accepted' || a.status === 'in_progress'
          );

          pendingCount = pendingList.length;

          // Compute overdue / at risk based on API dates
          const nowDate = dayjs();
          let ovCount = 0;
          let arCount = 0;
          activeList.forEach((item) => {
            const rawDt = item.rawStartDateTime || item.incidentDate || item.date;
            const diffHours = rawDt ? nowDate.diff(dayjs(rawDt), 'hour') : 0;
            if (diffHours >= 24) {
              ovCount++;
            } else {
              arCount++;
            }
          });
          overdueCount = ovCount;
          atRiskCount = arCount;
        } catch (err) {
          console.warn('Assignment sync error:', err);
        }
      }

      const now = new Date();
      const timeStr = now.toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });

      setData((prev) => ({
        ...prev,
        user: {
          ...prev.user,
          name: authUserName || prev.user.name,
          lastSync: timeStr,
        },
        taskAlerts: {
          totalCount: overdueCount + atRiskCount,
          overdueCount,
          atRiskCount,
        },
        pendingAssignments: {
          count: pendingCount,
          description: 'Awaiting Accept/Decline',
        },
        weeklyCalendar: buildCurrentWeek(),
      }));
    } catch (e) {
      console.warn('Error loading dashboard data:', e);
    } finally {
      setLoading(false);
      setIsSyncing(false);
    }
  }, [authUserName, userId, fetchProjectSettings, statusEnumMap, fetchStatusEnums, fetchSurveyRequests, buildCurrentWeek]);

  useFocusEffect(
    useCallback(() => {
      loadData(false);
    }, [loadData])
  );

  const onRefresh = useCallback(async () => {
    await loadData(true);
  }, [loadData]);

  return (
    <SafeView hideTop style={styles.safeArea}>
      {/* 1. Header with Executive Brand Navy and Dynamic Greeting */}
      <DashboardHeader
        user={data.user}
        isRefreshing={isSyncing}
        onRefreshPress={onRefresh}
        onProfilePress={() => navigation.navigate('Profile')}
        onNotificationPress={() => navigation.navigate('Notifications')}
      />

      <ScrollView
        refreshApi={onRefresh}
        style={styles.container}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <DashboardSkeleton />
        ) : (
          <>
            {/* 2. Hero Today's Survey Schedule */}
            <TodayScheduleHeroCard
              count={data?.todaySchedule?.visitsCount ?? 0}
              onPress={() => {
                navigation.navigate('TodaySurvey');
              }}
            />

            {/* 3. Actionable Duo: Overdue & At-Risk + Pending Assignments */}
            <DashboardActionDuo
              taskAlerts={data?.taskAlerts}
              pendingAssignments={data?.pendingAssignments}
              onAlertsPress={() => {
                navigation.navigate('OverdueTasks');
              }}
              onPendingPress={() => {
                navigation.navigate('PendingAssignments');
              }}
            />

            {/* 3. Interactive Weekly Calendar */}
            <WeeklyCalendar
              days={data.weeklyCalendar}
              onViewAllPress={() =>
                navigation.navigate('Schedule', {
                  selectedDate: dayjs().format('YYYY-MM-DD'),
                  initialView: 'week',
                })
              }
              onSelectDay={(day) => {
                navigation.navigate('Schedule', {
                  selectedDate: day.fullDate || dayjs().format('YYYY-MM-DD'),
                  initialView: 'day',
                });
              }}
            />

            {/* 4. Visual Performance Snapshot with Progress Indicators */}
            <PerformanceSnapshot data={data.performance} />

            {/* 5. Dual-Tone Quick Actions */}
            <QuickActions
              actions={data.quickActions}
              onActionPress={(action) => {
                if (action.id === 'start-survey') {
                  navigation.navigate('TodaySurvey');
                } else if (action.id === 'upload-photo') {
                  // @ts-ignore
                  navigation.navigate('CaptureMediaMock', { grNo: 'GR-2026-001' });
                } else if (action.id === 'add-expense') {
                  navigation.navigate('LogExpense');
                } else if (action.id === 'messages') {
                  navigation.navigate('Notifications');
                } else if (action.route) {
                  // @ts-ignore
                  navigation.navigate(action.route);
                }
              }}
            />
          </>
        )}
      </ScrollView>
    </SafeView>
  );
};

export default DashboardScreen;
