import React from 'react';
import { View, TouchableOpacity, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import {
  Disc,
  Heart,
  Flame,
  Car,
  ShieldAlert,
} from 'lucide-react-native';
import { PendingItem } from '../PendingAssignmentsScreen';
import { Radius, Fonts, FontSizes } from '../../../theme';
import { AppText } from '../../../components/common';

export interface PendingAssignmentCardProps {
  item: PendingItem;
  isItemLoading?: boolean;
  onAccept: (item: PendingItem) => void;
  onDecline: (item: PendingItem) => void;
  onViewDetail: (item: PendingItem) => void;
}

export const PendingAssignmentCard: React.FC<PendingAssignmentCardProps> = ({
  item,
  isItemLoading = false,
  onAccept,
  onDecline,
  onViewDetail,
}) => {
  const getLobBadgeStyle = (lob: string) => {
    const lower = lob.toLowerCase();
    if (lower.includes('health')) {
      return {
        bg: '#F3E8FF',
        text: '#7E22CE',
        icon: <Heart size={12} color="#7E22CE" strokeWidth={2.4} />,
      };
    }
    if (lower.includes('fire')) {
      return {
        bg: '#E0F2FE',
        text: '#0284C7',
        icon: <Flame size={12} color="#0284C7" strokeWidth={2.4} />,
      };
    }
    if (lower.includes('motor') || lower.includes('auto')) {
      return {
        bg: '#DBEAFE',
        text: '#1D4ED8',
        icon: <Car size={12} color="#1D4ED8" strokeWidth={2.4} />,
      };
    }
    return {
      bg: '#FEF3C7',
      text: '#B45309',
      icon: <ShieldAlert size={12} color="#B45309" strokeWidth={2.4} />,
    };
  };

  const badge = getLobBadgeStyle(item.lob);

  return (
    <View style={styles.card}>
      {/* Header Row: Radio/Target Icon + Claim ID */}
      <View style={styles.cardTopRow}>
        <Disc size={18} color="#2563EB" strokeWidth={2.4} />
        <AppText style={styles.claimIdText}>{item.claimNo}</AppText>
      </View>

      {/* LOB Pill Badge */}
      <View style={[styles.lobBadge, { backgroundColor: badge.bg }]}>
        {badge.icon}
        <AppText style={[styles.lobBadgeText, { color: badge.text }]}>
          {item.lob}
        </AppText>
      </View>

      {/* Insurer & Insured Name */}
      <AppText style={styles.insurerText}>{item.insurer}</AppText>
      <AppText style={styles.insuredNameText}>{item.insuredName}</AppText>

      {/* Deadline Container */}
      <View style={styles.deadlineContainer}>
        <AppText style={styles.deadlineText}>{item.deadlineText}</AppText>
      </View>

      {/* Action Buttons Row */}
      {item.status === 'pending' ? (
        <View style={styles.actionButtonsRow}>
          <TouchableOpacity
            style={styles.acceptButton}
            activeOpacity={0.8}
            onPress={() => onAccept(item)}
            disabled={isItemLoading}
          >
            {isItemLoading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <AppText style={styles.acceptButtonText}>Accept</AppText>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.declineButton}
            activeOpacity={0.8}
            onPress={() => onDecline(item)}
            disabled={isItemLoading}
          >
            <AppText style={styles.declineButtonText}>Decline</AppText>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.actionButtonsRow}>
          <TouchableOpacity
            style={styles.viewDetailButton}
            activeOpacity={0.8}
            onPress={() => onViewDetail(item)}
          >
            <AppText style={styles.viewDetailButtonText}>View Details / Start</AppText>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF', // Pure white background
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#1E3A8A',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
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
    gap: 8,
    marginBottom: 8,
  },
  claimIdText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#1E3A8A',
    letterSpacing: -0.2,
  },
  lobBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.full,
    marginBottom: 8,
  },
  lobBadgeText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
  },
  insurerText: {
    fontSize: FontSizes.sm,
    color: '#64748B',
    marginBottom: 3,
  },
  insuredNameText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#1E293B',
    marginBottom: 10,
  },
  deadlineContainer: {
    marginBottom: 14,
  },
  deadlineText: {
    fontSize: FontSizes.sm,
    color: '#64748B',
    fontFamily: Fonts.regular,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  acceptButton: {
    flex: 1,
    backgroundColor: '#22C55E',
    paddingVertical: 10,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#16A34A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  acceptButtonText: {
    color: '#FFFFFF',
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
  },
  declineButton: {
    flex: 1,
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
    paddingVertical: 10,
    borderRadius: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  declineButtonText: {
    color: '#DC2626',
    fontSize: FontSizes.md,
    fontFamily: Fonts.semiBold,
  },
  viewDetailButton: {
    flex: 1,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewDetailButtonText: {
    color: '#2563EB',
    fontSize: FontSizes.md,
    fontFamily: Fonts.semiBold,
  },
});
