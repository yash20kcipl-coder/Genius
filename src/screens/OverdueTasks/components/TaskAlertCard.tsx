import React from 'react';
import { View, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import {
  ChevronRight,
  CheckCircle2,
  Clock,
  MapPin,
  PlayCircle,
  XCircle,
} from 'lucide-react-native';
import { TaskAlertItem, TaskListStatus } from '../OverdueTasksScreen';
import { Fonts, FontSizes, getAccentBorder } from '../../../theme';
import { AppText } from '../../../components/common';

interface TaskAlertCardProps {
  task: TaskAlertItem;
  onPress: () => void;
}

const STATUS_CONFIG: Record<
  TaskListStatus,
  {
    label: string;
    color: string;
    badgeBg: string;
    timeColor: string;
    chevronColor: string;
    Icon: React.ComponentType<any>;
  }
> = {
  pending: {
    label: 'Pending',
    color: '#D97706',
    badgeBg: '#FEF3C7',
    timeColor: '#92400E',
    chevronColor: '#94A3B8',
    Icon: Clock,
  },
  in_progress: {
    label: 'In Progress',
    color: '#2563EB',
    badgeBg: '#EFF6FF',
    timeColor: '#1E40AF',
    chevronColor: '#94A3B8',
    Icon: PlayCircle,
  },
  completed: {
    label: 'Completed',
    color: '#16A34A',
    badgeBg: '#DCFCE7',
    timeColor: '#166534',
    chevronColor: '#94A3B8',
    Icon: CheckCircle2,
  },
  rejected: {
    label: 'Rejected',
    color: '#DC2626',
    badgeBg: '#FEE2E2',
    timeColor: '#991B1B',
    chevronColor: '#94A3B8',
    Icon: XCircle,
  },
};

export const TaskAlertCard: React.FC<TaskAlertCardProps> = ({ task, onPress }) => {
  const cfg = STATUS_CONFIG[task.status] ?? STATUS_CONFIG.pending;
  const StatusIcon = cfg.Icon;

  return (
    <TouchableOpacity
      style={[styles.card, getAccentBorder(cfg.color)]}
      activeOpacity={0.85}
      onPress={onPress}
    >
      {/* Badge & Chevron Row */}
      <View style={styles.cardTopRow}>
        <View style={[styles.statusBadge, { backgroundColor: cfg.badgeBg }]}>
          <StatusIcon size={13} color={cfg.color} strokeWidth={2.4} />
          <AppText style={[styles.badgeText, { color: cfg.color }]}>
            {cfg.label}
          </AppText>
        </View>
        <ChevronRight size={18} color={cfg.chevronColor} strokeWidth={2.2} />
      </View>

      {/* Claim Reference */}
      <AppText style={styles.claimNumber}>{task.claimNo}</AppText>

      {/* Location Row */}
      <View style={styles.metaRow}>
        <MapPin size={13} color="#64748B" strokeWidth={2} />
        <AppText style={styles.metaText} numberOfLines={1}>
          {task.location}
        </AppText>
      </View>

      {/* Footer Time Row */}
      <View style={styles.footerRow}>
        <View style={styles.timeRow}>
          <Clock size={13} color={cfg.color} strokeWidth={2} />
          <AppText style={[styles.timeText, { color: cfg.timeColor }]}>
            {task.formattedTime}
          </AppText>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 8,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
  },
  claimNumber: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
    letterSpacing: -0.2,
    marginBottom: 6,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  metaText: {
    flex: 1,
    fontSize: FontSizes.sm,
    color: '#64748B',
    fontFamily: Fonts.medium,
  },
  footerRow: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timeText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
  },
});
