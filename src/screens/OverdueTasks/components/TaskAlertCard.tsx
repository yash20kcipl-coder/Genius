import React from 'react';
import { View, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import {
  ChevronRight,
  AlertCircle,
  AlertTriangle,
  Clock,
} from 'lucide-react-native';
import { TaskAlertItem } from '../OverdueTasksScreen';
import { Fonts, FontSizes } from '../../../theme';
import { AppText } from '../../../components/common';

interface TaskAlertCardProps {
  task: TaskAlertItem;
  onPress: () => void;
}

export const TaskAlertCard: React.FC<TaskAlertCardProps> = ({ task, onPress }) => {
  const isOverdue = task.status === 'overdue';

  return (
    <TouchableOpacity
      style={[
        styles.card,
        isOverdue ? styles.overdueBorder : styles.atRiskBorder,
      ]}
      activeOpacity={0.85}
      onPress={onPress}
    >
      {/* Badge Top Row */}
      <View style={styles.cardTopRow}>
        {isOverdue ? (
          <AlertCircle size={15} color="#EF4444" strokeWidth={2.4} />
        ) : (
          <AlertTriangle size={15} color="#D97706" strokeWidth={2.4} />
        )}
        <AppText style={isOverdue ? styles.badgeTextOverdue : styles.badgeTextAtRisk}>
          {isOverdue ? 'Overdue' : 'At Risk'}
        </AppText>
        <AppText style={isOverdue ? styles.slaDurationOverdue : styles.slaDurationAtRisk}>
          {task.slaDuration}
        </AppText>
      </View>

      {/* Claim Row with Chevron */}
      <View style={styles.claimRow}>
        <AppText style={styles.claimNumber}>{task.claimNo}</AppText>
        <ChevronRight
          size={18}
          color={isOverdue ? '#F87171' : '#FBBF24'}
          strokeWidth={2.2}
        />
      </View>

      {/* Metadata Row: LOB | Location */}
      <AppText style={styles.metaText} numberOfLines={1}>
        {task.location}
      </AppText>

      {/* Footer Time Row */}
      <View style={styles.timeRow}>
        <Clock
          size={14}
          color={isOverdue ? '#EF4444' : '#D97706'}
          strokeWidth={2}
        />
        <AppText style={isOverdue ? styles.timeTextOverdue : styles.timeTextAtRisk}>
          {task.formattedTime}
        </AppText>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF', // Pure white background
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  overdueBorder: {
    borderColor: '#FECDD3',
  },
  atRiskBorder: {
    borderColor: '#FDE68A',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  badgeTextOverdue: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#EF4444',
  },
  badgeTextAtRisk: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#D97706',
  },
  slaDurationOverdue: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: '#EF4444',
    marginLeft: 2,
  },
  slaDurationAtRisk: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: '#D97706',
    marginLeft: 2,
  },
  claimRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  claimNumber: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#1E3A8A',
    letterSpacing: -0.2,
  },
  metaText: {
    fontSize: FontSizes.sm,
    color: '#64748B',
    marginBottom: 10,
    fontFamily: Fonts.regular,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timeTextOverdue: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.medium,
    color: '#DC2626',
  },
  timeTextAtRisk: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.medium,
    color: '#B45309',
  },
});
