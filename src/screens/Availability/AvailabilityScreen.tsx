import {
  AvailabilityTab,
  ProposeDateTab,
  DatePickerModal,
  QuickDateOption,
} from './components';
import dayjs from 'dayjs';
import { styles } from './styles';
import React, { useState, useMemo } from 'react';
import { RootStackParamList } from '../../types';
import { AppText } from '../../components/common';
import { View, TouchableOpacity } from 'react-native';
import { Header } from '../../components/common/Header';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/store';
import {
  toggleAvailabilityAction,
  setAvailabilityDatesAction,
  proposeVisitDateAction,
} from '../../store/actions/schedule';
import { SafeView } from '../../components/common/SafeView';
import { ScrollView } from '../../components/common/ScrollView';
import { CalendarDays, CalendarClock } from 'lucide-react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { showToast } from '../../store/actions/toast';

type Props = NativeStackScreenProps<RootStackParamList, 'Availability'>;
type ScreenTab = 'availability' | 'propose_date';

export const AvailabilityScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useDispatch<AppDispatch>();
  const availability = useSelector((state: RootState) => state.schedule.availability);

  // Tab State
  const [activeTab, setActiveTab] = useState<ScreenTab>('availability');

  // Tab 1: Availability / Leave States
  const [isUnavailable, setIsUnavailable] = useState(availability.isUnavailable);
  const [leaveStart, setLeaveStart] = useState(
    availability.startDate || dayjs().add(1, 'day').format('YYYY-MM-DD')
  );
  const [leaveEnd, setLeaveEnd] = useState(
    availability.endDate || dayjs().add(4, 'day').format('YYYY-MM-DD')
  );
  const [leaveNotes, setLeaveNotes] = useState(availability.notes || '');

  // Tab 2: Propose Visit Date States
  const [targetClaimId] = useState('IN98-FRPS-2608-0136');
  const [proposedDate, setProposedDate] = useState(
    dayjs().add(2, 'day').format('YYYY-MM-DD')
  );
  const [selectedSlot, setSelectedSlot] = useState('morning');
  const [reason, setReason] = useState(
    'Flexible scheduling due to client availability'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [customDateModalVisible, setCustomDateModalVisible] = useState(false);

  // Quick Date presets
  const quickDates: QuickDateOption[] = useMemo(() => {
    return [
      {
        label: 'Tomorrow',
        dateStr: dayjs().add(1, 'day').format('YYYY-MM-DD'),
      },
      {
        label: 'In 2 Days',
        dateStr: dayjs().add(2, 'day').format('YYYY-MM-DD'),
      },
      {
        label: 'In 3 Days',
        dateStr: dayjs().add(3, 'day').format('YYYY-MM-DD'),
      },
      {
        label: 'Next Week',
        dateStr: dayjs().add(7, 'day').format('YYYY-MM-DD'),
      },
    ];
  }, []);

  const handleToggleUnavailable = (value: boolean) => {
    setIsUnavailable(value);
    dispatch(toggleAvailabilityAction(value));
    showToast(
      value
        ? 'Surveyor marked as Unavailable'
        : 'Surveyor marked as Active & Available'
    );
  };

  const handleSaveAvailabilityWindow = () => {
    dispatch(setAvailabilityDatesAction(leaveStart, leaveEnd));
    showToast('Availability window saved successfully');
  };

  const handleQuickPresetLeave = (daysAhead: number) => {
    const start = dayjs().add(1, 'day').format('YYYY-MM-DD');
    const end = dayjs().add(daysAhead, 'day').format('YYYY-MM-DD');
    setLeaveStart(start);
    setLeaveEnd(end);
    dispatch(setAvailabilityDatesAction(start, end));
    showToast(`Leave window set: ${daysAhead} days`);
  };

  const handleSubmitProposal = async () => {
    if (!proposedDate.trim()) {
      showToast('Required', 'Please select a proposed visit date', 'error');
      return;
    }

    setIsSubmitting(true);
    await dispatch(proposeVisitDateAction({
      claimId: targetClaimId,
      proposedDate,
      reason,
    }));
    setIsSubmitting(false);

    showToast(
      'Proposal Submitted',
      `Visit date proposal for ${dayjs(proposedDate).format('D MMM YYYY')} sent to Branch Admin.`,
      'success'
    );
    navigation.goBack();
  };

  return (
    <SafeView hideTop style={styles.container}>
      {/* ── 1. Top Header ─────────────────────────────────────── */}
      <Header
        statusBarHidden
        title="Availability & Propose Date"
        onBack={() => navigation.goBack()}
      />

      {/* ── 2. Segmented Mode Switcher ─────────────────────────── */}
      <View style={styles.segmentedTabBar}>
        <TouchableOpacity
          style={[
            styles.segmentBtn,
            activeTab === 'availability' && styles.segmentBtnActive,
          ]}
          onPress={() => setActiveTab('availability')}
          activeOpacity={0.7}
        >
          <CalendarDays
            size={16}
            color={activeTab === 'availability' ? '#FFFFFF' : '#64748B'}
            strokeWidth={2.3}
          />
          <AppText
            style={[
              styles.segmentBtnText,
              activeTab === 'availability' && styles.segmentBtnTextActive,
            ]}
          >
            My Availability
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.segmentBtn,
            activeTab === 'propose_date' && styles.segmentBtnActive,
          ]}
          onPress={() => setActiveTab('propose_date')}
          activeOpacity={0.7}
        >
          <CalendarClock
            size={16}
            color={activeTab === 'propose_date' ? '#FFFFFF' : '#64748B'}
            strokeWidth={2.3}
          />
          <AppText
            style={[
              styles.segmentBtnText,
              activeTab === 'propose_date' && styles.segmentBtnTextActive,
            ]}
          >
            Propose Date
          </AppText>
        </TouchableOpacity>
      </View>

      {/* ── 3. Scrollable Tab Content ──────────────────────────── */}
      <ScrollView
        useThemeBackground={false}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeTab === 'availability' ? (
          <AvailabilityTab
            isUnavailable={isUnavailable}
            leaveStart={leaveStart}
            leaveEnd={leaveEnd}
            leaveNotes={leaveNotes}
            onToggleUnavailable={handleToggleUnavailable}
            onSelectQuickPresetLeave={handleQuickPresetLeave}
            onOpenDatePicker={() => setCustomDateModalVisible(true)}
            onChangeNotes={setLeaveNotes}
            onSaveWindow={handleSaveAvailabilityWindow}
          />
        ) : (
          <ProposeDateTab
            targetClaimId={targetClaimId}
            proposedDate={proposedDate}
            quickDates={quickDates}
            selectedSlot={selectedSlot}
            reason={reason}
            isSubmitting={isSubmitting}
            onSelectQuickDate={(dt) => setProposedDate(dt)}
            onOpenCustomDatePicker={() => setCustomDateModalVisible(true)}
            onSelectSlot={(slotId) => setSelectedSlot(slotId)}
            onSelectPresetReason={(preset) => setReason(preset)}
            onChangeReason={(val) => setReason(val)}
            onSubmitProposal={handleSubmitProposal}
          />
        )}

        <View style={{ height: 30 }} />
      </ScrollView>

      {/* ── 4. Interactive Date Picker Modal Sheet ──────────────── */}
      <DatePickerModal
        visible={customDateModalVisible}
        selectedDate={activeTab === 'propose_date' ? proposedDate : leaveEnd}
        onClose={() => setCustomDateModalVisible(false)}
        onSelectDate={(target) => {
          if (activeTab === 'propose_date') {
            setProposedDate(target);
          } else {
            setLeaveEnd(target);
          }
          setCustomDateModalVisible(false);
          showToast(`Selected: ${dayjs(target).format('D MMM YYYY')}`);
        }}
      />
    </SafeView>
  );
};

export default AvailabilityScreen;
