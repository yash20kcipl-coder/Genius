import { AppText } from '../../components/common';
import React, { useState, useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Header } from '../../components/common/Header';
import { SafeView } from '../../components/common/SafeView';
import { Colors, Spacing, Radius, Fonts, FontSizes } from '../../theme';
import { RootState, AppDispatch } from '../../store/store';
import {
  fetchProjectSettingsAction,
  fetchSurveyRequestsAction,
} from '../../store/actions/assignment';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AssignmentCard from '../../components/common/AssignmentCard';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AssignmentCardSkeleton } from '../../components/common/ShimmerLoader';
import { CompositeScreenProps, useFocusEffect } from '@react-navigation/native';
import { RootStackParamList, MainTabParamList, AssignmentStatus } from '../../types';
import { View, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'MyAssignment'>,
  NativeStackScreenProps<RootStackParamList>
>;

type TabStatus = 'in_progress' | 'pending' | 'completed';

export default function MyAssignmentScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();
  const userId = useSelector((state: RootState) => state.auth.userDetail?.userId);
  const { assignments, statusEnumMap } = useSelector((state: RootState) => state.assignment);
  const [activeTab, setActiveTab] = useState<TabStatus>('in_progress');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadAssignments = useCallback(async (isPullRefresh = false) => {
    if (!userId) return;
    if (isPullRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      await dispatch(fetchProjectSettingsAction(userId));
      const pendingId = statusEnumMap['Appoinment Sent'] || 1;
      const completedId = statusEnumMap.Completed || 2;
      const inProgressId = statusEnumMap.InProgress || 3;
      const acceptedId = statusEnumMap.Accepted || 5;

      await dispatch(
        fetchSurveyRequestsAction(userId, [acceptedId, inProgressId, pendingId, completedId])
      );
    } catch (err) {
      console.error('Failed to load assignments:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [userId, dispatch, statusEnumMap]);

  useFocusEffect(
    useCallback(() => {
      loadAssignments(false);
    }, [loadAssignments])
  );

  const counts = useMemo(
    () => ({
      pending: assignments.filter((a) => a.status === 'pending').length,
      in_progress: assignments.filter(
        (a) => a.status === 'accepted' || a.status === 'in_progress'
      ).length,
      completed: assignments.filter((a) => a.status === 'completed').length,
    }),
    [assignments]
  );

  const filteredAssignments = useMemo(
    () =>
      assignments.filter((item) => {
        if (activeTab === 'pending') return item.status === 'pending';
        if (activeTab === 'in_progress') {
          return item.status === 'accepted' || item.status === 'in_progress';
        }
        if (activeTab === 'completed') return item.status === 'completed';
        return true;
      }),
    [assignments, activeTab]
  );

  const handleCardPress = (grNo: string, status: AssignmentStatus) => {
    navigation.navigate('SurveyorDetail', { grNo, status });
  };

  const total = counts.in_progress + counts.pending + counts.completed;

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

      {/* Tabs */}
      <View style={styles.tabBar}>
        {/* In-Progress Tab */}
        <TouchableOpacity
          style={[styles.tabItem, activeTab === 'in_progress' && styles.tabItemActive]}
          onPress={() => setActiveTab('in_progress')}
          activeOpacity={0.7}
        >
          <View style={styles.pendingTabContent}>
            <AppText style={[styles.tabText, activeTab === 'in_progress' && styles.tabTextActive]}>
              In-Progress
            </AppText>
            {counts.in_progress > 0 && (
              <View style={styles.badgeCount}>
                <AppText style={styles.badgeCountText}>{counts.in_progress}</AppText>
              </View>
            )}
          </View>
        </TouchableOpacity>

        {/* Pending Tab */}
        <TouchableOpacity
          style={[styles.tabItem, activeTab === 'pending' && styles.tabItemActive]}
          onPress={() => setActiveTab('pending')}
          activeOpacity={0.7}
        >
          <View style={styles.pendingTabContent}>
            <AppText style={[styles.tabText, activeTab === 'pending' && styles.tabTextActive]}>
              Pending
            </AppText>
            {counts.pending > 0 && (
              <View style={styles.badgeCount}>
                <AppText style={styles.badgeCountText}>{counts.pending}</AppText>
              </View>
            )}
          </View>
        </TouchableOpacity>

        {/* Completed Tab */}
        <TouchableOpacity
          style={[styles.tabItem, activeTab === 'completed' && styles.tabItemActive]}
          onPress={() => setActiveTab('completed')}
          activeOpacity={0.7}
        >
          <View style={styles.pendingTabContent}>
            <AppText style={[styles.tabText, activeTab === 'completed' && styles.tabTextActive]}>
              Completed
            </AppText>
            {counts.completed > 0 && (
              <View style={styles.badgeCount}>
                <AppText style={styles.badgeCountText}>{counts.completed}</AppText>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {loading ? (
        <View style={styles.listContent}>
          <AssignmentCardSkeleton />
          <AssignmentCardSkeleton />
          <AssignmentCardSkeleton />
        </View>
      ) : (
        <FlatList
          data={filteredAssignments}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + 80 },
          ]}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => loadAssignments(true)}
              colors={[Colors.primary]}
            />
          }
          renderItem={({ item }) => (
            <AssignmentCard
              assignment={item}
              onPress={() => handleCardPress(item.grNo, item.status)}
            />
          )}
          ListEmptyComponent={
            <View style={styles.empty}>
              <AppText style={styles.emptyText}>No assignments found</AppText>
            </View>
          }
        />
      )}
    </SafeView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F9FAFB' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
    backgroundColor: Colors.white,
  },
  headerTitle: {
    fontSize: FontSizes.lg,
    fontFamily: Fonts.bold,
    color: '#1F2937',
  },
  totalBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 10,
    paddingVertical: 4.5,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  totalBadgeText: {
    color: '#FFFFFF',
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    letterSpacing: 0.2,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tabItem: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabItemActive: {
    borderBottomColor: '#0059DF',
  },
  tabText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.semiBold,
    color: '#6B7280',
  },
  tabTextActive: {
    color: '#0059DF',
  },
  pendingTabContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  badgeCount: {
    backgroundColor: '#EF4444',
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeCountText: {
    color: Colors.white,
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
  },
  listContent: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: FontSizes.md,
    color: '#9CA3AF',
    fontFamily: Fonts.medium,
  },
});
