import React from 'react';
import dayjs from 'dayjs';
import {
  Clock,
  CheckCircle2,
  AlertCircle,
  BadgeCheck,
  ChevronRight,
  MapPin,
  Camera,
} from 'lucide-react-native';
import { getCategoryMeta } from './ExpenseCategoryIcons';
import { ExpenseItem, ExpenseStatus } from '../../../types/expense';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import { Colors, Radius, Shadow, getAccentBorder, Fonts, FontSizes } from '../../../theme';
import { AppText } from '../../../components/common';

export interface ExpenseCardProps {
  item: ExpenseItem;
  onPress: (item: ExpenseItem) => void;
}

const getStatusBadge = (status: ExpenseStatus) => {
  switch (status) {
    case 'approved':
      return {
        label: 'Approved',
        color: '#16A34A',
        bg: '#DCFCE7',
        border: '#86EFAC',
        icon: <CheckCircle2 size={12} color="#16A34A" strokeWidth={2.5} />,
      };
    case 'paid':
      return {
        label: 'Paid',
        color: '#7E22CE',
        bg: '#F3E8FF',
        border: '#D8B4FE',
        icon: <BadgeCheck size={12} color="#7E22CE" strokeWidth={2.5} />,
      };
    case 'returned':
      return {
        label: 'Returned',
        color: '#DC2626',
        bg: '#FEE2E2',
        border: '#FECACA',
        icon: <AlertCircle size={12} color="#DC2626" strokeWidth={2.5} />,
      };
    case 'submitted':
    default:
      return {
        label: 'Submitted',
        color: '#0284C7',
        bg: '#E0F2FE',
        border: '#BAE6FD',
        icon: <Clock size={12} color="#0284C7" strokeWidth={2.5} />,
      };
  }
};

export const ExpenseCard: React.FC<ExpenseCardProps> = ({ item, onPress }) => {
  const meta = getCategoryMeta(item.category);
  const statusInfo = getStatusBadge(item.status);

  return (
    <TouchableOpacity
      style={[styles.card, getAccentBorder(meta.color)]}
      onPress={() => onPress(item)}
      activeOpacity={0.85}
    >
      {/* ── 1. Top Row: Category Squircle + Category Title & Status Pill ── */}
      <View style={styles.cardHeader}>
        <View style={styles.headerLeft}>
          <View
            style={[
              styles.iconBox,
              { backgroundColor: meta.bgColor, borderColor: meta.borderColor },
            ]}
          >
            {meta.icon(16, meta.color)}
          </View>
          <View style={styles.categoryInfoCol}>
            <AppText style={styles.categoryLabel}>{meta.label}</AppText>
            <AppText style={styles.dateText}>
              {dayjs(item.date).format('D MMM YYYY')}
            </AppText>
          </View>
        </View>

        {/* Status Pill */}
        <View
          style={[
            styles.statusPill,
            {
              backgroundColor: statusInfo.bg,
              borderColor: statusInfo.border,
            },
          ]}
        >
          {statusInfo.icon}
          <AppText style={[styles.statusPillText, { color: statusInfo.color }]}>
            {statusInfo.label}
          </AppText>
        </View>
      </View>

      {/* ── 2. Middle Row: Description & Claim ID ── */}
      <View style={styles.middleRow}>
        <AppText style={styles.descriptionText} numberOfLines={2}>
          {item.description || 'No description provided.'}
        </AppText>
        <View style={styles.claimIdBadge}>
          <AppText style={styles.claimIdLabel}>CLAIM REF</AppText>
          <AppText style={styles.claimIdValue} numberOfLines={1}>
            {item.claimId}
          </AppText>
        </View>
      </View>

      {/* ── 3. Footer Row: Micro Chips + Amount & Chevron ── */}
      <View style={styles.footerRow}>
        <View style={styles.badgesGroup}>
          {item.receiptPhotoUri && (
            <View style={styles.microChip}>
              <Camera size={11} color="#64748B" strokeWidth={2.2} />
              <AppText style={styles.microChipText}>Receipt</AppText>
            </View>
          )}
          {item.gpsLocation && (
            <View style={styles.microChip}>
              <MapPin size={11} color="#64748B" strokeWidth={2.2} />
              <AppText style={styles.microChipText}>GPS</AppText>
            </View>
          )}
          {item.mileage?.isOverridden && (
            <View style={[styles.microChip, styles.overrideChip]}>
              <AppText style={styles.overrideChipText}>Manual Dist.</AppText>
            </View>
          )}
        </View>

        <View style={styles.amountActionCol}>
          <AppText style={styles.amountText}>
            ₹{item.amount.toLocaleString('en-IN')}
          </AppText>
          <View style={styles.chevronCircle}>
            <ChevronRight size={14} color="#64748B" strokeWidth={2.5} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 14,
    gap: 10,
    ...Shadow.card,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  categoryInfoCol: {
    gap: 1,
  },
  categoryLabel: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  dateText: {
    fontSize: FontSizes.xs,
    color: '#64748B',
    fontFamily: Fonts.medium,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  statusPillText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },
  middleRow: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    gap: 4,
  },
  descriptionText: {
    fontSize: FontSizes.sm,
    color: '#334155',
    lineHeight: 17,
    fontFamily: Fonts.medium,
  },
  claimIdBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  claimIdLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
    color: '#94A3B8',
    letterSpacing: 0.5,
  },
  claimIdValue: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: '#1E293B',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
  },
  badgesGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  microChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3.5,
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  microChipText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.semiBold,
    color: '#475569',
  },
  overrideChip: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FDE68A',
  },
  overrideChipText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#B45309',
  },
  amountActionCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  amountText: {
    fontSize: FontSizes.base,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
    letterSpacing: -0.4,
  },
  chevronCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
