import {
  makePhoneCall,
  sendSMS,
  openMapLocation,
  startNavigation,
} from '../../utils';
import {
  InspectionOverviewHeroCard,
  InsuredContactCard,
  LossLocationCard,
  StatusSlaCard,
  CoSurveyorsCard,
  AdminInstructionsCard,
  BottomActionDock,
  StatusSelectionModal,
  OptionsMenuModal,
} from './components';
import { styles } from './styles';
import React, { useState } from 'react';
import { RootStackParamList } from '../../types';
import { MoreVertical } from 'lucide-react-native';
import { VisitStatus } from '../../types/schedule';
import { showToast } from '../../store/actions/toast';
import { View, TouchableOpacity } from 'react-native';
import { Header } from '../../components/common/Header';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/store';
import { SafeView } from '../../components/common/SafeView';
import { SCHEDULE_MOCK_VISITS } from '../Schedule/mockData';
import { ScrollView } from '../../components/common/ScrollView';
import { updateVisitStatusAction } from '../../store/actions/schedule';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

type Props = NativeStackScreenProps<RootStackParamList, 'ScheduleVisitDetail'> | NativeStackScreenProps<RootStackParamList, 'VisitDetail'>;

export const VisitDetailScreen = ({ navigation, route }: Props) => {
  const dispatch = useDispatch<AppDispatch>();
  const visitId = route.params?.visitId;
  const visits = useSelector((state: RootState) => state.schedule.visits);

  // Match by id or claimId, or fallback to mock visits
  const foundVisit = visits.find((v) => v.id === visitId || v.claimId === visitId);
  const fallbackTemplate =
    SCHEDULE_MOCK_VISITS.find((v) => v.id === visitId || v.claimId === visitId) ||
    SCHEDULE_MOCK_VISITS[0];

  const visit = foundVisit || {
    ...fallbackTemplate,
    id: visitId || fallbackTemplate.id,
    claimId: visitId || fallbackTemplate.claimId,
  };

  const [currentStatus, setCurrentStatus] = useState<VisitStatus>(
    visit.status || 'on_time'
  );
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);

  const handleCall = (phoneNumber?: string) => {
    makePhoneCall(phoneNumber || visit.insuredPhone);
  };

  const handleSendSMS = (phoneNumber?: string) => {
    sendSMS(phoneNumber || visit.insuredPhone);
  };

  const handleOpenMap = () => {
    openMapLocation(visit.lossLocation, visit.insuredName);
  };

  const handleStartNavigation = () => {
    startNavigation(visit.lossLocation, visit.insuredName || 'Survey Site');
  };

  const handleSelectStatus = (newStatus: VisitStatus) => {
    setCurrentStatus(newStatus);
    dispatch(updateVisitStatusAction(visit.id, newStatus));
    setStatusModalVisible(false);
    showToast(`Visit status updated to ${newStatus.replace('_', ' ').toUpperCase()}`);
  };

  return (
    <SafeView hideTop style={styles.container}>
      {/* ── 1. Top Header ─────────────────────────────────────── */}
      <Header
        statusBarHidden
        title="Visit Details"
        onBack={() => navigation.goBack()}
        rightComponent={
          <TouchableOpacity
            style={styles.headerIconButton}
            onPress={() => setOptionsModalVisible(true)}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <MoreVertical size={20} color="#FFFFFF" strokeWidth={2.2} />
          </TouchableOpacity>
        }
      />

      {/* ── 2. Scrollable Body ─────────────────────────────────── */}
      <ScrollView
        useThemeBackground={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* A. Inspection Overview Hero Card */}
        <InspectionOverviewHeroCard visit={visit} />

        {/* B. Insured Contact Card */}
        <InsuredContactCard
          visit={visit}
          onCall={handleCall}
          onSendSMS={handleSendSMS}
        />

        {/* C. Loss Location & Navigation Hub */}
        <LossLocationCard
          visit={visit}
          onOpenMap={handleOpenMap}
          onStartNavigation={handleStartNavigation}
        />

        {/* D. Status & SLA Urgency Card */}
        <StatusSlaCard
          currentStatus={currentStatus}
          slaUrgencyHours={(visit as any).slaUrgencyHours}
          onOpenStatusModal={() => setStatusModalVisible(true)}
        />

        {/* E. Co-Surveyors Section */}
        <CoSurveyorsCard
          coSurveyors={visit.coSurveyors}
          onCall={handleCall}
        />

        {/* F. Branch Admin Instructions */}
        <AdminInstructionsCard instructions={visit.adminInstructions} />

        {/* Space for sticky action dock */}
        <View style={{ height: 80 }} />
      </ScrollView>

      {/* ── 3. Sticky Bottom Action Dock ───────────────────────── */}
      <BottomActionDock
        onProposeDate={() => navigation.navigate('Availability')}
        onStartSurvey={() => {
          navigation.navigate('SurveyorDetailMock', {
            grNo: visit.claimId,
            status: 'in_progress',
          });
        }}
      />

      {/* ── 4. Status Selection Modal Sheet ────────────────────── */}
      <StatusSelectionModal
        visible={statusModalVisible}
        currentStatus={currentStatus}
        onClose={() => setStatusModalVisible(false)}
        onSelectStatus={handleSelectStatus}
      />

      {/* ── 5. Options Menu Modal ───────────────────────────────── */}
      <OptionsMenuModal
        visible={optionsModalVisible}
        onClose={() => setOptionsModalVisible(false)}
        onProposeDate={() => navigation.navigate('Availability')}
        onMarkCompleted={() => handleSelectStatus('completed')}
        onCallInsured={handleCall}
        onLogExpense={() => {
          navigation.navigate('LogExpense', {
            claimId: visit.claimId,
            visitId: visit.id,
          });
        }}
      />
    </SafeView>
  );
};

export default VisitDetailScreen;
