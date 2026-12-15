import { useWindowDimensions } from 'react-native';
import { pendingStyles } from './styles';
import { TabView, Route } from 'react-native-tab-view';
import { TabBar } from '../../components/common/TabBar';
import { Header } from '../../components/common/Header';
import { Clock, CheckCircle2 } from 'lucide-react-native';
import { SafeView } from '../../components/common/SafeView';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import {
  fetchPendingSurveysAction,
  fetchAcceptedSurveysAction,
} from '../../store/actions/assignment';
import { MdFlatList } from '../../components/common/MdFlatList';
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Assignment, RootStackParamList } from '../../types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import AssignmentCard from '../../components/common/AssignmentCard';
import { AssignmentCardSkeleton } from '../../components/common/ShimmerLoader';

type Props = NativeStackScreenProps<RootStackParamList, 'PendingAssignments'>;

export interface PendingItem {
  id: string;
  claimSurveyorInvestigatorId: number;
  claimNo: string;
  lob: string;
  insurer: string;
  insuredName: string;
  deadlineText: string;
  status: 'pending' | 'accepted';
}

const TAB_ROUTES: Route[] = [
  { key: 'awaiting', title: 'Awaiting Action' },
  { key: 'accepted', title: 'Accepted' },
];

export const PendingAssignmentsScreen: React.FC<Props> = ({ navigation }) => {
  const layout = useWindowDimensions();
  const dispatch = useDispatch<AppDispatch>();
  const { assignments } = useSelector((state: RootState) => state.assignment);
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const indexRef = useRef(index);
  indexRef.current = index;
  const [routes] = useState<Route[]>(TAB_ROUTES);

  const loadApiAssignments = useCallback(async () => {
    const userId = (globalThis as any).userId;
    if (!userId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const isAcceptedTab = indexRef.current === 1;
    try {
      if (isAcceptedTab) {
        await dispatch(fetchAcceptedSurveysAction(userId, { merge: true }));
      } else {
        await dispatch(fetchPendingSurveysAction(userId, { merge: true }));
      }
    } catch (err) {
      console.error('Failed to load pending assignments from API:', err);
    } finally {
      setLoading(false);
    }

    if (isAcceptedTab) {
      void dispatch(fetchPendingSurveysAction(userId, { merge: true }));
    } else {
      void dispatch(fetchAcceptedSurveysAction(userId, { merge: true }));
    }
  }, [dispatch]);

  useEffect(() => {
    loadApiAssignments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const { awaitingItems, acceptedItems } = useMemo(() => ({
    awaitingItems: assignments.filter((a) => a.status === 'pending'),
    acceptedItems: assignments.filter((a) => a.status === 'accepted'),
  }), [assignments]);

  const renderAssignmentCard = useCallback(
    ({ item }: { item: Assignment }) => (
      <AssignmentCard
        assignment={item}
        onPress={() => navigation.navigate('ScheduleVisitDetail', { ...item })}
      />
    ),
    [navigation]
  );

  const renderTabBar = useCallback(() => {
    return (
      <TabBar
        tabs={[
          {
            key: 'awaiting',
            title: 'Awaiting Action',
            count: awaitingItems.length,
            theme: 'primary',
            icon: Clock,
          },
          {
            key: 'accepted',
            title: 'Accepted',
            count: acceptedItems.length,
            theme: 'success',
            icon: CheckCircle2,
          },
        ]}
        activeIndex={index}
        onTabChange={(newIndex) => setIndex(newIndex)}
      />
    );
  }, [index, awaitingItems.length, acceptedItems.length]);

  const renderScene = useCallback(
    ({ route }: { route: Route }) => {
      switch (route.key) {
        case 'awaiting':
          return (
            <MdFlatList<Assignment>
              data={awaitingItems}
              isLoading={loading}
              refresh={loadApiAssignments}
              keyExtractor={(item) => `awaiting-${item.id}`}
              renderItem={renderAssignmentCard}
              contentContainerStyle={pendingStyles.scrollContent}
              renderSkeleton={() => <AssignmentCardSkeleton />}
              empty={{
                actionLabel: 'Refresh',
                title: 'No Pending Surveys',
                onAction: loadApiAssignments,
                message: 'You have no survey requests awaiting your response at this time.',
              }}
            />
          );
        case 'accepted':
          return (
            <MdFlatList<Assignment>
              data={acceptedItems}
              isLoading={loading}
              refresh={loadApiAssignments}
              keyExtractor={(item) => `accepted-${item.id}`}
              renderItem={renderAssignmentCard}
              contentContainerStyle={pendingStyles.scrollContent}
              renderSkeleton={() => <AssignmentCardSkeleton />}
              empty={{
                actionLabel: 'Refresh',
                onAction: loadApiAssignments,
                title: 'No Accepted Surveys',
                message: "You haven't accepted any surveys yet. Check back soon or refresh.",
              }}
            />
          );
        default:
          return null;
      }
    },
    [loading, awaitingItems, acceptedItems, loadApiAssignments, renderAssignmentCard]
  );

  return (
    <SafeView hideTop style={pendingStyles.container}>
      {/* 1. Common Header */}
      <Header
        statusBarHidden={true}
        title="Pending Survey"
        onBack={() => navigation.goBack()}
      />

      {/* 2. React Native Tab View with Swipe and Segmented TabBar */}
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
