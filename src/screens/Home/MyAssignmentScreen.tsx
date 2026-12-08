import { AppText } from '../../components/common';
import React, { useState, useCallback } from 'react';
import { Header } from '../../components/common/Header';
import { SafeView } from '../../components/common/SafeView';
import { Colors, Spacing, Radius, Fonts } from '../../theme';
import { getSurveyRequests } from '../../services/apiService';
import { useAuthStore, useAssignmentStore } from '../../store';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AssignmentCard from '../../components/common/AssignmentCard';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { checkInternetConnection } from '../../services/offlineSyncService';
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
  const userId = useAuthStore((s) => s.userId);
  const {
    assignments,
    fetchSurveyRequests,
    statusEnumMap,
    fetchStatusEnums,
    fetchProjectSettings,
  } = useAssignmentStore();
  const [activeTab, setActiveTab] = useState<TabStatus>('in_progress');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [counts, setCounts] = useState({ in_progress: 0, pending: 0, completed: 0 });

  const loadAssignments = useCallback(async (tab: TabStatus, isPullRefresh = false) => {
    if (!userId) return;
    if (isPullRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    await fetchProjectSettings(userId);

    let enumMap = statusEnumMap;
    if (Object.keys(enumMap).length === 0) {
      await fetchStatusEnums();
      enumMap = useAssignmentStore.getState().statusEnumMap;
    }

    const pendingId = enumMap["Appoinment Sent"] || 1;
    const completedId = enumMap["Completed"] || 2;
    const inProgressId = enumMap["InProgress"] || 3;
    const acceptedId = enumMap["Accepted"] || 5;

    let apiStatus: number | number[] = pendingId;
    if (tab === 'in_progress') {
      apiStatus = [acceptedId, inProgressId];
    } else if (tab === 'completed') {
      apiStatus = completedId;
    } else if (tab === 'pending') {
      apiStatus = pendingId;
    }

    await fetchSurveyRequests(userId, apiStatus);

    const isOnline = await checkInternetConnection();
    if (!isOnline) {
      try {
        const cachedPending = await AsyncStorage.getItem(`@cached_assignments_${pendingId}`);
        const cachedInProgress = await AsyncStorage.getItem(`@cached_assignments_${acceptedId}_${inProgressId}`);
        const cachedCompleted = await AsyncStorage.getItem(`@cached_assignments_${completedId}`);

        const pendingLen = cachedPending ? JSON.parse(cachedPending).length : 0;
        const inProgressLen = cachedInProgress ? JSON.parse(cachedInProgress).length : 0;
        const completedLen = cachedCompleted ? JSON.parse(cachedCompleted).length : 0;

        setCounts({
          pending: pendingLen,
          in_progress: inProgressLen,
          completed: completedLen,
        });
      } catch (err) {
        console.error('Failed to get offline cached tab counts:', err);
      }
      setLoading(false);
      return;
    }

    // Fetch counts for all tabs dynamically
    try {
      const [pendingRes, inProgressRes, acceptedRes, completedRes] = await Promise.all([
        getSurveyRequests(userId, pendingId),
        getSurveyRequests(userId, inProgressId),
        getSurveyRequests(userId, acceptedId),
        getSurveyRequests(userId, completedId),
      ]);

      const pendingLen = (pendingRes && pendingRes.status && Array.isArray(pendingRes.data)) ? pendingRes.data.length : 0;
      const inProgressLen = (inProgressRes && inProgressRes.status && Array.isArray(inProgressRes.data)) ? inProgressRes.data.length : 0;
      const acceptedLen = (acceptedRes && acceptedRes.status && Array.isArray(acceptedRes.data)) ? acceptedRes.data.length : 0;
      const completedLen = (completedRes && completedRes.status && Array.isArray(completedRes.data)) ? completedRes.data.length : 0;

      setCounts({
        pending: pendingLen,
        in_progress: inProgressLen + acceptedLen,
        completed: completedLen,
      });
    } catch (err) {
      console.error('Failed to get tab counts:', err);
    }

    setLoading(false);
    setRefreshing(false);
  }, [userId, fetchSurveyRequests, statusEnumMap, fetchStatusEnums, fetchProjectSettings]);

  // Load assignments for active tab
  useFocusEffect(
    useCallback(() => {
      loadAssignments(activeTab);
    }, [activeTab, loadAssignments])
  );

  const filteredAssignments = assignments.filter((item) => {
    if (activeTab === 'pending') {
      return item.status === 'pending';
    }
    if (activeTab === 'in_progress') {
      return item.status === 'accepted' || item.status === 'in_progress';
    }
    if (activeTab === 'completed') {
      return item.status === 'completed';
    }
    return true;
  });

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
              onRefresh={() => loadAssignments(activeTab, true)}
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
    fontSize: 18,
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
    fontSize: 12,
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
    fontSize: 14,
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
    fontSize: 10,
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
    fontSize: 14,
    color: '#9CA3AF',
    fontFamily: Fonts.medium,
  },
});
