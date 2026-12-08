import { View, TouchableOpacity, Modal, useWindowDimensions } from 'react-native';
import dayjs from 'dayjs';
import { pendingStyles } from './styles';
import { TabView, Route } from 'react-native-tab-view';
import { useToastStore } from '../../store/toastStore';
import { TabBar } from '../../components/common/TabBar';
import { Header } from '../../components/common/Header';
import { Clock, CheckCircle2 } from 'lucide-react-native';
import { SafeView } from '../../components/common/SafeView';
import { getSurveyRequests } from '../../services/apiService';
import { useAuthStore, useAssignmentStore } from '../../store';
import { MdFlatList } from '../../components/common/MdFlatList';
import React, { useState, useEffect, useCallback } from 'react';
import { RootStackParamList, AssignmentStatus } from '../../types';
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
  const {
    statusEnumMap,
    fetchStatusEnums,
    fetchProjectSettings,
    acceptAssignment,
    rejectAssignment,
  } = useAssignmentStore();
  const userId = useAuthStore((s) => s.userId);
  const [loading, setLoading] = useState(true);
  const showToast = useToastStore((s) => s.show);
  const [awaitingItems, setAwaitingItems] = useState<PendingItem[]>([]);
  const [acceptedItems, setAcceptedItems] = useState<PendingItem[]>([]);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [routes] = useState<Route[]>(TAB_ROUTES);

  // Decline Modal State
  const [declineModalVisible, setDeclineModalVisible] = useState(false);
  const [selectedReason, setSelectedReason] = useState<string>(DECLINE_REASONS[0]);
  const [selectedDeclineItem, setSelectedDeclineItem] = useState<PendingItem | null>(null);

  const loadApiAssignments = useCallback(async () => {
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
      const acceptedId = enumMap['Accepted'] || 5;

      const [pendingRes, acceptedRes] = await Promise.all([
        getSurveyRequests(userId, pendingId),
        getSurveyRequests(userId, acceptedId),
      ]);

      const mapResponse = (raw: any[], status: 'pending' | 'accepted'): PendingItem[] => {
        if (!Array.isArray(raw)) return [];
        return raw.map((item: any, idx: number) => {
          const assignedTime = item.assignedDate ? dayjs(item.assignedDate) : dayjs();
          const deadline = assignedTime.add(2, 'day').format('D MMM YYYY, h:mm A');

          return {
            id: String(item.claimSurveyorInvestigatorId || item.claimId || idx),
            claimSurveyorInvestigatorId: item.claimSurveyorInvestigatorId || item.claimId,
            claimNo: item.grno || `IN98-CLM-${item.claimId || idx}`,
            lob: item.lobName || 'General',
            insurer: item.customerOfficeName || 'Insurance Company',
            insuredName: item.insuredOfficeName || item.claimSitePersonName || 'Insured Client',
            deadlineText: `Accept / Decline by ${deadline}`,
            status,
          };
        });
      };

      const pendingList = (pendingRes && pendingRes.status && Array.isArray(pendingRes.data))
        ? mapResponse(pendingRes.data, 'pending')
        : [];

      const acceptedList = (acceptedRes && acceptedRes.status && Array.isArray(acceptedRes.data))
        ? mapResponse(acceptedRes.data, 'accepted')
        : [];

      setAwaitingItems(pendingList);
      setAcceptedItems(acceptedList);
    } catch (err) {
      console.error('Failed to load pending assignments from API:', err);
    } finally {
      setLoading(false);
    }
  }, [userId, statusEnumMap, fetchStatusEnums, fetchProjectSettings]);

  useEffect(() => {
    loadApiAssignments();
  }, [loadApiAssignments]);

  const handleAccept = async (item: PendingItem) => {
    if (!userId) return;
    setActionLoadingId(item.id);
    try {
      const ok = await acceptAssignment(userId, item.claimSurveyorInvestigatorId);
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
    if (!userId || !selectedDeclineItem) return;
    setActionLoadingId(selectedDeclineItem.id);
    setDeclineModalVisible(false);
    try {
      const ok = await rejectAssignment(
        userId,
        selectedDeclineItem.claimSurveyorInvestigatorId,
        selectedReason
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
