import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import {
  Edit3,
  Trash2,
  ShieldCheck,
  Calculator,
  Navigation,
} from 'lucide-react-native';
import { ExpenseDraftEntry } from '../../../types/expense';
import { getCategoryMeta } from './ExpenseCategoryIcons';
import { SafeImage } from '../../../components/common/SafeImage';
import { Colors, Radius, Spacing, Shadow, Fonts, FontSizes } from '../../../theme';
import { AppText } from '../../../components/common';

export interface ExpenseBatchItemCardProps {
  item: ExpenseDraftEntry;
  index: number;
  onEdit: () => void;
  onDelete: () => void;
  autoGpsDistanceKm: number;
  mileageRatePerKm: number;
}

export const ExpenseBatchItemCard: React.FC<ExpenseBatchItemCardProps> = ({
  item,
  index,
  onEdit,
  onDelete,
  autoGpsDistanceKm,
  mileageRatePerKm,
}) => {
  const meta = getCategoryMeta(item.category);
  const amountNum = parseFloat(item.amount) || 0;

  return (
    <View style={styles.card}>
      {/* ── Top Header: Category Icon, Title & Amount ── */}
      <View style={styles.cardHeader}>
        <View style={styles.headerLeft}>
          <View
            style={[
              styles.iconBox,
              { backgroundColor: meta.bgColor, borderColor: meta.borderColor },
            ]}
          >
            {meta.icon(18, meta.color)}
          </View>
          <View style={styles.titleCol}>
            <View style={styles.badgeRow}>
              <View style={styles.indexBadge}>
                <AppText style={styles.indexBadgeText}>#{index + 1}</AppText>
              </View>
              <AppText style={styles.categoryTitle}>{meta.label}</AppText>
            </View>
            <AppText style={styles.descriptionText} numberOfLines={2}>
              {item.description || 'No description provided'}
            </AppText>
          </View>
        </View>

        <View style={styles.amountCol}>
          <AppText style={styles.amountLabel}>AMOUNT</AppText>
          <AppText style={styles.amountValue}>
            ₹{amountNum.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </AppText>
        </View>
      </View>

      {/* ── Mid Section: Fuel Mileage or Receipt Evidence ── */}
      {(item.category === 'fuel' || item.receiptPhotoUri) && (
        <View style={styles.detailsRow}>
          {item.category === 'fuel' && (
            <View style={styles.mileagePill}>
              <Calculator size={12} color="#0284C7" strokeWidth={2.4} />
              <AppText style={styles.mileagePillText}>
                {item.isMileageOverridden
                  ? `${item.overrideDistance || autoGpsDistanceKm} km (Overridden)`
                  : `${autoGpsDistanceKm} km @ ₹${mileageRatePerKm}/km`}
              </AppText>
            </View>
          )}

          {item.receiptPhotoUri && (
            <View style={styles.receiptProofBadge}>
              <SafeImage
                uri={item.receiptPhotoUri}
                style={styles.receiptMiniThumb}
                placeholderType="landscape"
              />
              <ShieldCheck size={12} color="#16A34A" strokeWidth={2.4} />
              <AppText style={styles.receiptProofText}>Bill Attached</AppText>
            </View>
          )}
        </View>
      )}

      {/* ── Bottom Actions: Edit & Delete ── */}
      <View style={styles.cardFooter}>
        <TouchableOpacity
          style={styles.editBtn}
          onPress={onEdit}
          activeOpacity={0.75}
        >
          <Edit3 size={13} color={Colors.primary} strokeWidth={2.2} />
          <AppText style={styles.editBtnText}>Edit Details</AppText>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteBtn}
          onPress={onDelete}
          activeOpacity={0.75}
        >
          <Trash2 size={13} color="#EF4444" strokeWidth={2.2} />
          <AppText style={styles.deleteBtnText}>Remove</AppText>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
    ...Shadow.card,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 10,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    flex: 1,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  titleCol: {
    flex: 1,
    gap: 3,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexWrap: 'wrap',
  },
  indexBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  indexBadgeText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
    color: '#475569',
    letterSpacing: 0.5,
  },
  categoryTitle: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  descriptionText: {
    fontSize: FontSizes.xs,
    color: '#64748B',
    lineHeight: 16,
  },
  amountCol: {
    alignItems: 'flex-end',
  },
  amountLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
    color: '#64748B',
    letterSpacing: 0.5,
  },
  amountValue: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.extraBold,
    color: Colors.primary,
    marginTop: 2,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    paddingTop: 4,
  },
  mileagePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F0F9FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  mileagePillText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.semiBold,
    color: '#0284C7',
  },
  receiptProofBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  receiptMiniThumb: {
    width: 16,
    height: 16,
    borderRadius: 3,
  },
  receiptProofText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.semiBold,
    color: '#16A34A',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.sm,
    backgroundColor: '#EFF6FF',
  },
  editBtnText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.sm,
    backgroundColor: '#FEF2F2',
  },
  deleteBtnText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: '#EF4444',
  },
});
