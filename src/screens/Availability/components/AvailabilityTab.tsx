import React from 'react';
import { View, Switch, TouchableOpacity } from 'react-native';
import dayjs from 'dayjs';
import {
  UserCheck,
  UserX,
  AlertCircle,
  CalendarDays,
  CalendarClock,
  Calendar,
  CheckCircle2,
  Info,
} from 'lucide-react-native';
import { Colors, Fonts } from '../../../theme';
import { styles } from '../styles';
import { AppText, AppTextInput } from '../../../components/common';

export const LEAVE_PRESETS = [
  'Annual / Personal Leave',
  'Medical / Sick Leave',
  'Vehicle Servicing & Maintenance',
  'Technical Certification / Training',
];

interface Props {
  isUnavailable: boolean;
  leaveStart: string;
  leaveEnd: string;
  leaveNotes: string;
  onToggleUnavailable: (val: boolean) => void;
  onSelectQuickPresetLeave: (days: number) => void;
  onOpenDatePicker: () => void;
  onChangeNotes: (notes: string) => void;
  onSaveWindow: () => void;
}

export const AvailabilityTab: React.FC<Props> = ({
  isUnavailable,
  leaveStart,
  leaveEnd,
  leaveNotes,
  onToggleUnavailable,
  onSelectQuickPresetLeave,
  onOpenDatePicker,
  onChangeNotes,
  onSaveWindow,
}) => {
  return (
    <View style={styles.tabContentGroup}>
      {/* Real-time Status Hero Card */}
      <View
        style={[
          styles.statusHeroCard,
          isUnavailable
            ? styles.statusHeroCardUnavailable
            : styles.statusHeroCardAvailable,
        ]}
      >
        <View style={styles.statusHeroHeader}>
          <View style={styles.statusHeroTitleGroup}>
            <View
              style={[
                styles.statusHeroIconBox,
                {
                  backgroundColor: isUnavailable ? '#FEE2E2' : '#DCFCE7',
                },
              ]}
            >
              {isUnavailable ? (
                <UserX size={20} color="#DC2626" strokeWidth={2.4} />
              ) : (
                <UserCheck size={20} color="#16A34A" strokeWidth={2.4} />
              )}
            </View>

            <View>
              <AppText style={styles.statusHeroTitle}>
                {isUnavailable
                  ? 'Currently Unavailable'
                  : 'Currently Available'}
              </AppText>
              <AppText style={styles.statusHeroSubtitle}>
                {isUnavailable
                  ? 'New survey allocations paused'
                  : 'Ready for active assignment dispatch'}
              </AppText>
            </View>
          </View>

          {/* Master Switch */}
          <Switch
            value={isUnavailable}
            onValueChange={onToggleUnavailable}
            trackColor={{ false: '#CBD5E1', true: Colors.primary }}
            thumbColor={Colors.white}
          />
        </View>

        {isUnavailable && (
          <View style={styles.activeLeaveNotice}>
            <AlertCircle size={14} color="#DC2626" strokeWidth={2.2} />
            <AppText style={styles.activeLeaveNoticeText}>
              Active Window:{' '}
              <AppText style={{ fontFamily: Fonts.bold }}>
                {dayjs(leaveStart).format('D MMM')} –{' '}
                {dayjs(leaveEnd).format('D MMM YYYY')}
              </AppText>
            </AppText>
          </View>
        )}
      </View>

      {/* Unavailability Window Card */}
      <View style={styles.card}>
        <View style={styles.cardTitleRow}>
          <View style={styles.cardTitleIconBox}>
            <CalendarDays size={16} color={Colors.primary} strokeWidth={2.3} />
          </View>
          <AppText style={styles.cardTitle}>Block Out Dates / Leave Window</AppText>
        </View>

        {/* Date Inputs */}
        <View style={styles.dateRangeGrid}>
          <View style={styles.dateBlock}>
            <AppText style={styles.dateBlockLabel}>FROM DATE</AppText>
            <TouchableOpacity
              style={styles.datePickerBtn}
              onPress={onOpenDatePicker}
              activeOpacity={0.7}
            >
              <Calendar size={14} color={Colors.primary} strokeWidth={2.2} />
              <AppText style={styles.datePickerBtnText}>
                {dayjs(leaveStart).format('D MMM YYYY')}
              </AppText>
            </TouchableOpacity>
          </View>

          <View style={styles.dateBlock}>
            <AppText style={styles.dateBlockLabel}>UNTIL DATE</AppText>
            <TouchableOpacity
              style={styles.datePickerBtn}
              onPress={onOpenDatePicker}
              activeOpacity={0.7}
            >
              <CalendarClock size={14} color={Colors.primary} strokeWidth={2.2} />
              <AppText style={styles.datePickerBtnText}>
                {dayjs(leaveEnd).format('D MMM YYYY')}
              </AppText>
            </TouchableOpacity>
          </View>
        </View>

        {/* Quick Duration Presets */}
        <AppText style={styles.sectionMiniLabel}>QUICK DURATION PRESETS</AppText>
        <View style={styles.chipRow}>
          <TouchableOpacity
            style={styles.quickPresetChip}
            onPress={() => onSelectQuickPresetLeave(1)}
            activeOpacity={0.7}
          >
            <AppText style={styles.quickPresetChipText}>1 Day (Tomorrow)</AppText>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickPresetChip}
            onPress={() => onSelectQuickPresetLeave(3)}
            activeOpacity={0.7}
          >
            <AppText style={styles.quickPresetChipText}>3 Days</AppText>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.quickPresetChip}
            onPress={() => onSelectQuickPresetLeave(7)}
            activeOpacity={0.7}
          >
            <AppText style={styles.quickPresetChipText}>1 Week</AppText>
          </TouchableOpacity>
        </View>

        {/* Primary Reason Presets */}
        <AppText style={styles.sectionMiniLabel}>PRIMARY REASON</AppText>
        <View style={styles.chipRow}>
          {LEAVE_PRESETS.map((preset) => {
            const isSelected = leaveNotes === preset;
            return (
              <TouchableOpacity
                key={preset}
                style={[
                  styles.presetReasonChip,
                  isSelected && styles.presetReasonChipSelected,
                ]}
                onPress={() => onChangeNotes(preset)}
                activeOpacity={0.7}
              >
                <AppText
                  style={[
                    styles.presetReasonChipText,
                    isSelected && styles.presetReasonChipTextSelected,
                  ]}
                >
                  {preset}
                </AppText>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Specific Remarks */}
        <AppText style={styles.sectionMiniLabel}>ADDITIONAL REMARKS / HANDOVER NOTE</AppText>
        <AppTextInput
          style={styles.notesTextInput}
          placeholder="Brief reason or emergency contact details for branch dispatcher..."
          placeholderTextColor="#94A3B8"
          value={leaveNotes}
          onChangeText={onChangeNotes}
          multiline
        />

        <TouchableOpacity
          style={styles.saveAvailabilityBtn}
          onPress={onSaveWindow}
          activeOpacity={0.8}
        >
          <CheckCircle2 size={16} color="#FFFFFF" strokeWidth={2.4} />
          <AppText style={styles.saveAvailabilityBtnText}>
            Save Window Preferences
          </AppText>
        </TouchableOpacity>
      </View>

      {/* Branch Admin Coverage Notice */}
      <View style={styles.infoCalloutCard}>
        <Info size={16} color={Colors.primary} strokeWidth={2.3} />
        <View style={styles.infoCalloutTextGroup}>
          <AppText style={styles.infoCalloutTitle}>
            Automated Cluster Coverage
          </AppText>
          <AppText style={styles.infoCalloutBody}>
            When marked unavailable, new claims assigned to your cluster will
            be automatically routed to backup surveyors to maintain SLA
            commitments.
          </AppText>
        </View>
      </View>
    </View>
  );
};
