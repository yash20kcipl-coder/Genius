import {
  View,
  Text,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import dayjs from 'dayjs';
import { overdueStyles } from './styles';
import { useDispatch, useSelector } from 'react-redux';
import { TabView, Route } from 'react-native-tab-view';
import { Header } from '../../components/common/Header';
import { RootState, AppDispatch } from '../../store/store';
import { TaskAlertCard } from './components/TaskAlertCard';
import { SafeView } from '../../components/common/SafeView';
import {
  fetchProjectSettingsAction,
  fetchSurveyRequestsAction,
} from '../../store/actions/assignment';
import { MdFlatList } from '../../components/common/MdFlatList';
import { AlertCircle, AlertTriangle } from 'lucide-react-native';
import { TabBar, TabItem } from '../../components/common/TabBar';
import { RootStackParamList, AssignmentStatus } from '../../types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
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
  const dispatch = useDispatch<AppDispatch>();
  const userId = useSelector((state: RootState) => state.auth.userDetail?.userId);
  const { assignments, statusEnumMap } = useSelector((state: RootState) => state.assignment);
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [routes] = useState<Route[]>(TAB_ROUTES);

  const loadApiTasks = useCallback(async () => {
    if (!userId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      await dispatch(fetchProjectSettingsAction(userId));
      const pendingId = statusEnumMap['Appoinment Sent'] || 1;
      const inProgressId = statusEnumMap.InProgress || 3;
      const acceptedId = statusEnumMap.Accepted || 5;
      await dispatch(fetchSurveyRequestsAction(userId, [pendingId, acceptedId, inProgressId]));
    } catch (err) {
      console.error('Failed to load overdue and at-risk tasks from API:', err);
    } finally {
      setLoading(false);
    }
  }, [userId, dispatch, statusEnumMap]);

  useEffect(() => {
    loadApiTasks();
  }, [loadApiTasks]);

  const tasks = useMemo((): TaskAlertItem[] => {
    const now = dayjs();
    const activeItems = assignments.filter(
      (a) => a.status === 'pending' || a.status === 'accepted' || a.status === 'in_progress'
    );

    return activeItems.map((item, itemIndex) => {
      const assignedTime = item.rawAssignedDate
        ? dayjs(item.rawAssignedDate)
        : dayjs(item.rawSurveyDate || now);
      const hoursDiff = now.diff(assignedTime, 'hour');

      let isOverdue = false;
      let slaDuration = '';

      if (hoursDiff >= 24) {
        isOverdue = true;
        const daysOverdue = Math.floor(hoursDiff / 24);
        slaDuration = daysOverdue >= 1 ? `> ${daysOverdue} day` : '> 24 hours';
      } else if (hoursDiff >= 4 || item.status === 'pending') {
        slaDuration = '< 4 hours';
      } else if (itemIndex % 2 === 0) {
        isOverdue = true;
        slaDuration = '> 1 day';
      } else {
        slaDuration = '< 4 hours';
      }

      const taskStatus: 'overdue' | 'at_risk' = isOverdue ? 'overdue' : 'at_risk';
      const lob = item.type || 'General';
      const location = item.location || 'Branch Office';

      return {
        id: item.id,
        claimNo: item.grNo || `IN98-CLM-${item.claimId || item.id}`,
        status: taskStatus,
        slaDuration,
        lob,
        location: `${lob} | ${location}`,
        formattedTime: assignedTime.isValid()
          ? assignedTime.format('DD MMM YYYY h:mm A')
          : now.format('DD MMM YYYY h:mm A'),
        assignmentStatus: (item.status === 'accepted' ? 'accepted' : 'in_progress') as AssignmentStatus,
      };
    });
  }, [assignments]);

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
