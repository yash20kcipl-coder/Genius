import { styles } from './styles';
import { Colors } from '../../theme';
import {
  fetchPendingSurveysAction,
  fetchCompletedSurveysAction,
  fetchSurveyRequestsAction,
} from '../../store/actions/assignment';
import { navigate } from '../../navigation';
import { TabView, Route } from 'react-native-tab-view';
import { useDispatch, useSelector } from 'react-redux';
import { Header } from '../../components/common/Header';
import { AppText, TabBar } from '../../components/common';
import { RootState, AppDispatch } from '../../store/store';
import { SafeView } from '../../components/common/SafeView';
import { CompositeScreenProps } from '@react-navigation/native';
import { RootStackParamList, MainTabParamList } from '../../types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AssignmentCard from '../../components/common/AssignmentCard';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AssignmentCardSkeleton } from '../../components/common/ShimmerLoader';
import React, { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import { View, FlatList, RefreshControl, useWindowDimensions } from 'react-native';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'MyAssignment'>,
  NativeStackScreenProps<RootStackParamList>
>;

type TabStatus = 'in_progress' | 'pending' | 'completed';

const TAB_KEYS: TabStatus[] = ['pending', 'in_progress', 'completed'];

const TAB_ROUTES: Route[] = [
  { key: 'pending', title: 'Pending' },
  { key: 'in_progress', title: 'In-Progress' },
  { key: 'completed', title: 'Completed' },
];

export default function MyAssignmentScreen({ navigation }: Props) {
  const layout = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabStatus>('in_progress');
  const activeTabRef = useRef<TabStatus>(activeTab);
  activeTabRef.current = activeTab;
  const { assignments, statusEnumMap } = useSelector((state: RootState) => state.assignment);
  const statusEnumMapRef = useRef(statusEnumMap);
  statusEnumMapRef.current = statusEnumMap;

  const groupedAssignments = useMemo(() => ({
    in_progress: assignments.filter((a) => a.status === 'accepted' || a.status === 'in_progress'),
    pending: assignments.filter((a) => a.status === 'pending'),
    completed: assignments.filter((a) => a.status === 'completed'),
  }), [assignments]);

  const counts = useMemo(() => ({
    in_progress: groupedAssignments.in_progress.length,
    pending: groupedAssignments.pending.length,
    completed: groupedAssignments.completed.length,
  }), [groupedAssignments]);

  const total = counts.in_progress + counts.pending + counts.completed;

  const fetchTabSurveys = useCallback(
    (tab: TabStatus, userId: number, merge = true) => {
      if (tab === 'pending') {
        return dispatch(fetchPendingSurveysAction(userId, { merge }));
      }
      if (tab === 'completed') {
        return dispatch(fetchCompletedSurveysAction(userId, { merge }));
      }
      const inProgressId = statusEnumMapRef.current.InProgress || 3;
      const acceptedId = statusEnumMapRef.current.Accepted || 5;
      return dispatch(fetchSurveyRequestsAction(userId, [acceptedId, inProgressId], { merge }));
    },
    [dispatch]
  );

  const loadAssignments = useCallback(async (isPullRefresh = false) => {
    const userId = (globalThis as any).userId;
    if (!userId) return;
    if (isPullRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    const currentTab = activeTabRef.current;

    try {
      // 1. Priority: fetch the active tab first and show it immediately
      await fetchTabSurveys(currentTab, userId, true);
    } catch (err) {
      console.error('Failed to load assignments:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }

    // 2. Background: fetch remaining tabs without blocking the active tab UI
    const otherTabs = TAB_KEYS.filter((tab) => tab !== currentTab);
    void Promise.all(otherTabs.map((tab) => fetchTabSurveys(tab, userId, true)));
  }, [fetchTabSurveys]);

  useEffect(() => {
    loadAssignments(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const activeIndex = Math.max(0, TAB_KEYS.indexOf(activeTab));

  const renderTabBar = () => (
    <TabBar
      onTabChange={(idx) => {
        const nextTab = TAB_KEYS[idx];
        if (nextTab) setActiveTab(nextTab);
      }}
      activeIndex={activeIndex}
      tabs={[
        {
          key: 'pending',
          title: 'Pending',
          count: counts.pending,
          theme: 'warning',
        },
        {
          key: 'in_progress',
          title: 'In-Progress',
          count: counts.in_progress,
          theme: 'primary',
        },
        {
          key: 'completed',
          title: 'Completed',
          count: counts.completed,
          theme: 'success',
        },
      ]}
    />
  )

  const renderScene = ({ route }: { route: Route }) => {
    if (loading) {
      return (
        <View style={styles.listContent}>
          <AssignmentCardSkeleton />
          <AssignmentCardSkeleton />
          <AssignmentCardSkeleton />
        </View>
      );
    }

    const data = groupedAssignments[route.key as TabStatus] ?? [];

    return (
      <FlatList
        data={data}
        showsVerticalScrollIndicator={false}
        keyExtractor={(item) => `${route.key}-${item.id}`}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + 100 }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadAssignments(true)} colors={[Colors.primary]} />}
        renderItem={({ item }) => (
          <AssignmentCard
            assignment={item}
            onPress={() => navigate('ScheduleVisitDetail', { ...item })}
          />
        )}
        ListEmptyComponent={
          <View style={styles.empty}>
            <AppText style={styles.emptyText}>No assignments found</AppText>
          </View>
        }
      />
    );
  }

  return (
    <SafeView hideTop style={styles.safeArea}>
      {/* Header */}
      <Header
        title="My Assignment"
        showBack={false}
        statusBarHidden={true}
        rightComponent={
          <View style={styles.totalBadge}>
            <AppText style={styles.totalBadgeText}>{total} Total</AppText>
          </View>
        }
      />

      {/* Swipeable Tabs + Animated Sliding TabBar */}
      <TabView
        swipeEnabled={true}
        renderScene={renderScene}
        renderTabBar={renderTabBar}
        onIndexChange={(idx) => {
          const nextTab = TAB_KEYS[idx];
          if (nextTab) setActiveTab(nextTab);
        }}
        initialLayout={{ width: layout.width }}
        navigationState={{ index: activeIndex, routes: TAB_ROUTES }}
      />
    </SafeView>
  );
}
