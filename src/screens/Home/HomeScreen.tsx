import Svg, { Path } from 'react-native-svg';
import React, { useState, useCallback } from 'react';
import { AppText, SafeView } from '../../components/common';
import { Colors, Spacing, Radius, Fonts, FontSizes } from '../../theme';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState, store } from '../../store/store';
import {
  fetchProjectSettingsAction,
  fetchStatusEnumsAction,
  fetchSurveyRequestsAction,
} from '../../store/actions/assignment';
import { RootStackParamList, MainTabParamList } from '../../types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AssignmentCard from '../../components/common/AssignmentCard';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AssignmentCardSkeleton } from '../../components/common/ShimmerLoader';
import { CompositeScreenProps, useFocusEffect } from '@react-navigation/native';
import { View, StyleSheet, ScrollView, TouchableOpacity, Image, RefreshControl } from 'react-native';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Home'>,
  NativeStackScreenProps<RootStackParamList>
>;

// Custom SVGs for a premium UI
const BellIcon = ({ color = '#1F2937', size = 22 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <Path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </Svg>
);

const CalendarCheckIcon = ({ color = '#0A52FF', size = 26 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M19 4H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2z" />
    <Path d="M16 2v4M8 2v4M3 10h18" />
    <Path d="M9 16l2 2 4-4" strokeWidth="2.5" />
  </Svg>
);

export default function HomeScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();
  const userDetail = useSelector((state: RootState) => state.auth.userDetail);
  const userName = `${userDetail?.firstName || ''} ${userDetail?.lastName || ''}`.trim();
  const {
    assignments,
    thisMonthCount,
    totalCount,
    statusEnumMap,
} = useSelector((state: RootState) => state.assignment);
const [refreshing, setRefreshing] = useState(false);
const [initialLoading, setInitialLoading] = useState(true);

const loadData = useCallback(async (showShimmer = false) => {
  if ((globalThis as any).userId) {
    if (showShimmer) {
      setInitialLoading(true);
    } else {
      setRefreshing(true);
    }

    await dispatch(fetchProjectSettingsAction((globalThis as any).userId));

    let enumMap = statusEnumMap;
    if (Object.keys(enumMap).length === 0) {
      await dispatch(fetchStatusEnumsAction());
      enumMap = store.getState().assignment.statusEnumMap;
    }

    const pendingId = enumMap["Appoinment Sent"] || 1;
    const inProgressId = enumMap["InProgress"] || 3;
    const acceptedId = enumMap["Accepted"] || 5;

    await dispatch(fetchSurveyRequestsAction((globalThis as any).userId, [acceptedId, inProgressId, pendingId]));

    setRefreshing(false);
    setInitialLoading(false);
  }
  }, [dispatch, statusEnumMap]);

useFocusEffect(
  useCallback(() => {
    loadData(true);
  }, [loadData])
);

return (
  <SafeView style={styles.safeArea}>
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.scrollContent,
        { paddingBottom: insets.bottom + 80 },
      ]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => loadData(false)} colors={[Colors.primary]} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <TouchableOpacity
            style={styles.avatar}
            onPress={() => navigation.navigate('Profile')}
            activeOpacity={0.7}
          >
            <Image
              source={require('../../assets/image/user.png')}
              style={styles.avatarImg}
            />
          </TouchableOpacity>
          <View>
            <AppText style={styles.welcomeText}>Welcome back,</AppText>
            <AppText style={styles.userName}>{userName}</AppText>
          </View>
        </View>
        <TouchableOpacity
          style={styles.notifBtn}
          onPress={() => navigation.navigate('Notifications')}
          activeOpacity={0.75}
        >
          <BellIcon color="#4B5563" size={22} />
          <View style={styles.notifDot} />
        </TouchableOpacity>
      </View>

      {/* Stats Card */}
      <View style={styles.statsCard}>
        <View style={styles.statsContent}>
          <AppText style={styles.statsTitle}>This Month Assignment</AppText>
          <AppText style={styles.statsCount}>{thisMonthCount}</AppText>
          <View style={styles.totalRow}>
            <View style={styles.totalBadge}>
              <AppText style={styles.totalCountText}>{totalCount}</AppText>
            </View>
            <AppText style={styles.totalLabel}>Total Assignment</AppText>
          </View>
        </View>
        <View style={styles.statsIconContainer}>
          <CalendarCheckIcon color="#0A52FF" size={26} />
        </View>
      </View>

      {initialLoading ? (
        <View>
          <AppText style={styles.sectionTitle}>Ongoing Assignment</AppText>
          <AssignmentCardSkeleton />
          <AppText style={[styles.sectionTitle, { marginTop: Spacing.xl }]}>Pending Assignment</AppText>
          <AssignmentCardSkeleton />
        </View>
      ) : (
        <>
          {/* Ongoing Assignments Section */}
          <AppText style={styles.sectionTitle}>Ongoing Assignment</AppText>
          {assignments.filter(a => a.status === 'accepted' || a.status === 'in_progress').length > 0 ? (
            assignments
              .filter(a => a.status === 'accepted' || a.status === 'in_progress')
              .map((assignment) => (
                <AssignmentCard
                  key={assignment.id}
                  assignment={assignment}
                  showRejectButton={false}
                  onPress={() =>
                    (navigation as any).navigate('SurveyorDetail', {
                      grNo: assignment.grNo,
                      status: assignment.status,
                    })
                  }
                />
              ))
          ) : (
            <View style={styles.emptyContainer}>
              <AppText style={styles.emptyText}>No ongoing assignments found</AppText>
            </View>
          )}

          {/* Pending Assignments Section */}
          <AppText style={[styles.sectionTitle, { marginTop: Spacing.xl }]}>Pending Assignment</AppText>
          {assignments.filter(a => a.status === 'pending').length > 0 ? (
            assignments
              .filter(a => a.status === 'pending')
              .map((assignment) => (
                <AssignmentCard
                  key={assignment.id}
                  assignment={assignment}
                  showRejectButton={false}
                  onPress={() =>
                    (navigation as any).navigate('SurveyorDetail', {
                      grNo: assignment.grNo,
                      status: assignment.status,
                    })
                  }
                />
              ))
          ) : (
            <View style={styles.emptyContainer}>
              <AppText style={styles.emptyText}>No pending assignments found</AppText>
            </View>
          )}
        </>
      )}
    </ScrollView>
  </SafeView >
);
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.md,
    marginBottom: Spacing.xl,
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  avatar: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#F3F4F6',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    overflow: 'hidden',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
  welcomeText: {
    fontSize: FontSizes.sm,
    color: '#9CA3AF',
    fontFamily: Fonts.regular,
  },
  userName: {
    fontSize: FontSizes.base,
    fontFamily: Fonts.bold,
    color: '#111827',
    marginTop: 2,
  },
  notifBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  notifDot: {
    position: 'absolute',
    top: 10,
    right: 11,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.danger,
    borderWidth: 1.5,
    borderColor: Colors.white,
  },
  statsCard: {
    backgroundColor: '#EEF2FF',
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: '#C7D2FE',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  statsContent: {
    flex: 1,
  },
  statsTitle: {
    fontSize: FontSizes.sm,
    color: '#374151',
    fontFamily: Fonts.semiBold,
    marginBottom: 6,
  },
  statsCount: {
    fontSize: FontSizes.jumbo,
    fontFamily: Fonts.bold,
    color: '#1F2937',
    lineHeight: 50,
    marginBottom: 8,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  totalBadge: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: Radius.sm,
  },
  totalCountText: {
    color: '#EF4444',
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
  },
  totalLabel: {
    fontSize: FontSizes.sm,
    color: '#4B5563',
    fontFamily: Fonts.medium,
  },
  statsIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: FontSizes.lg,
    fontFamily: Fonts.bold,
    color: '#1F2937',
    marginBottom: Spacing.md,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 32,
    backgroundColor: '#F9FAFB',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
    marginBottom: Spacing.md,
  },
  emptyText: {
    color: '#9CA3AF',
    fontSize: FontSizes.sm,
    fontFamily: Fonts.medium,
  },
});
