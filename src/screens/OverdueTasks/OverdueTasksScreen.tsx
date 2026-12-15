import {
  View,
  useWindowDimensions,
} from 'react-native';
import dayjs from 'dayjs';
import {
  fetchProjectSettingsAction,
  fetchSurveyRequestsAction,
} from '../../store/actions/assignment';
import { overdueStyles } from './styles';
import { useDispatch, useSelector } from 'react-redux';
import { TabView, Route } from 'react-native-tab-view';
import { Header } from '../../components/common/Header';
import { RootState, AppDispatch } from '../../store/store';
import { TaskAlertCard } from './components/TaskAlertCard';
import { SafeView } from '../../components/common/SafeView';
import { MdFlatList } from '../../components/common/MdFlatList';
import { TabBar, TabItem } from '../../components/common/TabBar';
import { RootStackParamList, AssignmentStatus } from '../../types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { TaskAlertCardSkeleton } from './components/TaskAlertCardSkeleton';
import { CheckCircle2, Clock, PlayCircle, XCircle } from 'lucide-react-native';

type Props = NativeStackScreenProps<RootStackParamList, 'OverdueTasks'>;

export type TaskListStatus = 'pending' | 'in_progress' | 'completed' | 'rejected';

export interface TaskAlertItem {
  id: string;
  claimNo: string;
  status: TaskListStatus;
  slaDuration: string;
  lob: string;
  location: string;
  formattedTime: string;
  assignmentStatus: AssignmentStatus;
}

const TAB_ROUTES: Route[] = [
  { key: 'pending', title: 'Pending' },
  { key: 'in_progress', title: 'In Progress' },
  { key: 'completed', title: 'Completed' },
  { key: 'rejected', title: 'Rejected' },
];

export const OverdueTasksScreen: React.FC<Props> = ({ navigation }) => {
  const layout = useWindowDimensions();
  const dispatch = useDispatch<AppDispatch>();
  const { assignments, statusEnumMap } = useSelector((state: RootState) => state.assignment);
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [routes] = useState<Route[]>(TAB_ROUTES);

  const loadApiTasks = useCallback(async () => {
    if (!(globalThis as any).userId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      await dispatch(fetchProjectSettingsAction((globalThis as any).userId));
      const pendingId = statusEnumMap['Appoinment Sent'] || 1;
      const completedId = statusEnumMap.Completed || 2;
      const inProgressId = statusEnumMap.InProgress || 3;
      const rejectedId = statusEnumMap.Rejected || 6;
      await dispatch(
        fetchSurveyRequestsAction((globalThis as any).userId, [
          pendingId,
          inProgressId,
          completedId,
          rejectedId,
        ])
      );
    } catch (err) {
      console.error('Failed to load tasks from API:', err);
    } finally {
      setLoading(false);
    }
  }, [dispatch, statusEnumMap]);

  useEffect(() => {
    loadApiTasks();
  }, [loadApiTasks]);

  const tasks = useMemo((): TaskAlertItem[] => {
    const now = dayjs();
    const validStatuses: TaskListStatus[] = [
      'pending',
      'in_progress',
      'completed',
      'rejected',
    ];
    const filtered = assignments.filter((a) =>
      validStatuses.includes(a.status as TaskListStatus)
    );

    return filtered.map((item) => {
      const assignedTime = item.rawAssignedDate
        ? dayjs(item.rawAssignedDate)
        : dayjs(item.rawSurveyDate || now);
      const taskStatus = item.status as TaskListStatus;
      const lob = item.type || 'General';
      const rawLocation = (item.location || 'Branch Office')
        .split(',')
        .map((part: string) => part.trim())
        .filter(Boolean)
        .join(', ');

      return {
        id: item.id,
        claimNo: item.grNo || `IN98-CLM-${item.claimId || item.id}`,
        status: taskStatus,
        slaDuration: '',
        lob,
        location: `${lob} • ${rawLocation || 'Branch Office'}`,
        formattedTime: assignedTime.isValid()
          ? assignedTime.format('DD MMM YYYY, h:mm A')
          : now.format('DD MMM YYYY, h:mm A'),
        assignmentStatus: item.status,
      };
    });
  }, [assignments]);

  const pendingList = useMemo(
    () => tasks.filter((t) => t.status === 'pending'),
    [tasks]
  );
  const inProgressList = useMemo(
    () => tasks.filter((t) => t.status === 'in_progress'),
    [tasks]
  );
  const completedList = useMemo(
    () => tasks.filter((t) => t.status === 'completed'),
    [tasks]
  );
  const rejectedList = useMemo(
    () => tasks.filter((t) => t.status === 'rejected'),
    [tasks]
  );

  const renderTaskCard = useCallback(
    ({ item: task }: { item: TaskAlertItem }) => (
      <TaskAlertCard
        task={task}
        onPress={() =>
          navigation.navigate('ScheduleVisitDetail', {
            visitId: task.claimNo,
          })
        }
      />
    ),
    [navigation]
  );

  const renderTabBar = useCallback(() => {
    const tabs: TabItem[] = [
      {
        key: 'pending',
        title: 'Pending',
        count: pendingList.length,
        theme: 'warning',
        icon: Clock,
      },
      {
        key: 'in_progress',
        title: 'In Progress',
        count: inProgressList.length,
        theme: 'primary',
        icon: PlayCircle,
      },
      {
        key: 'completed',
        title: 'Completed',
        count: completedList.length,
        theme: 'success',
        icon: CheckCircle2,
      },
      {
        key: 'rejected',
        title: 'Rejected',
        count: rejectedList.length,
        theme: 'danger',
        icon: XCircle,
      },
    ];

    return (
      <TabBar
        scrollable
        tabs={tabs}
        activeIndex={index}
        onTabChange={(newIndex) => setIndex(newIndex)}
      />
    );
  }, [
    index,
    pendingList.length,
    inProgressList.length,
    completedList.length,
    rejectedList.length,
  ]);

  const renderScene = useCallback(
    ({ route }: { route: Route }) => {
      const listConfig: Record<
        TaskListStatus,
        { data: TaskAlertItem[]; title: string; message: string }
      > = {
        pending: {
          data: pendingList,
          title: 'No Pending Tasks',
          message: 'No pending tasks at the moment.',
        },
        in_progress: {
          data: inProgressList,
          title: 'No In-Progress Tasks',
          message: 'No tasks are currently in progress.',
        },
        completed: {
          data: completedList,
          title: 'No Completed Tasks',
          message: 'No completed tasks found.',
        },
        rejected: {
          data: rejectedList,
          title: 'No Rejected Tasks',
          message: 'No rejected tasks found.',
        },
      };

      const cfg = listConfig[route.key as TaskListStatus];
      if (!cfg) return null;

      return (
        <MdFlatList<TaskAlertItem>
          isLoading={loading}
          data={cfg.data}
          refresh={loadApiTasks}
          renderItem={renderTaskCard}
          keyExtractor={(item) => `${route.key}-${item.id}`}
          renderSkeleton={() => <TaskAlertCardSkeleton />}
          contentContainerStyle={overdueStyles.scrollContent}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          empty={{
            onAction: loadApiTasks,
            actionLabel: 'Refresh',
            title: cfg.title,
            message: cfg.message,
          }}
        />
      );
    },
    [
      loading,
      pendingList,
      inProgressList,
      completedList,
      rejectedList,
      loadApiTasks,
      renderTaskCard,
    ]
  );

  return (
    <SafeView hideTop style={overdueStyles.container}>
      {/* 1. Common Header */}
      <Header
        title="Task List"
        statusBarHidden={true}
        onBack={() => navigation.goBack()}
      />

      {/* 2. TabView with Custom Pills & Swiping */}
      <TabView
        swipeEnabled={true}
        onIndexChange={setIndex}
        renderScene={renderScene}
        renderTabBar={renderTabBar}
        navigationState={{ index, routes }}
        initialLayout={{ width: layout.width }}
      />
    </SafeView>
  );
};
