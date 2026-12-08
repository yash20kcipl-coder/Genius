import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import dayjs from 'dayjs';
import {
  FileText,
  Calendar,
  CalendarDays,
  ChevronRight,
  Clock,
  Sparkles,
  ShieldCheck,
  Send,
} from 'lucide-react-native';
import { Colors } from '../../../theme';
import { styles } from '../styles';
import { AppText, AppTextInput } from '../../../components/common';

export const REASON_PRESETS = [
  'Client Requested Reschedule',
  'Severe Weather / Route Blocked',
  'Awaiting Repair Estimate',
  'Travel / Route Conflict',
  'Insured Away / Hospitalized',
];

export const TIME_SLOTS = [
  { id: 'morning', label: 'Morning', time: '09:00 AM – 12:00 PM' },
  { id: 'afternoon', label: 'Afternoon', time: '01:00 PM – 04:00 PM' },
  { id: 'evening', label: 'Evening', time: '04:00 PM – 07:00 PM' },
];

export interface QuickDateOption {
  label: string;
  dateStr: string;
}

interface Props {
  targetClaimId: string;
  proposedDate: string;
  quickDates: QuickDateOption[];
  selectedSlot: string;
  reason: string;
  isSubmitting: boolean;
  onSelectQuickDate: (dateStr: string) => void;
  onOpenCustomDatePicker: () => void;
  onSelectSlot: (slotId: string) => void;
  onSelectPresetReason: (preset: string) => void;
  onChangeReason: (reason: string) => void;
  onSubmitProposal: () => void;
}

export const ProposeDateTab: React.FC<Props> = ({
  targetClaimId,
  proposedDate,
  quickDates,
  selectedSlot,
  reason,
  isSubmitting,
  onSelectQuickDate,
  onOpenCustomDatePicker,
  onSelectSlot,
  onSelectPresetReason,
  onChangeReason,
  onSubmitProposal,
}) => {
  return (
    <View style={styles.tabContentGroup}>
      {/* Claim Context Card */}
      <View style={styles.card}>
        <View style={styles.claimContextRow}>
          <View style={styles.claimContextLeft}>
            <View style={styles.fileIconBox}>
              <FileText size={16} color={Colors.primary} strokeWidth={2.3} />
            </View>
            <View>
              <AppText style={styles.claimContextLabel}>APPOINTMENT CONTEXT</AppText>
              <AppText style={styles.claimContextId}>{targetClaimId}</AppText>
            </View>
          </View>
          <View style={styles.claimContextBadge}>
            <AppText style={styles.claimContextBadgeText}>Motor Claim</AppText>
          </View>
        </View>

        <View style={styles.claimContextMetaRow}>
          <AppText style={styles.claimMetaText}>
            Insured Customer:{' '}
            <AppText style={styles.claimMetaHighlight}>Rajesh Sharma</AppText>
          </AppText>
          <AppText style={styles.claimMetaDivider}>•</AppText>
          <AppText style={styles.claimMetaText}>
            Current Target:{' '}
            <AppText style={styles.claimMetaHighlight}>Today, 10:30 AM</AppText>
          </AppText>
        </View>
      </View>

      {/* Select Preferred Alternate Date Card */}
      <View style={styles.card}>
        <View style={styles.cardTitleRow}>
          <View style={styles.cardTitleIconBox}>
            <Calendar size={16} color={Colors.primary} strokeWidth={2.3} />
          </View>
          <AppText style={styles.cardTitle}>Preferred Alternate Date</AppText>
        </View>

        {/* Quick Date Pills */}
        <View style={styles.quickDatesGrid}>
          {quickDates.map((item) => {
            const isSelected = proposedDate === item.dateStr;
            return (
              <TouchableOpacity
                key={item.dateStr}
                style={[
                  styles.quickDateBox,
                  isSelected && styles.quickDateBoxSelected,
                ]}
                onPress={() => onSelectQuickDate(item.dateStr)}
                activeOpacity={0.7}
              >
                <AppText
                  style={[
                    styles.quickDateBoxLabel,
                    isSelected && styles.quickDateBoxLabelSelected,
                  ]}
                >
                  {item.label}
                </AppText>
                <AppText
                  style={[
                    styles.quickDateBoxDate,
                    isSelected && styles.quickDateBoxDateSelected,
                  ]}
                >
                  {dayjs(item.dateStr).format('D MMM')}
                </AppText>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Custom Date Pick Trigger */}
        <TouchableOpacity
          style={styles.selectedDateBanner}
          onPress={onOpenCustomDatePicker}
          activeOpacity={0.7}
        >
          <View style={styles.selectedDateBannerLeft}>
            <CalendarDays size={18} color={Colors.primary} strokeWidth={2.3} />
            <View>
              <AppText style={styles.selectedDateBannerTitle}>
                {dayjs(proposedDate).format('dddd, D MMMM YYYY')}
              </AppText>
              <AppText style={styles.selectedDateBannerSubtitle}>
                Tap to pick any custom date from calendar
              </AppText>
            </View>
          </View>
          <ChevronRight size={16} color="#64748B" strokeWidth={2.4} />
        </TouchableOpacity>
      </View>

      {/* Preferred Time Window Card */}
      <View style={styles.card}>
        <View style={styles.cardTitleRow}>
          <View style={styles.cardTitleIconBox}>
            <Clock size={16} color={Colors.primary} strokeWidth={2.3} />
          </View>
          <AppText style={styles.cardTitle}>Preferred Time Window</AppText>
        </View>

        <View style={styles.timeSlotsRow}>
          {TIME_SLOTS.map((slot) => {
            const isSelected = selectedSlot === slot.id;
            return (
              <TouchableOpacity
                key={slot.id}
                style={[
                  styles.timeSlotCard,
                  isSelected && styles.timeSlotCardSelected,
                ]}
                onPress={() => onSelectSlot(slot.id)}
                activeOpacity={0.7}
              >
                <AppText
                  style={[
                    styles.timeSlotTitle,
                    isSelected && styles.timeSlotTitleSelected,
                  ]}
                >
                  {slot.label}
                </AppText>
                <AppText style={styles.timeSlotTime}>{slot.time}</AppText>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Reschedule Justification Card */}
      <View style={styles.card}>
        <View style={styles.cardTitleRow}>
          <View style={styles.cardTitleIconBox}>
            <Sparkles size={16} color={Colors.primary} strokeWidth={2.3} />
          </View>
          <AppText style={styles.cardTitle}>Reason for Reschedule Request</AppText>
        </View>

        {/* Reason Presets */}
        <View style={styles.chipRow}>
          {REASON_PRESETS.map((preset) => {
            const isSelected = reason === preset;
            return (
              <TouchableOpacity
                key={preset}
                style={[
                  styles.presetReasonChip,
                  isSelected && styles.presetReasonChipSelected,
                ]}
                onPress={() => onSelectPresetReason(preset)}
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

        {/* Custom Reason Text */}
        <AppTextInput
          style={styles.reasonTextArea}
          placeholder="State reason clearly for SLA auditing and customer care notification..."
          placeholderTextColor="#94A3B8"
          value={reason}
          onChangeText={onChangeReason}
          multiline
        />

        {/* Compliance / SLA Notice */}
        <View style={styles.auditNoticeRow}>
          <ShieldCheck size={14} color="#16A34A" strokeWidth={2.2} />
          <AppText style={styles.auditNoticeText}>
            Proposing an alternate date resets the customer SLA clock once approved
            by Dispatch Admin.
          </AppText>
        </View>

        {/* Submit Primary CTA */}
        <TouchableOpacity
          style={[
            styles.submitProposalPrimaryBtn,
            isSubmitting && styles.submitButtonDisabled,
          ]}
          onPress={onSubmitProposal}
          disabled={isSubmitting}
          activeOpacity={0.85}
        >
          <Send size={15} color="#FFFFFF" strokeWidth={2.4} />
          <AppText style={styles.submitProposalPrimaryBtnText}>
            {isSubmitting ? 'Submitting Proposal...' : 'Submit Date Proposal'}
          </AppText>
        </TouchableOpacity>
      </View>
    </View>
  );
};
