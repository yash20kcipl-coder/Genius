import React from 'react';
import { View, TouchableOpacity } from 'react-native';
import { ShieldCheck, ChevronRight, AlertTriangle } from 'lucide-react-native';
import { VisitStatus } from '../../../types/schedule';
import { Colors } from '../../../theme';
import { getStatusBadge } from '../../Schedule/components/ScheduleVisitCard';
import { getStatusDotColor } from '../../Schedule/styles';
import { styles } from '../styles';
import { AppText, SectionCard } from '../../../components/common';

interface Props {
  currentStatus: VisitStatus;
  slaUrgencyHours?: number;
  onOpenStatusModal: () => void;
}

export const StatusSlaCard: React.FC<Props> = ({
  currentStatus,
  slaUrgencyHours,
  onOpenStatusModal,
}) => {
  const statusBadge = getStatusBadge(currentStatus);
  const statusColor = getStatusDotColor(currentStatus);

  return (
    <SectionCard>
      <View style={styles.sectionTitleRow}>
        <View style={styles.sectionTitleIconBox}>
          <ShieldCheck size={15} color={Colors.primary} strokeWidth={2.3} />
        </View>
        <AppText style={styles.sectionTitle}>Status & SLA Urgency</AppText>
      </View>

      <View style={styles.statusRowContainer}>
        <View>
          <AppText style={styles.statusSubLabel}>Current Inspection Status</AppText>
          <AppText style={styles.statusSubDesc}>Tap to update live workflow</AppText>
        </View>

        <TouchableOpacity
          style={[
            styles.statusSelectorBtn,
            { backgroundColor: statusBadge.bg, borderColor: statusBadge.border },
          ]}
          onPress={onOpenStatusModal}
          activeOpacity={0.7}
        >
          <View style={[styles.statusDotLive, { backgroundColor: statusColor }]} />
          <AppText style={[styles.statusSelectorText, { color: statusBadge.text }]}>
            {statusBadge.label}
          </AppText>
          <ChevronRight size={14} color={statusBadge.text} strokeWidth={2.4} />
        </TouchableOpacity>
      </View>

      {/* SLA Alert Callout */}
      {currentStatus === 'at_risk' && (
        <View style={[styles.slaNoticeCard, styles.slaAtRiskNotice]}>
          <AlertTriangle size={16} color="#D97706" strokeWidth={2.2} />
          <View style={styles.slaNoticeTextGroup}>
            <AppText style={[styles.slaNoticeTitle, { color: '#B45309' }]}>
              Approaching SLA Target
            </AppText>
            <AppText style={styles.slaNoticeBody}>
              {slaUrgencyHours !== undefined
                ? `Only ${slaUrgencyHours}h remaining to commence survey inspection before deadline violation.`
                : 'Survey is approaching SLA deadline. Prioritize arrival.'}
            </AppText>
          </View>
        </View>
      )}

      {currentStatus === 'overdue' && (
        <View style={[styles.slaNoticeCard, styles.slaOverdueNotice]}>
          <AlertTriangle size={16} color="#DC2626" strokeWidth={2.2} />
          <View style={styles.slaNoticeTextGroup}>
            <AppText style={[styles.slaNoticeTitle, { color: '#B91C1C' }]}>
              SLA Window Breached
            </AppText>
            <AppText style={styles.slaNoticeBody}>
              Immediate on-site presence or customer update required by regional branch.
            </AppText>
          </View>
        </View>
      )}
    </SectionCard>
  );
};
