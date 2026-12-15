import React from 'react';
import { View, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { ChevronRight, Clock, Check, X } from 'lucide-react-native';
import { PendingItem } from '../PendingAssignmentsScreen';
import {
  Colors,
  Radius,
  Spacing,
  Shadow,
  getAccentBorder,
  Fonts,
  FontSizes,
} from '../../../theme';
import { AppText } from '../../../components/common';
import {
  getLobBadge,
  renderLobIcon,
} from '../../Schedule/components/ScheduleVisitCard';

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
  const lobName = item.lob?.trim() || '';
  const lobStyle = getLobBadge(lobName);
  const isPending = item.status === 'pending';
  const statusStyle = isPending
    ? { bg: '#FEF3C7', text: '#D97706', border: '#FDE68A', label: 'Awaiting Action' }
    : { bg: '#E0F2FE', text: '#0284C7', border: '#BAE6FD', label: 'Accepted' };

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={() => onViewDetail(item)}
      style={[styles.card, getAccentBorder(lobStyle.accent)]}
    >
      <View style={styles.cardMainContent}>
        {/* Top Row: LOB & Status */}
        <View style={styles.cardTopRow}>
          {Boolean(lobName) ? (
            <View
              style={[
                styles.lobBadge,
                {
                  backgroundColor: lobStyle.bg,
                  borderColor: lobStyle.border,
                },
              ]}
            >
              {renderLobIcon(lobName, lobStyle.text)}
              <AppText style={[styles.lobBadgeText, { color: lobStyle.text }]}>
                {lobName}
              </AppText>
            </View>
          ) : (
            <View />
          )}

          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor: statusStyle.bg,
                borderColor: statusStyle.border,
              },
            ]}
          >
            <View style={[styles.statusDot, { backgroundColor: statusStyle.text }]} />
            <AppText style={[styles.statusBadgeText, { color: statusStyle.text }]}>
              {statusStyle.label}
            </AppText>
          </View>
        </View>

        {/* Claim ID */}
        {Boolean(item.claimNo) && (
          <AppText style={styles.claimIdText} numberOfLines={1}>
            {item.claimNo}
          </AppText>
        )}

        {/* Insurer & Insured Name */}
        {(Boolean(item.insurer) || Boolean(item.insuredName)) && (
          <View style={styles.companyInfoRow}>
            {Boolean(item.insurer) && (
              <AppText style={styles.companyName} numberOfLines={1}>
                {item.insurer}
              </AppText>
            )}
            {Boolean(item.insuredName) && (
              <AppText style={styles.insuredName} numberOfLines={1}>
                Insured: <AppText style={styles.insuredBold}>{item.insuredName}</AppText>
              </AppText>
            )}
          </View>
        )}

        {/* Deadline Row */}
        {Boolean(item.deadlineText) && (
          <View style={styles.deadlineRow}>
            <Clock
              size={13}
              color={isPending ? '#D97706' : Colors.primary}
              strokeWidth={2.2}
            />
            <AppText style={styles.deadlineText} numberOfLines={1}>
              {item.deadlineText}
            </AppText>
          </View>
        )}

        {/* Footer Actions Bar */}
        <View style={styles.cardActionFooter}>
          {isPending ? (
            <View style={styles.actionButtonsGroup}>
              <TouchableOpacity
                style={[styles.actionBtn, styles.acceptBtn]}
                activeOpacity={0.75}
                onPress={() => onAccept(item)}
                disabled={isItemLoading}
              >
                {isItemLoading ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Check size={13} color="#FFFFFF" strokeWidth={2.5} />
                    <AppText style={styles.acceptBtnText}>Accept</AppText>
                  </>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionBtn, styles.declineBtn]}
                activeOpacity={0.75}
                onPress={() => onDecline(item)}
                disabled={isItemLoading}
              >
                <X size={13} color="#DC2626" strokeWidth={2.5} />
                <AppText style={styles.declineBtnText}>Decline</AppText>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.actionButtonsGroup}>
              <TouchableOpacity
                style={[styles.actionBtn, styles.viewDetailBtn]}
                activeOpacity={0.75}
                onPress={() => onViewDetail(item)}
              >
                <AppText style={styles.viewDetailBtnText}>View Details / Start</AppText>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.chevronCircle}>
            <ChevronRight size={15} color={Colors.primary} strokeWidth={2.6} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    flexDirection: 'row',
    borderRadius: Radius.lg,
    backgroundColor: Colors.white,
    ...Shadow.card,
  },
  cardMainContent: {
    flex: 1,
    padding: Spacing.md,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 8,
  },
  lobBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  lobBadgeText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
  },
  claimIdText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.extraBold,
    color: '#1E3A8A',
    letterSpacing: -0.2,
    marginBottom: 6,
  },
  statusBadge: {
    flexShrink: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusBadgeText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
  },
  companyInfoRow: {
    marginBottom: 8,
    gap: 2,
  },
  companyName: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  insuredName: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.medium,
    color: '#64748B',
  },
  insuredBold: {
    fontFamily: Fonts.semiBold,
    color: '#334155',
  },
  deadlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  deadlineText: {
    flex: 1,
    fontSize: FontSizes.xs,
    fontFamily: Fonts.medium,
    color: '#64748B',
  },
  cardActionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: 10,
    gap: 10,
  },
  actionButtonsGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
  },
  acceptBtn: {
    backgroundColor: '#16A34A',
  },
  acceptBtnText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
  },
  declineBtn: {
    backgroundColor: '#FFF1F2',
    borderWidth: 1,
    borderColor: '#FECDD3',
  },
  declineBtnText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: '#DC2626',
  },
  viewDetailBtn: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  viewDetailBtnText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
  chevronCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
