import React from 'react';
import { View } from 'react-native';
import dayjs from 'dayjs';
import { Building2, Calendar, Clock, Compass } from 'lucide-react-native';
import { VisitItem } from '../../../types/schedule';
import { Colors, getAccentBorder } from '../../../theme';
import { renderLobIcon, getLobBadge } from '../../Schedule/components/ScheduleVisitCard';
import { styles } from '../styles';
import { AppText } from '../../../components/common';

interface Props {
  visit: VisitItem;
}

export const InspectionOverviewHeroCard: React.FC<Props> = ({ visit }) => {
  const lobStyle = getLobBadge(visit.lob);

  return (
    <View style={[styles.heroCard, getAccentBorder(lobStyle.accent)]}>
      <View style={styles.heroCardInner}>
        {/* Top Row: Claim ID & LOB Badge */}
        <View style={styles.heroTopRow}>
          <View style={styles.claimIdGroup}>
            <AppText style={styles.claimIdLabel}>CLAIM REFERENCE</AppText>
            <AppText style={styles.claimIdValue}>{visit.claimId}</AppText>
          </View>

          <View
            style={[
              styles.lobPill,
              { backgroundColor: lobStyle.bg, borderColor: lobStyle.border },
            ]}
          >
            {renderLobIcon(visit.lob, lobStyle.text)}
            <AppText style={[styles.lobPillText, { color: lobStyle.text }]}>
              {visit.lob}
            </AppText>
          </View>
        </View>

        {/* Insurer Info */}
        <View style={styles.insurerRow}>
          <View style={styles.insurerIconBox}>
            <Building2 size={14} color="#64748B" strokeWidth={2.2} />
          </View>
          <AppText style={styles.insurerText}>{visit.insuranceCompany}</AppText>
        </View>

        {/* Date, Time & Distance Strip */}
        <View style={styles.scheduleInfoStrip}>
          <View style={styles.scheduleItem}>
            <Calendar size={14} color={Colors.primary} strokeWidth={2.2} />
            <AppText style={styles.scheduleText}>
              {dayjs(visit.date).format('ddd, D MMM YYYY')}
            </AppText>
          </View>

          <View style={styles.scheduleDivider} />

          <View style={styles.scheduleItem}>
            <Clock size={14} color={Colors.primary} strokeWidth={2.2} />
            <AppText style={styles.scheduleText}>
              {visit.time}
              {visit.endTime ? ` – ${visit.endTime}` : ''}
            </AppText>
          </View>

          <View style={styles.scheduleDivider} />

          <View style={styles.scheduleItem}>
            <Compass size={14} color="#0D9488" strokeWidth={2.2} />
            <AppText style={[styles.scheduleText, { color: '#0F766E' }]}>
              {visit.distance}
            </AppText>
          </View>
        </View>
      </View>
    </View>
  );
};
