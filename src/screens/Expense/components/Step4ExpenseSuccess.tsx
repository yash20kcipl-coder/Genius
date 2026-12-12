import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import {
  CheckCircle2,
  Receipt,
  MapPin,
  Clock,
  History,
  Plus,
} from 'lucide-react-native';
import { Colors, Radius, Spacing, Shadow, Fonts, FontSizes } from '../../../theme';
import { CategoryMeta, EXPENSE_CATEGORIES } from './ExpenseCategoryIcons';
import { ExpenseDraftEntry } from '../../../types/expense';
import { AppText } from '../../../components/common';

interface Step4ExpenseSuccessProps {
  selectedClaimId: string;
  amount: number;
  categoryMeta: CategoryMeta;
  autoGpsLocation: {
    latitude: number;
    longitude: number;
    address: string;
  };
  hasReceipt: boolean;
  itemCount?: number;
  items?: ExpenseDraftEntry[];
  onViewHistory: () => void;
  onLogAnother: () => void;
}

export const Step4ExpenseSuccess: React.FC<Step4ExpenseSuccessProps> = ({
  selectedClaimId,
  amount,
  categoryMeta,
  autoGpsLocation,
  hasReceipt,
  itemCount = 1,
  items,
  onViewHistory,
  onLogAnother,
}) => {
  return (
    <View style={styles.container}>
      {/* ── 1. Success Hero Badge ─────────────────────────── */}
      <View style={styles.heroContainer}>
        <View style={styles.successIconCircle}>
          <CheckCircle2 size={44} color="#16A34A" strokeWidth={2.4} />
        </View>
        <AppText style={styles.successTitle}>
          {itemCount > 1 ? `${itemCount} Expenses Submitted!` : 'Expense Submitted!'}
        </AppText>
        <AppText style={styles.successSubtitle}>
          {itemCount > 1
            ? `${itemCount} items totaling ₹${amount.toLocaleString('en-IN')} submitted to Branch Admin with location and receipt proof.`
            : 'Your expense has been submitted to Branch Admin with location and receipt proof.'}
        </AppText>
      </View>

      {/* ── 2. Expense Summary Card ───────────────────────── */}
      <View style={styles.summaryCard}>
        {/* Card Header */}
        <View style={styles.summaryCardHeader}>
          <View>
            <AppText style={styles.summaryCardHeaderLabel}>CLAIM REFERENCE</AppText>
            <AppText style={styles.summaryCardClaimId}>{selectedClaimId}</AppText>
          </View>
          <View style={styles.statusBadge}>
            <Clock size={11} color="#D97706" strokeWidth={2.4} />
            <AppText style={styles.statusBadgeText}>Pending Approval</AppText>
          </View>
        </View>

        <View style={styles.summaryDivider} />

        {/* Claim Amount */}
        <View style={styles.summaryRow}>
          <AppText style={styles.summaryRowLabel}>Total Amount</AppText>
          <AppText style={styles.summaryRowAmount}>
            ₹ {amount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </AppText>
        </View>

        <View style={styles.summaryDivider} />

        {/* Category / Batch Breakdown */}
        {items && items.length > 1 ? (
          <View style={styles.multiItemsBlock}>
            <AppText style={styles.multiItemsTitle}>ITEMIZED BREAKDOWN ({items.length} ITEMS)</AppText>
            {items.map((it, idx) => {
              const meta =
                EXPENSE_CATEGORIES.find((c) => c.id === it.category) ||
                EXPENSE_CATEGORIES[0];
              const amt = parseFloat(it.amount) || 0;
              return (
                <View key={it.id || idx} style={styles.breakdownRow}>
                  <View style={styles.breakdownLeft}>
                    <View
                      style={[
                        styles.breakdownIconCircle,
                        { backgroundColor: meta.bgColor },
                      ]}
                    >
                      {meta.icon(12, meta.color)}
                    </View>
                    <View style={styles.breakdownMeta}>
                      <AppText style={styles.breakdownLabel}>{meta.label}</AppText>
                      <AppText style={styles.breakdownDesc} numberOfLines={1}>
                        {it.description || 'No description'}
                      </AppText>
                    </View>
                  </View>
                  <AppText style={styles.breakdownAmount}>
                    ₹{amt.toLocaleString('en-IN')}
                  </AppText>
                </View>
              );
            })}
          </View>
        ) : (
          <View style={styles.summaryRow}>
            <AppText style={styles.summaryRowLabel}>Category</AppText>
            <View style={styles.categoryPill}>
              {categoryMeta.icon(13, categoryMeta.color)}
              <AppText
                style={[
                  styles.categoryPillText,
                  { color: categoryMeta.color },
                ]}
              >
                {categoryMeta.label}
              </AppText>
            </View>
          </View>
        )}

        <View style={styles.summaryDivider} />

        {/* Location Fix */}
        <View style={styles.summaryRow}>
          <AppText style={styles.summaryRowLabel}>GPS Coordinates</AppText>
          <View style={styles.locationPill}>
            <MapPin size={11} color="#64748B" strokeWidth={2} />
            <AppText style={styles.locationPillText} numberOfLines={1}>
              {autoGpsLocation.latitude.toFixed(4)}°, {autoGpsLocation.longitude.toFixed(4)}°
            </AppText>
          </View>
        </View>

        <View style={styles.summaryDivider} />

        {/* Receipt Status */}
        <View style={styles.summaryRow}>
          <AppText style={styles.summaryRowLabel}>Receipt Proof</AppText>
          <View style={styles.receiptProofBadge}>
            <Receipt size={12} color={hasReceipt ? '#16A34A' : '#64748B'} strokeWidth={2.2} />
            <AppText
              style={[
                styles.receiptProofText,
                hasReceipt ? styles.receiptProofTextAttached : styles.receiptProofTextNone,
              ]}
            >
              {hasReceipt ? 'Attached & Verified' : 'No Receipt'}
            </AppText>
          </View>
        </View>
      </View>

      {/* ── 3. Action CTAs ────────────────────────────────── */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={styles.primaryActionButton}
          onPress={onViewHistory}
          activeOpacity={0.85}
        >
          <History size={16} color="#FFFFFF" strokeWidth={2.4} />
          <AppText style={styles.primaryActionButtonText}>
            View in Expense History
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryButton}
          onPress={onLogAnother}
          activeOpacity={0.7}
        >
          <Plus size={16} color={Colors.primary} strokeWidth={2.4} />
          <AppText style={styles.secondaryButtonText}>
            Log Another Expense
          </AppText>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 16,
    paddingTop: 10,
  },
  heroContainer: {
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
  },
  successIconCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#DCFCE7',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    borderWidth: 2,
    borderColor: '#BBF7D0',
    ...Shadow.card,
  },
  successTitle: {
    fontSize: FontSizes.xl,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
    marginBottom: 6,
    textAlign: 'center',
  },
  successSubtitle: {
    width: "75%",
    fontSize: FontSizes.md,
    lineHeight: 18,
    color: '#64748B',
    textAlign: 'center',
  },
  summaryCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 0.5,
    borderColor: '#E2E8F0',
    ...Shadow.card,
  },
  summaryCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 10,
  },
  summaryCardHeaderLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
    color: '#94A3B8',
    letterSpacing: 0.6,
  },
  summaryCardClaimId: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 0.5,
    borderColor: '#FDE68A',
  },
  statusBadgeText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#B45309',
  },
  summaryDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  summaryRowLabel: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.semiBold,
    color: '#64748B',
  },
  summaryRowAmount: {
    fontSize: FontSizes.base,
    fontFamily: Fonts.extraBold,
    color: Colors.primary,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 0.5,
    borderColor: '#E2E8F0',
  },
  categoryPillText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 0.5,
    borderColor: '#E2E8F0',
    maxWidth: 180,
  },
  locationPillText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: '#334155',
  },
  receiptProofBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 0.5,
    borderColor: '#E2E8F0',
  },
  receiptProofText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
  },
  receiptProofTextAttached: {
    color: '#16A34A',
  },
  receiptProofTextNone: {
    color: '#64748B',
  },
  multiItemsBlock: {
    gap: 10,
    paddingVertical: 2,
  },
  multiItemsTitle: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
    color: '#64748B',
    letterSpacing: 0.6,
  },
  breakdownRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  breakdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
    marginRight: 8,
  },
  breakdownIconCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  breakdownMeta: {
    flex: 1,
  },
  breakdownLabel: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: '#1E293B',
  },
  breakdownDesc: {
    fontSize: FontSizes.s9,
    color: '#64748B',
    marginTop: 1,
  },
  breakdownAmount: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.extraBold,
    color: Colors.primary,
  },
  actionsContainer: {
    gap: 8,
    marginTop: 4,
  },
  primaryActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    ...Shadow.button,
  },
  primaryActionButtonText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
  },
  secondaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.white,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  secondaryButtonText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
});
