import React from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import {
  Calendar,
  ChevronRight,
  Clock,
  MapPin,
} from 'lucide-react-native';
import { Assignment } from '../../types';
import { Colors, Fonts, FontSizes, Radius } from '../../theme';
import { AppText } from './AppText';

interface Props {
  assignment: Assignment;
  onPress: () => void;
  showRejectButton?: boolean;
}

export default function AssignmentCard({ assignment, onPress }: Props) {
  const isAccepted = assignment.status === 'accepted';
  const isCompleted = assignment.status === 'completed' || Boolean(assignment.completedDateTime);
  const isInProgress = Boolean(assignment.startDateTime && !assignment.completedDateTime) || assignment.status === 'in_progress';
  const isPending = !isCompleted && !isInProgress && !isAccepted;
  const lobLabel = (assignment.type || '').trim().toUpperCase();
  const titleText = assignment.description?.replace(/^Customer:\s*/i, '')?.trim() || assignment.insuredName?.trim() || '';
  const cleanLocation = (assignment.location || '').split(',').map((part) => part.trim()).filter(Boolean).join(', ');
  const formattedDate = (assignment.date || '').replace(/\s*\|\s*/g, ' · ');

  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.card}
      activeOpacity={0.88}
    >
      {/* Top Row: LOB Tag + Status/Time Pill */}
      <View style={styles.topRow}>
        {Boolean(lobLabel) ? (
          <View style={styles.lobPill}>
            <AppText style={styles.lobPillText} numberOfLines={1}>
              {lobLabel}
            </AppText>
          </View>
        ) : (
          <View />
        )}

        {isCompleted ? (
          <View style={[styles.statusPill, styles.completedPill]}>
            <AppText style={styles.completedPillText}>Completed</AppText>
          </View>
        ) : isInProgress ? (
          <View style={[styles.statusPill, styles.inProgressPill]}>
            <AppText style={styles.inProgressPillText}>In Progress</AppText>
          </View>
        ) : isAccepted ? (
          <View style={[styles.statusPill, styles.acceptedPill]}>
            <AppText style={styles.acceptedPillText}>Accepted</AppText>
          </View>
        ) : (
          <View style={[styles.statusPill, styles.pendingPill]}>
            <Clock size={12} color="#B45309" strokeWidth={2.3} />
            <AppText style={styles.pendingPillText}>
              {assignment.timeLeft || 'Pending'}
            </AppText>
          </View>
        )}
      </View>

      {/* GR NO. + Number */}
      {Boolean(assignment.grNo) && (
        <View style={styles.grBlock}>
          <AppText style={styles.grLabel}>GR NO.</AppText>
          <AppText style={styles.grNo} numberOfLines={1}>
            {assignment.grNo}
          </AppText>
        </View>
      )}

      {/* Insurer / Title */}
      {Boolean(titleText) && (
        <AppText style={styles.titleText} numberOfLines={1}>
          {titleText}
        </AppText>
      )}

      {/* Location */}
      {Boolean(cleanLocation) && (
        <View style={styles.locationRow}>
          <MapPin size={14} color="#2563EB" strokeWidth={2.2} />
          <AppText style={styles.locationText} numberOfLines={1}>
            {cleanLocation}
          </AppText>
        </View>
      )}

      {/* Footer Row */}
      <View style={styles.footerRow}>
        {isPending ? (
          <>
            <AppText style={styles.notStartedText}>Not started</AppText>
            <View style={styles.openSurveyWrap}>
              <AppText style={styles.openSurveyText}>Open survey</AppText>
              <ChevronRight size={15} color="#2563EB" strokeWidth={2.4} />
            </View>
          </>
        ) : (
          <>
            <View style={styles.footerDateWrap}>
              <Calendar size={13} color="#64748B" strokeWidth={2} />
              <AppText style={styles.footerDateText} numberOfLines={1}>
                {isCompleted
                  ? `Completed on ${formattedDate}`
                  : `Assigned ${formattedDate}`}
              </AppText>
            </View>
            <ChevronRight size={15} color="#64748B" strokeWidth={2.2} />
          </>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderWidth: .5,
    marginBottom: 8,
    borderRadius: 24,
    borderColor: '#E2E8F0',
    backgroundColor: Colors.white,
  },
  topRow: {
    gap: 8,
    marginBottom: 5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  lobPill: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: Radius.full,
    backgroundColor: '#F1F5F9',
  },
  lobPillText: {
    color: '#334155',
    letterSpacing: 0.4,
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },
  statusPill: {
    gap: 5,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    borderRadius: Radius.full,
  },
  completedPill: {
    backgroundColor: '#DCFCE7',
  },
  completedPillText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: '#15803D',
  },
  inProgressPill: {
    backgroundColor: '#DBEAFE',
  },
  inProgressPillText: {
    color: '#1D4ED8',
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },
  acceptedPill: {
    backgroundColor: '#E0E7FF',
  },
  acceptedPillText: {
    color: '#3730A3',
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },
  pendingPill: {
    backgroundColor: '#FEF3C7',
  },
  pendingPillText: {
    color: '#B45309',
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },
  grBlock: {
    marginBottom: 4,
  },
  grLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#64748B',
    letterSpacing: 0.5,
  },
  grNo: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
    marginTop: 1,
  },
  titleText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.semiBold,
    color: '#1E293B',
    marginBottom: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  locationText: {
    flex: 1,
    fontSize: FontSizes.xs,
    fontFamily: Fonts.medium,
    color: '#475569',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 10,
    gap: 8,
  },
  footerDateWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  footerDateText: {
    flex: 1,
    fontSize: FontSizes.xs,
    fontFamily: Fonts.medium,
    color: '#475569',
  },
  notStartedText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.medium,
    color: '#64748B',
  },
  openSurveyWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  openSurveyText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: '#2563EB',
  },
});
