import { View, TouchableOpacity, Modal, useWindowDimensions } from 'react-native';
import dayjs from 'dayjs';
import { pendingStyles } from './styles';
import { TabView, Route } from 'react-native-tab-view';
import { showToast } from '../../store/actions/toast';
import { TabBar } from '../../components/common/TabBar';
import { Header } from '../../components/common/Header';
import { Clock, CheckCircle2 } from 'lucide-react-native';
import { SafeView } from '../../components/common/SafeView';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store/store';
import {
  fetchProjectSettingsAction,
  fetchSurveyRequestsAction,
  acceptAssignmentAction,
  rejectAssignmentAction,
} from '../../store/actions/assignment';
import { MdFlatList } from '../../components/common/MdFlatList';
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { RootStackParamList } from '../../types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PendingAssignmentCard } from './components/PendingAssignmentCard';
import { PendingAssignmentCardSkeleton } from './components/PendingAssignmentCardSkeleton';
import { AppText } from '../../components/common';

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

const DECLINE_REASONS = [
  'Outside Assigned Territory',
  'Schedule Conflict / Unavailable',
  'Over Capacity / Heavy Workload',
  'Technical / Vehicle Issue',
  'Other',
];

const TAB_ROUTES: Route[] = [
  { key: 'awaiting', title: 'Awaiting Action' },
  { key: 'accepted', title: 'Accepted' },
];

export const PendingAssignmentsScreen: React.FC<Props> = ({ navigation }) => {
  const layout = useWindowDimensions();
  const dispatch = useDispatch<AppDispatch>();
  const { assignments, statusEnumMap } = useSelector((state: RootState) => state.assignment);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [routes] = useState<Route[]>(TAB_ROUTES);

  // Decline Modal State
  const [declineModalVisible, setDeclineModalVisible] = useState(false);
  const [selectedReason, setSelectedReason] = useState<string>(DECLINE_REASONS[0]);
  const [selectedDeclineItem, setSelectedDeclineItem] = useState<PendingItem | null>(null);

  const loadApiAssignments = useCallback(async () => {
    if (!(globalThis as any).userId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      await dispatch(fetchProjectSettingsAction((globalThis as any).userId));
      const pendingId = statusEnumMap['Appoinment Sent'] || 1;
      const acceptedId = statusEnumMap.Accepted || 5;
      await dispatch(fetchSurveyRequestsAction((globalThis as any).userId, [pendingId, acceptedId]));
    } catch (err) {
      console.error('Failed to load pending assignments from API:', err);
    } finally {
      setLoading(false);
    }
  }, [dispatch, statusEnumMap]);

  useEffect(() => {
    loadApiAssignments();
  }, [loadApiAssignments]);

  const { awaitingItems, acceptedItems } = useMemo(() => {
    const mapItem = (item: typeof assignments[number], status: 'pending' | 'accepted'): PendingItem => {
      const assignedTime = item.rawAssignedDate ? dayjs(item.rawAssignedDate) : dayjs();
      const deadline = assignedTime.add(2, 'day').format('D MMM YYYY, h:mm A');

      return {
        id: item.id,
        claimSurveyorInvestigatorId: Number(item.id) || item.claimId || 0,
        claimNo: item.grNo || `IN98-CLM-${item.claimId || item.id}`,
        lob: item.type || 'General',
        insurer: item.description?.replace(/^Customer:\s*/i, '') || 'Insurance Company',
        insuredName: item.insuredName || item.contactName || 'Insured Client',
        deadlineText: `Accept / Decline by ${deadline}`,
        status,
      };
    };

    return {
      awaitingItems: assignments
        .filter((a) => a.status === 'pending')
        .map((a) => mapItem(a, 'pending')),
      acceptedItems: assignments
        .filter((a) => a.status === 'accepted')
        .map((a) => mapItem(a, 'accepted')),
    };
  }, [assignments]);

  const handleAccept = async (item: PendingItem) => {
    if (!(globalThis as any).userId) return;
    setActionLoadingId(item.id);
    try {
      const ok = await dispatch(acceptAssignmentAction((globalThis as any).userId, item.claimSurveyorInvestigatorId));
      if (ok) {
        showToast('Assignment accepted successfully!');
        await loadApiAssignments();
      } else {
        showToast('Could not accept assignment. Please try again.');
      }
    } catch (err) {
      console.error('Error accepting assignment:', err);
      showToast('Error accepting assignment');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleOpenDecline = (item: PendingItem) => {
    setSelectedDeclineItem(item);
    setSelectedReason(DECLINE_REASONS[0]);
    setDeclineModalVisible(true);
  };

  const handleConfirmDecline = async () => {
    if (!(globalThis as any).userId || !selectedDeclineItem) return;
    setActionLoadingId(selectedDeclineItem.id);
    setDeclineModalVisible(false);
    try {
      const ok = await dispatch(
        rejectAssignmentAction(
          (globalThis as any).userId,
          selectedDeclineItem.claimSurveyorInvestigatorId,
          selectedReason
        )
      );
      if (ok) {
        showToast('Assignment declined.');
        await loadApiAssignments();
      } else {
        showToast('Could not decline assignment.');
      }
    } catch (err) {
      console.error('Error declining assignment:', err);
      showToast('Error declining assignment');
    } finally {
      setActionLoadingId(null);
      setSelectedDeclineItem(null);
    }
  };

  const renderAssignmentCard = useCallback(
    ({ item }: { item: PendingItem }) => (
      <PendingAssignmentCard
        item={item}
        isItemLoading={actionLoadingId === item.id}
        onAccept={handleAccept}
        onDecline={handleOpenDecline}
        onViewDetail={(it) =>
          navigation.navigate('ScheduleVisitDetail', {
            visitId: it.claimNo,
          })
        }
      />
    ),
    [actionLoadingId, handleAccept, handleOpenDecline, navigation]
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
            <MdFlatList<PendingItem>
              data={awaitingItems}
              isLoading={loading}
              refresh={loadApiAssignments}
              keyExtractor={(item) => `awaiting-${item.id}`}
              renderItem={renderAssignmentCard}
              contentContainerStyle={pendingStyles.scrollContent}
              renderSkeleton={() => <PendingAssignmentCardSkeleton />}
              ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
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
            <MdFlatList<PendingItem>
              data={acceptedItems}
              isLoading={loading}
              refresh={loadApiAssignments}
              keyExtractor={(item) => `accepted-${item.id}`}
              renderItem={renderAssignmentCard}
              contentContainerStyle={pendingStyles.scrollContent}
              renderSkeleton={() => <PendingAssignmentCardSkeleton />}
              ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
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

      {/* Decline Reason Selection Modal */}
      <Modal
        visible={declineModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setDeclineModalVisible(false)}
      >
        <TouchableOpacity
          style={pendingStyles.modalBackdrop}
          activeOpacity={1}
          onPress={() => setDeclineModalVisible(false)}
        >
          <TouchableOpacity activeOpacity={1} style={pendingStyles.modalContent}>
            <AppText style={pendingStyles.modalTitle}>Decline Assignment</AppText>
            <AppText style={pendingStyles.modalSubtitle}>
              Please select a reason for declining claim {selectedDeclineItem?.claimNo}:
            </AppText>

            {DECLINE_REASONS.map((reason) => {
              const isSelected = selectedReason === reason;
              return (
                <TouchableOpacity
                  key={reason}
                  style={[
                    pendingStyles.reasonOption,
                    isSelected && pendingStyles.reasonOptionSelected,
                  ]}
                  onPress={() => setSelectedReason(reason)}
                  activeOpacity={0.7}
                >
                  <AppText
                    style={[
                      pendingStyles.reasonOptionText,
                      isSelected && pendingStyles.reasonOptionTextSelected,
                    ]}
                  >
                    {reason}
                  </AppText>
                </TouchableOpacity>
              );
            })}

            <View style={pendingStyles.modalActionRow}>
              <TouchableOpacity
                style={pendingStyles.modalCancelButton}
                onPress={() => setDeclineModalVisible(false)}
                activeOpacity={0.7}
              >
                <AppText style={pendingStyles.modalCancelText}>Cancel</AppText>
              </TouchableOpacity>

              <TouchableOpacity
                style={pendingStyles.modalConfirmDeclineButton}
                onPress={handleConfirmDecline}
                activeOpacity={0.8}
              >
                <AppText style={pendingStyles.modalConfirmDeclineText}>Confirm Decline</AppText>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </SafeView>
  );
};
