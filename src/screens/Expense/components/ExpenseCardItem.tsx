import React from 'react';
import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import {
  Trash2,
  Camera,
  RotateCcw,
  ShieldCheck,
  Navigation,
  AlertTriangle,
  Receipt,
  Calculator,
} from 'lucide-react-native';
import { ExpenseDraftEntry, ExpenseCategory } from '../../../types/expense';
import { EXPENSE_CATEGORIES, getCategoryMeta } from './ExpenseCategoryIcons';
import { SafeImage } from '../../../components/common/SafeImage';
import { Colors, Radius, Spacing, Shadow, Fonts, FontSizes } from '../../../theme';
import { AppText, AppTextInput } from '../../../components/common';

interface ExpenseCardItemProps {
  item: ExpenseDraftEntry;
  index: number;
  totalItems: number;
  onUpdate: (updates: Partial<ExpenseDraftEntry>) => void;
  onDelete: () => void;
  autoGpsDistanceKm: number;
  mileageRatePerKm: number;
  onViewRoute?: () => void;
}

const SAMPLE_RECEIPT_URL =
  'https://images.unsplash.com/photo-1607344645866-009c320c5ab8?w=500&auto=format&fit=crop&q=60';

const QUICK_AMOUNTS = [100, 200, 500, 1000];

export const ExpenseCardItem: React.FC<ExpenseCardItemProps> = ({
  item,
  index,
  totalItems,
  onUpdate,
  onDelete,
  autoGpsDistanceKm,
  mileageRatePerKm,
  onViewRoute,
}) => {
  const currentCategoryMeta = getCategoryMeta(item.category);

  // Mileage Calculation for Fuel
  const activeMileageDistance = item.isMileageOverridden
    ? parseFloat(item.overrideDistance || '0') || autoGpsDistanceKm
    : autoGpsDistanceKm;

  const autoMileageAmount = Math.round(activeMileageDistance * mileageRatePerKm);

  const handleQuickAdd = (addVal: number) => {
    const cur = parseFloat(item.amount) || 0;
    onUpdate({ amount: String(cur + addVal) });
  };

  const handleApplyAutoMileage = () => {
    onUpdate({ amount: String(autoMileageAmount) });
  };

  return (
    <View style={styles.card}>
      {/* ── 1. Card Header ────────────────────────────────────── */}
      <View style={styles.cardHeader}>
        <View style={styles.cardHeaderLeft}>
          <View
            style={[
              styles.categoryIconCircle,
              {
                backgroundColor: currentCategoryMeta.bgColor,
                borderColor: currentCategoryMeta.borderColor,
              },
            ]}
          >
            {currentCategoryMeta.icon(16, currentCategoryMeta.color)}
          </View>
          <View>
            <View style={styles.titleBadgeRow}>
              <View style={styles.itemNumberBadge}>
                <AppText style={styles.itemNumberText}>EXPENSE #{index + 1}</AppText>
              </View>
              <AppText style={styles.categoryTitle}>{currentCategoryMeta.label}</AppText>
            </View>
          </View>
        </View>

        {totalItems > 1 && (
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={onDelete}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            activeOpacity={0.7}
          >
            <Trash2 size={16} color="#EF4444" strokeWidth={2.2} />
          </TouchableOpacity>
        )}
      </View>

      {/* ── 2. Category Selector Pills ────────────────────────── */}
      <View style={styles.categoryPillsContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryPillsScroll}
        >
          {EXPENSE_CATEGORIES.map((cat) => {
            const isSelected = item.category === cat.id;
            return (
              <TouchableOpacity
                key={cat.id}
                style={[
                  styles.categoryPill,
                  isSelected && {
                    backgroundColor: cat.bgColor,
                    borderColor: cat.borderColor,
                  },
                ]}
                onPress={() => {
                  onUpdate({ category: cat.id });
                  if (cat.id === 'fuel' && (!item.amount || item.amount === '0')) {
                    onUpdate({ amount: String(autoMileageAmount) });
                  }
                }}
                activeOpacity={0.7}
              >
                {cat.icon(13, isSelected ? cat.color : '#64748B')}
                <AppText
                  style={[
                    styles.categoryPillText,
                    isSelected && { color: cat.color, fontFamily: Fonts.bold },
                  ]}
                >
                  {cat.label}
                </AppText>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* ── 3. Fuel Mileage Auto-Calculation (Only if Fuel) ───── */}
      {item.category === 'fuel' && (
        <View style={styles.mileageCard}>
          <View style={styles.mileageTopRow}>
            <View style={styles.mileageIconCircle}>
              <Calculator size={14} color="#0284C7" strokeWidth={2.4} />
            </View>
            <View style={styles.mileageTopMeta}>
              <AppText style={styles.mileageTitle}>GPS Auto-Distance Route</AppText>
              <AppText style={styles.mileageSub}>
                {autoGpsDistanceKm} km journey @ ₹{mileageRatePerKm}/km = ₹{autoMileageAmount}
              </AppText>
            </View>

            <TouchableOpacity
              style={styles.applyAutoBtn}
              onPress={handleApplyAutoMileage}
              activeOpacity={0.75}
            >
              <AppText style={styles.applyAutoBtnText}>Auto-Fill ₹{autoMileageAmount}</AppText>
            </TouchableOpacity>
          </View>

          {/* Override Toggle */}
          <TouchableOpacity
            style={styles.overrideToggleRow}
            onPress={() =>
              onUpdate({ isMileageOverridden: !item.isMileageOverridden })
            }
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.overrideCheckbox,
                item.isMileageOverridden && styles.overrideCheckboxActive,
              ]}
            >
              {item.isMileageOverridden && (
                <View style={styles.overrideCheckmark} />
              )}
            </View>
            <AppText style={styles.overrideToggleText}>
              Manual distance override (requires mandatory reason)
            </AppText>
          </TouchableOpacity>

          {/* Override Fields */}
          {item.isMileageOverridden && (
            <View style={styles.overrideFieldsBox}>
              <View style={styles.overrideInputGroup}>
                <AppText style={styles.overrideInputLabel}>Actual Distance (km)</AppText>
                <AppTextInput
                  style={styles.overrideInput}
                  keyboardType="numeric"
                  placeholder={String(autoGpsDistanceKm)}
                  value={item.overrideDistance || ''}
                  onChangeText={(val) => {
                    onUpdate({ overrideDistance: val });
                    const newKm = parseFloat(val) || autoGpsDistanceKm;
                    onUpdate({ amount: String(Math.round(newKm * mileageRatePerKm)) });
                  }}
                  placeholderTextColor="#94A3B8"
                />
              </View>

              <View style={styles.overrideInputGroup}>
                <AppText style={styles.overrideInputLabel}>
                  Reason for Override <AppText style={styles.requiredStar}>*</AppText>
                </AppText>
                <AppTextInput
                  style={[styles.overrideInput, styles.overrideReasonInput]}
                  placeholder="e.g. Detour due to bridge construction"
                  value={item.overrideReason || ''}
                  onChangeText={(val) => onUpdate({ overrideReason: val })}
                  placeholderTextColor="#94A3B8"
                />
              </View>
            </View>
          )}
        </View>
      )}

      {/* ── 4. Amount Input Section ───────────────────────────── */}
      <View style={styles.inputGroup}>
        <View style={styles.inputHeaderRow}>
          <AppText style={styles.inputLabel}>AMOUNT (INR)</AppText>
          {item.amount ? (
            <AppText style={styles.amountPreview}>
              ₹ {parseFloat(item.amount || '0').toLocaleString('en-IN')}
            </AppText>
          ) : null}
        </View>

        <View style={styles.amountInputRow}>
          <View style={styles.currencyPrefixBox}>
            <AppText style={styles.currencyPrefixText}>₹</AppText>
          </View>
          <AppTextInput
            style={styles.amountInput}
            keyboardType="numeric"
            placeholder="0.00"
            value={item.amount}
            onChangeText={(val) => onUpdate({ amount: val })}
            placeholderTextColor="#94A3B8"
          />
        </View>

        {/* Quick Amount Chips */}
        <View style={styles.quickChipsRow}>
          {QUICK_AMOUNTS.map((val) => (
            <TouchableOpacity
              key={val}
              style={styles.quickChip}
              onPress={() => handleQuickAdd(val)}
              activeOpacity={0.7}
            >
              <AppText style={styles.quickChipText}>+₹{val}</AppText>
            </TouchableOpacity>
          ))}
          {Boolean(item.amount && item.amount !== '0') && (
            <TouchableOpacity
              style={[styles.quickChip, styles.quickChipClear]}
              onPress={() => onUpdate({ amount: '' })}
              activeOpacity={0.7}
            >
              <AppText style={styles.quickChipClearText}>Clear</AppText>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* ── 5. Description Input Section ──────────────────────── */}
      <View style={styles.inputGroup}>
        <AppText style={styles.inputLabel}>DESCRIPTION / REMARKS</AppText>
        <AppTextInput
          style={styles.descriptionInput}
          placeholder="e.g. Toll plaza receipt, food during survey inspection..."
          value={item.description}
          onChangeText={(val) => onUpdate({ description: val })}
          placeholderTextColor="#94A3B8"
          multiline
        />
      </View>

      {/* ── 6. Receipt Attachment for this item ─────────────────── */}
      <View style={styles.receiptSection}>
        {item.receiptPhotoUri ? (
          <View style={styles.receiptAttachedRow}>
            <SafeImage
              uri={item.receiptPhotoUri}
              style={styles.receiptThumb}
              placeholderType="landscape"
            />
            <View style={styles.receiptAttachedMeta}>
              <View style={styles.verifiedTag}>
                <ShieldCheck size={12} color="#16A34A" strokeWidth={2.4} />
                <AppText style={styles.verifiedTagText}>Receipt Attached</AppText>
              </View>
              <AppText style={styles.receiptAttachedSub}>Ready for verification</AppText>
            </View>

            <View style={styles.receiptActions}>
              <TouchableOpacity
                style={styles.receiptActionBtn}
                onPress={() => onUpdate({ receiptPhotoUri: SAMPLE_RECEIPT_URL })}
                activeOpacity={0.7}
              >
                <RotateCcw size={13} color="#475569" strokeWidth={2.2} />
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.receiptActionBtn, styles.receiptDeleteBtn]}
                onPress={() => onUpdate({ receiptPhotoUri: undefined })}
                activeOpacity={0.7}
              >
                <Trash2 size={13} color="#EF4444" strokeWidth={2.2} />
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.attachReceiptBtn}
            onPress={() => onUpdate({ receiptPhotoUri: SAMPLE_RECEIPT_URL })}
            activeOpacity={0.75}
          >
            <Camera size={15} color={Colors.primary} strokeWidth={2.2} />
            <AppText style={styles.attachReceiptBtnText}>Attach Item Bill / Receipt</AppText>
          </TouchableOpacity>
        )}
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  categoryIconCircle: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  titleBadgeRow: {
    gap: 2,
  },
  itemNumberBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  itemNumberText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
    color: Colors.primary,
    letterSpacing: 0.5,
  },
  categoryTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  deleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryPillsContainer: {
    marginHorizontal: -Spacing.md,
  },
  categoryPillsScroll: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: Spacing.md,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  categoryPillText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.medium,
    color: '#475569',
  },
  mileageCard: {
    backgroundColor: '#F0F9FF',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    padding: 10,
    gap: 8,
  },
  mileageTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mileageIconCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#E0F2FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mileageTopMeta: {
    flex: 1,
  },
  mileageTitle: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: '#0369A1',
  },
  mileageSub: {
    fontSize: FontSizes.s9,
    color: '#0284C7',
    marginTop: 1,
  },
  applyAutoBtn: {
    backgroundColor: '#0284C7',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
  },
  applyAutoBtnText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
  },
  overrideToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 4,
    borderTopWidth: 0.5,
    borderTopColor: '#BAE6FD',
  },
  overrideCheckbox: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#0284C7',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  overrideCheckboxActive: {
    backgroundColor: '#0284C7',
  },
  overrideCheckmark: {
    width: 6,
    height: 6,
    borderRadius: 1,
    backgroundColor: '#FFFFFF',
  },
  overrideToggleText: {
    fontSize: FontSizes.s9,
    color: '#0369A1',
    fontFamily: Fonts.medium,
    flex: 1,
  },
  overrideFieldsBox: {
    gap: 8,
    paddingTop: 6,
  },
  overrideInputGroup: {
    gap: 4,
  },
  overrideInputLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.semiBold,
    color: '#0369A1',
  },
  requiredStar: {
    color: '#EF4444',
  },
  overrideInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: FontSizes.xs,
    color: '#0F172A',
  },
  overrideReasonInput: {
    minHeight: 40,
  },
  inputGroup: {
    gap: 6,
  },
  inputHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  inputLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#64748B',
    letterSpacing: 0.5,
  },
  amountPreview: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
  amountInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
  },
  currencyPrefixBox: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#EFF6FF',
    borderRightWidth: 1,
    borderRightColor: '#DBEAFE',
  },
  currencyPrefixText: {
    fontSize: FontSizes.lg,
    fontFamily: Fonts.extraBold,
    color: Colors.primary,
  },
  amountInput: {
    flex: 1,
    fontSize: FontSizes.lg,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  quickChipsRow: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
    paddingTop: 2,
  },
  quickChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  quickChipText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#334155',
  },
  quickChipClear: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  quickChipClearText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#EF4444',
  },
  descriptionInput: {
    backgroundColor: '#F8FAFC',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: FontSizes.sm,
    color: '#0F172A',
    minHeight: 46,
  },
  receiptSection: {
    paddingTop: 2,
  },
  attachReceiptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#EFF6FF',
    paddingVertical: 9,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderStyle: 'dashed',
  },
  attachReceiptBtnText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: Colors.primary,
  },
  receiptAttachedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: Radius.md,
    padding: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 10,
  },
  receiptThumb: {
    width: 44,
    height: 44,
    borderRadius: 6,
  },
  receiptAttachedMeta: {
    flex: 1,
  },
  verifiedTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  verifiedTagText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: '#16A34A',
  },
  receiptAttachedSub: {
    fontSize: FontSizes.s9,
    color: '#64748B',
    marginTop: 2,
  },
  receiptActions: {
    flexDirection: 'row',
    gap: 6,
  },
  receiptActionBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  receiptDeleteBtn: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FECACA',
  },
});
