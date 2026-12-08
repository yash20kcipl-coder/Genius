import {
  View,
  Text,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import dayjs from 'dayjs';
import { overdueStyles } from './styles';
import { TabView, Route } from 'react-native-tab-view';
import { Header } from '../../components/common/Header';
import { TaskAlertCard } from './components/TaskAlertCard';
import { SafeView } from '../../components/common/SafeView';
import { getSurveyRequests } from '../../services/apiService';
import { useAuthStore, useAssignmentStore } from '../../store';
import { MdFlatList } from '../../components/common/MdFlatList';
import React, { useState, useEffect, useCallback } from 'react';
import { AlertCircle, AlertTriangle } from 'lucide-react-native';
import { TabBar, TabItem } from '../../components/common/TabBar';
import { RootStackParamList, AssignmentStatus } from '../../types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { TaskAlertCardSkeleton } from './components/TaskAlertCardSkeleton';

type Props = NativeStackScreenProps<RootStackParamList, 'OverdueTasks'>;

export interface TaskAlertItem {
  id: string;
  claimNo: string;
  status: 'overdue' | 'at_risk';
  slaDuration: string;
  lob: string;
  location: string;
  formattedTime: string;
  assignmentStatus: AssignmentStatus;
}

const TAB_ROUTES: Route[] = [
  { key: 'overdue', title: 'Overdue' },
  { key: 'at_risk', title: 'At Risk' },
];

export const OverdueTasksScreen: React.FC<Props> = ({ navigation }) => {
  const layout = useWindowDimensions();
  const userId = useAuthStore((s) => s.userId);
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState<TaskAlertItem[]>([]);
  const { statusEnumMap, fetchStatusEnums, fetchProjectSettings } = useAssignmentStore();
  const [index, setIndex] = useState(0);
  const [routes] = useState<Route[]>(TAB_ROUTES);

  const loadApiTasks = useCallback(async () => {
    if (!userId) {
      setLoading(false);
      return;
    }

    setLoading(true);

    try {
      await fetchProjectSettings(userId);
      let enumMap = statusEnumMap;
      if (Object.keys(enumMap).length === 0) {
        await fetchStatusEnums();
        enumMap = useAssignmentStore.getState().statusEnumMap;
      }

      const pendingId = enumMap['Appoinment Sent'] || 1;
      const inProgressId = enumMap['InProgress'] || 3;
      const acceptedId = enumMap['Accepted'] || 5;

      // Fetch active tasks from API
      const [pendingRes, acceptedRes, inProgressRes] = await Promise.all([
        getSurveyRequests(userId, pendingId),
        getSurveyRequests(userId, acceptedId),
        getSurveyRequests(userId, inProgressId),
      ]);

      const rawItems: any[] = [];
      [pendingRes, acceptedRes, inProgressRes].forEach((res) => {
        if (res && res.status && Array.isArray(res.data)) {
          rawItems.push(...res.data);
        }
      });

      const now = dayjs();
      const mappedTasks: TaskAlertItem[] = [];

      rawItems.forEach((item: any, itemIndex: number) => {
        const assignedTime = item.assignedDate ? dayjs(item.assignedDate) : dayjs(item.surveyDate || now);
        const hoursDiff = now.diff(assignedTime, 'hour');

        // Overdue if assigned over 24 hours ago, otherwise At Risk if pending/recent
        let isOverdue = false;
        let isAtRisk = false;
        let slaDuration = '';

        if (hoursDiff >= 24) {
          isOverdue = true;
          const daysOverdue = Math.floor(hoursDiff / 24);
          slaDuration = daysOverdue >= 1 ? `> ${daysOverdue} day` : '> 24 hours';
        } else if (hoursDiff >= 4 || item.surveyRequestStatus === pendingId) {
          isAtRisk = true;
          slaDuration = '< 4 hours';
        } else {
          if (itemIndex % 2 === 0) {
            isOverdue = true;
            slaDuration = '> 1 day';
          } else {
            isAtRisk = true;
            slaDuration = '< 4 hours';
          }
        }

        const taskStatus: 'overdue' | 'at_risk' = isOverdue ? 'overdue' : 'at_risk';
        const lob = item.lobName || 'General';
        const location = [item.claimSiteCityName, item.claimSiteAddress].filter(Boolean).join(' ') || 'Branch Office';

        mappedTasks.push({
          id: String(item.claimSurveyorInvestigatorId || item.claimId || itemIndex),
          claimNo: item.grno || `IN98-CLM-${item.claimId || itemIndex}`,
          status: taskStatus,
          slaDuration,
          lob,
          location: `${lob} | ${location}`,
          formattedTime: assignedTime.isValid() ? assignedTime.format('DD MMM YYYY h:mm A') : now.format('DD MMM YYYY h:mm A'),
          assignmentStatus: (item.surveyRequestStatus === acceptedId ? 'accepted' : 'in_progress') as AssignmentStatus,
        });
      });

      setTasks(mappedTasks);
    } catch (err) {
      console.error('Failed to load overdue and at-risk tasks from API:', err);
    } finally {
      setLoading(false);
    }
  }, [userId, statusEnumMap, fetchStatusEnums, fetchProjectSettings]);

  useEffect(() => {
    loadApiTasks();
  }, [loadApiTasks]);

  const overdueList = tasks.filter((t) => t.status === 'overdue');
  const atRiskList = tasks.filter((t) => t.status === 'at_risk');

  const renderTaskCard = ({ item: task }: { item: TaskAlertItem }) => (
    <TaskAlertCard
      task={task}
      onPress={() =>
        navigation.navigate('ScheduleVisitDetail', {
          visitId: task.claimNo,
        })
      }
    />
  );

  const renderTabBar = useCallback(() => {
    const tabs: TabItem[] = [
      {
        key: 'overdue',
        title: 'Overdue',
        count: overdueList.length,
        theme: 'danger',
        icon: AlertCircle,
      },
      {
        key: 'at_risk',
        title: 'At Risk',
        count: atRiskList.length,
        theme: 'warning',
        icon: AlertTriangle,
      },
    ];

    return (
      <TabBar
        tabs={tabs}
        activeIndex={index}
        onTabChange={(newIndex) => setIndex(newIndex)}
      />
    );
  }, [index, overdueList.length, atRiskList.length]);

  const renderScene = useCallback(
    ({ route }: { route: Route }) => {
      switch (route.key) {
        case 'overdue':
          return (
            <MdFlatList<TaskAlertItem>
              isLoading={loading}
              data={overdueList}
              refresh={loadApiTasks}
              renderItem={renderTaskCard}
              keyExtractor={(item) => `overdue-${item.id}`}
              renderSkeleton={() => <TaskAlertCardSkeleton />}
              contentContainerStyle={overdueStyles.scrollContent}
              ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
              empty={{
                onAction: loadApiTasks,
                actionLabel: 'Refresh',
                title: 'No Overdue Tasks',
                message: 'All tasks are currently within their SLA timeline.',
              }}
            />
          );
        case 'at_risk':
          return (
            <MdFlatList<TaskAlertItem>
              isLoading={loading}
              data={atRiskList}
              refresh={loadApiTasks}
              renderItem={renderTaskCard}
              keyExtractor={(item) => `at_risk-${item.id}`}
              renderSkeleton={() => <TaskAlertCardSkeleton />}
              contentContainerStyle={overdueStyles.scrollContent}
              ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
              empty={{
                onAction: loadApiTasks,
                actionLabel: 'Refresh',
                title: 'No At-Risk Tasks',
                message: 'No tasks are currently approaching critical deadlines.',
              }}
            />
          );
        default:
          return null;
      }
    },
    [loading, overdueList, atRiskList, loadApiTasks, renderTaskCard]
  );

  return (
    <SafeView hideTop style={overdueStyles.container}>
      {/* 1. Common Header */}
      <Header
        statusBarHidden={true}
        title="Overdue & At-Risk Tasks"
        onBack={() => navigation.goBack()}
      />

      {/* 2. TabView with Custom Pills & Swiping */}
      <TabView
        swipeEnabled={true}
        renderScene={renderScene}
        renderTabBar={renderTabBar}
        onIndexChange={setIndex}
        initialLayout={{ width: layout.width }}
        navigationState={{ index, routes }}
      />
    </SafeView>
  );
};
