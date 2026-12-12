import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Modal, TouchableOpacity, ScrollView, Platform, KeyboardAvoidingView } from 'react-native';
import { showToast } from '../../../store/actions/toast';
import {
  X,
  Plus,
  Edit3,
  Camera,
  RotateCcw,
  Trash2,
  ShieldCheck,
  Calculator,
  Check,
  FileText,
} from 'lucide-react-native';
import { ExpenseCategory, ExpenseDraftEntry } from '../../../types/expense';
import { EXPENSE_CATEGORIES, getCategoryMeta } from './ExpenseCategoryIcons';
import { SafeImage } from '../../../components/common/SafeImage';
import { Colors, Radius, Spacing, Shadow, Fonts, FontSizes } from '../../../theme';
import { AppText, AppTextInput } from '../../../components/common';

export interface CreateExpenseModalProps {
  visible: boolean;
  onClose: () => void;
  onSave: (expense: ExpenseDraftEntry) => void;
  initialData?: ExpenseDraftEntry | null;
  autoGpsDistanceKm: number;
  mileageRatePerKm: number;
  claimId?: string;
}

const SAMPLE_RECEIPT_URL =
  'https://images.unsplash.com/photo-1607344645866-009c320c5ab8?w=500&auto=format&fit=crop&q=60';

const QUICK_AMOUNTS = [100, 200, 500, 1000];

export const CreateExpenseModal: React.FC<CreateExpenseModalProps> = ({
  visible,
  onClose,
  onSave,
  initialData,
  autoGpsDistanceKm,
  mileageRatePerKm,
  claimId,
}) => {
  const [category, setCategory] = useState<ExpenseCategory>('fuel');
  const [amount, setAmount] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [receiptPhotoUri, setReceiptPhotoUri] = useState<string | undefined>(undefined);
  const [isMileageOverridden, setIsMileageOverridden] = useState<boolean>(false);
  const [overrideDistance, setOverrideDistance] = useState<string>('');
  const [overrideReason, setOverrideReason] = useState<string>('');

  // Sync state when modal opens or initialData changes
  useEffect(() => {
    if (visible) {
      if (initialData) {
        setCategory(initialData.category);
        setAmount(initialData.amount || '');
        setDescription(initialData.description || '');
        setReceiptPhotoUri(initialData.receiptPhotoUri);
        setIsMileageOverridden(Boolean(initialData.isMileageOverridden));
        setOverrideDistance(initialData.overrideDistance || '');
        setOverrideReason(initialData.overrideReason || '');
      } else {
        // Reset to default for new expense
        const defaultAmt = Math.round(autoGpsDistanceKm * mileageRatePerKm);
        setCategory('fuel');
        setAmount(String(defaultAmt));
        setDescription('');
        setReceiptPhotoUri(SAMPLE_RECEIPT_URL);
        setIsMileageOverridden(false);
        setOverrideDistance('');
        setOverrideReason('');
      }
    }
  }, [visible, initialData, autoGpsDistanceKm, mileageRatePerKm]);

  const currentCategoryMeta = getCategoryMeta(category);

  // Mileage Calculation for Fuel
  const activeMileageDistance = isMileageOverridden
    ? parseFloat(overrideDistance || '0') || autoGpsDistanceKm
    : autoGpsDistanceKm;

  const autoMileageAmount = Math.round(activeMileageDistance * mileageRatePerKm);

  const handleQuickAdd = (addVal: number) => {
    const cur = parseFloat(amount) || 0;
    setAmount(String(cur + addVal));
  };

  const handleApplyAutoMileage = () => {
    setAmount(String(autoMileageAmount));
  };

  const handleSelectCategory = (newCat: ExpenseCategory) => {
    setCategory(newCat);
    if (newCat === 'fuel' && (!amount || amount === '0')) {
      setAmount(String(autoMileageAmount));
    }
  };

  const handleSubmit = () => {
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0) {
      showToast('Missing Amount', 'Please enter a valid expense amount.', 'error');
      return;
    }

    if (!description.trim()) {
      showToast('Missing Description', 'Please enter a description or remark for this expense.', 'error');
      return;
    }

    if (category === 'fuel' && isMileageOverridden && !overrideReason.trim()) {
      showToast(
        'Override Reason Required',
        'Please enter a mandatory reason for overriding the GPS distance.',
        'error'
      );
      return;
    }

    const payload: ExpenseDraftEntry = {
      id: initialData?.id || `item-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      category,
      amount,
      description: description.trim(),
      receiptPhotoUri,
      isMileageOverridden: category === 'fuel' ? isMileageOverridden : false,
      overrideDistance: category === 'fuel' && isMileageOverridden ? overrideDistance : undefined,
      overrideReason: category === 'fuel' && isMileageOverridden ? overrideReason.trim() : undefined,
    };

    onSave(payload);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.modalOverlay}
      >
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={onClose}
        />

        <View style={styles.sheetContainer}>
          {/* Header */}
          <View style={styles.sheetHeader}>
            <View style={styles.sheetTitleGroup}>
              <View
                style={[
                  styles.headerIconCircle,
                  {
                    backgroundColor: currentCategoryMeta.bgColor,
                    borderColor: currentCategoryMeta.borderColor,
                  },
                ]}
              >
                {initialData ? (
                  <Edit3 size={18} color={currentCategoryMeta.color} strokeWidth={2.4} />
                ) : (
                  <Plus size={18} color={currentCategoryMeta.color} strokeWidth={2.6} />
                )}
              </View>
              <View>
                <AppText style={styles.sheetTitle}>
                  {initialData ? 'Edit Expense Item' : 'Create New Expense'}
                </AppText>
                {claimId ? (
                  <View style={styles.claimBadgeRow}>
                    <FileText size={11} color="#64748B" strokeWidth={2.2} />
                    <AppText style={styles.sheetSubtitle}>{claimId}</AppText>
                  </View>
                ) : (
                  <AppText style={styles.sheetSubtitle}>Enter expense details below</AppText>
                )}
              </View>
            </View>

            <TouchableOpacity
              style={styles.closeBtn}
              onPress={onClose}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <X size={18} color="#64748B" strokeWidth={2.4} />
            </TouchableOpacity>
          </View>

          {/* Form Content */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
          >
            {/* 1. Category Selection */}
            <View style={styles.fieldSection}>
              <AppText style={styles.fieldLabel}>EXPENSE CATEGORY</AppText>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryScroll}
              >
                {EXPENSE_CATEGORIES.map((cat) => {
                  const isSelected = category === cat.id;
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
                      onPress={() => handleSelectCategory(cat.id)}
                      activeOpacity={0.7}
                    >
                      {cat.icon(14, isSelected ? cat.color : '#64748B')}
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

            {/* 2. Fuel Mileage Auto-Calculator (if Fuel) */}
            {category === 'fuel' && (
              <View style={styles.mileageCard}>
                <View style={styles.mileageTopRow}>
                  <View style={styles.mileageIconCircle}>
                    <Calculator size={14} color="#0284C7" strokeWidth={2.4} />
                  </View>
                  <View style={styles.mileageTopMeta}>
                    <AppText style={styles.mileageTitle}>GPS Auto-Distance Route</AppText>
                    <AppText style={styles.mileageSub}>
                      {autoGpsDistanceKm} km @ ₹{mileageRatePerKm}/km = ₹{autoMileageAmount}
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
                  onPress={() => setIsMileageOverridden(!isMileageOverridden)}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.overrideCheckbox,
                      isMileageOverridden && styles.overrideCheckboxActive,
                    ]}
                  >
                    {isMileageOverridden && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                  </View>
                  <AppText style={styles.overrideToggleText}>
                    Manual distance override (requires reason)
                  </AppText>
                </TouchableOpacity>

                {/* Override Fields */}
                {isMileageOverridden && (
                  <View style={styles.overrideFieldsBox}>
                    <View style={styles.overrideInputGroup}>
                      <AppText style={styles.overrideInputLabel}>Actual Distance (km)</AppText>
                      <AppTextInput
                        style={styles.overrideInput}
                        keyboardType="numeric"
                        placeholder={String(autoGpsDistanceKm)}
                        value={overrideDistance}
                        onChangeText={(val) => {
                          setOverrideDistance(val);
                          const newKm = parseFloat(val) || autoGpsDistanceKm;
                          setAmount(String(Math.round(newKm * mileageRatePerKm)));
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
                        placeholder="e.g. Detour due to road repair"
                        value={overrideReason}
                        onChangeText={setOverrideReason}
                        placeholderTextColor="#94A3B8"
                      />
                    </View>
                  </View>
                )}
              </View>
            )}

            {/* 3. Amount Input Section */}
            <View style={styles.fieldSection}>
              <View style={styles.fieldHeaderRow}>
                <AppText style={styles.fieldLabel}>EXPENSE AMOUNT (INR)</AppText>
                {amount ? (
                  <AppText style={styles.amountPreview}>
                    ₹ {parseFloat(amount || '0').toLocaleString('en-IN')}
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
                  value={amount}
                  onChangeText={setAmount}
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
                {Boolean(amount && amount !== '0') && (
                  <TouchableOpacity
                    style={[styles.quickChip, styles.quickChipClear]}
                    onPress={() => setAmount('')}
                    activeOpacity={0.7}
                  >
                    <AppText style={styles.quickChipClearText}>Clear</AppText>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* 4. Description Input Section */}
            <View style={styles.fieldSection}>
              <AppText style={styles.fieldLabel}>DESCRIPTION / REMARKS</AppText>
              <AppTextInput
                style={styles.descriptionInput}
                placeholder="e.g. Site inspection fuel, toll plaza, client lunch..."
                value={description}
                onChangeText={setDescription}
                placeholderTextColor="#94A3B8"
                multiline
                numberOfLines={3}
              />
            </View>

            {/* 5. Receipt / Bill Photo Attachment */}
            <View style={styles.fieldSection}>
              <AppText style={styles.fieldLabel}>RECEIPT / BILL EVIDENCE</AppText>
              {receiptPhotoUri ? (
                <View style={styles.receiptAttachedRow}>
                  <SafeImage
                    uri={receiptPhotoUri}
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
                      onPress={() => setReceiptPhotoUri(SAMPLE_RECEIPT_URL)}
                      activeOpacity={0.7}
                    >
                      <RotateCcw size={13} color="#475569" strokeWidth={2.2} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.receiptActionBtn, styles.receiptDeleteBtn]}
                      onPress={() => setReceiptPhotoUri(undefined)}
                      activeOpacity={0.7}
                    >
                      <Trash2 size={13} color="#EF4444" strokeWidth={2.2} />
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.attachReceiptBtn}
                  onPress={() => setReceiptPhotoUri(SAMPLE_RECEIPT_URL)}
                  activeOpacity={0.75}
                >
                  <Camera size={16} color={Colors.primary} strokeWidth={2.2} />
                  <AppText style={styles.attachReceiptBtnText}>Attach Item Bill / Receipt</AppText>
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>

          {/* Bottom Actions */}
          <View style={styles.sheetFooter}>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <AppText style={styles.cancelBtnText}>Cancel</AppText>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.saveBtn}
              onPress={handleSubmit}
              activeOpacity={0.85}
            >
              <Check size={16} color="#FFFFFF" strokeWidth={2.6} />
              <AppText style={styles.saveBtnText}>
                {initialData ? 'Save Changes' : 'Add to Expense List'}
              </AppText>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  sheetContainer: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    maxHeight: '90%',
    paddingBottom: Platform.OS === 'ios' ? 24 : Spacing.md,
    ...Shadow.card,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  sheetTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  headerIconCircle: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  sheetTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  claimBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  sheetSubtitle: {
    fontSize: FontSizes.xs,
    color: '#64748B',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: Spacing.md,
    gap: 16,
  },
  fieldSection: {
    gap: 6,
  },
  fieldHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  fieldLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
    color: '#64748B',
    letterSpacing: 0.6,
  },
  amountPreview: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
  categoryScroll: {
    gap: 8,
    paddingVertical: 4,
  },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  categoryPillText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: '#475569',
  },
  mileageCard: {
    backgroundColor: '#F0F9FF',
    borderRadius: Radius.md,
    padding: 12,
    borderWidth: 1,
    borderColor: '#BAE6FD',
    gap: 10,
  },
  mileageTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  mileageIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 7,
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
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.sm,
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
    borderTopWidth: 1,
    borderTopColor: '#E0F2FE',
  },
  overrideCheckbox: {
    width: 18,
    height: 18,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: '#94A3B8',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  overrideCheckboxActive: {
    backgroundColor: '#0284C7',
    borderColor: '#0284C7',
  },
  overrideToggleText: {
    fontSize: FontSizes.xs,
    color: '#334155',
    fontFamily: Fonts.medium,
  },
  overrideFieldsBox: {
    gap: 8,
    paddingTop: 4,
  },
  overrideInputGroup: {
    gap: 4,
  },
  overrideInputLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#475569',
  },
  requiredStar: {
    color: '#EF4444',
  },
  overrideInput: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: FontSizes.xs,
    color: '#0F172A',
  },
  overrideReasonInput: {
    minHeight: 44,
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
    paddingVertical: 12,
    backgroundColor: '#F1F5F9',
    borderRightWidth: 1,
    borderRightColor: '#E2E8F0',
  },
  currencyPrefixText: {
    fontSize: FontSizes.lg,
    fontFamily: Fonts.extraBold,
    color: '#334155',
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
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4,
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
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: '#334155',
  },
  quickChipClear: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FECACA',
  },
  quickChipClearText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: '#DC2626',
  },
  descriptionInput: {
    backgroundColor: '#F8FAFC',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    fontSize: FontSizes.sm,
    color: '#0F172A',
    minHeight: 70,
    textAlignVertical: 'top',
  },
  attachReceiptBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: Radius.md,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderStyle: 'dashed',
  },
  attachReceiptBtnText: {
    fontSize: FontSizes.sm,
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
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#16A34A',
  },
  receiptAttachedSub: {
    fontSize: FontSizes.s9,
    color: '#64748B',
    marginTop: 1,
  },
  receiptActions: {
    flexDirection: 'row',
    alignItems: 'center',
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
    borderColor: '#FEE2E2',
    backgroundColor: '#FEF2F2',
  },
  sheetFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: Spacing.md,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  cancelBtn: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: Radius.md,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.semiBold,
    color: '#475569',
  },
  saveBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: Radius.md,
    backgroundColor: Colors.primary,
    ...Shadow.button,
  },
  saveBtnText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
  },
});
