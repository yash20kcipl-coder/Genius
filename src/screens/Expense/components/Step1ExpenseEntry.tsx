import { View, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import {
  ArrowRight,
  FileText,
  Check,
  ChevronDown,
  Search,
  Plus,
  Trash2,
  Layers,
} from 'lucide-react-native';
import React, { useState, useMemo } from 'react';
import { ExpenseDraftEntry } from '../../../types/expense';
import { EXPENSE_CATEGORIES } from './ExpenseCategoryIcons';
import { Colors, Radius, Spacing, Shadow, getAccentBorder, Fonts, FontSizes } from '../../../theme';
import { AppText, AppTextInput } from '../../../components/common';

export interface ClaimOption {
  id: string;
  insured: string;
  insurer: string;
}

interface Step1ExpenseEntryProps {
  items: ExpenseDraftEntry[];
  activeItemIndex: number;
  onSelectActiveItem: (index: number) => void;
  onAddItem: () => void;
  onDeleteItem: (index: number) => void;
  onUpdateItem: (index: number, updates: Partial<ExpenseDraftEntry>) => void;
  selectedClaimId: string;
  onSelectClaimId: (claimId: string) => void;
  claims: ClaimOption[];
  onNext: () => void;
}

const QUICK_AMOUNTS = [100, 200, 500, 1000];

export const Step1ExpenseEntry: React.FC<Step1ExpenseEntryProps> = ({
  items,
  activeItemIndex,
  onSelectActiveItem,
  onAddItem,
  onDeleteItem,
  onUpdateItem,
  selectedClaimId,
  onSelectClaimId,
  claims,
  onNext,
}) => {
  const [categoryDropdownOpen, setCategoryDropdownOpen] = useState(false);
  const [categorySearchQuery, setCategorySearchQuery] = useState('');
  const [claimDropdownOpen, setClaimDropdownOpen] = useState(false);

  const selectedClaim = claims.find((c) => c.id === selectedClaimId);
  const activeItem = items[activeItemIndex] || items[0];

  const handleQuickAdd = (addVal: number) => {
    const cur = parseFloat(activeItem.amount) || 0;
    onUpdateItem(activeItemIndex, { amount: String(cur + addVal) });
  };

  const totalBatchAmount = useMemo(() => {
    return items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
  }, [items]);

  const currentCategoryMeta =
    EXPENSE_CATEGORIES.find((c) => c.id === activeItem.category) ||
    EXPENSE_CATEGORIES[0];

  const filteredCategories = EXPENSE_CATEGORIES.filter((c) =>
    c.label.toLowerCase().includes(categorySearchQuery.trim().toLowerCase())
  );

  return (
    <View style={styles.container}>
      {/* ── 0. Multi-Expense Tab Bar & Batch Counter ──────── */}
      <View style={styles.batchHeaderCard}>
        <View style={styles.batchHeaderTop}>
          <View style={styles.batchHeaderTitleRow}>
            <View style={styles.batchIconCircle}>
              <Layers size={15} color={Colors.primary} strokeWidth={2.4} />
            </View>
            <View>
              <AppText style={styles.batchHeaderTitle}>Expense Items ({items.length})</AppText>
              <AppText style={styles.batchHeaderSubtitle}>
                Batch Total: ₹{totalBatchAmount.toLocaleString('en-IN')}
              </AppText>
            </View>
          </View>

          <TouchableOpacity
            style={styles.addAnotherBtn}
            onPress={onAddItem}
            activeOpacity={0.75}
          >
            <Plus size={14} color="#FFFFFF" strokeWidth={2.6} />
            <AppText style={styles.addAnotherBtnText}>Add Item</AppText>
          </TouchableOpacity>
        </View>

        {/* Horizontal Item Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.itemTabsRow}
        >
          {items.map((item, index) => {
            const isTabActive = index === activeItemIndex;
            const meta = EXPENSE_CATEGORIES.find((c) => c.id === item.category) || EXPENSE_CATEGORIES[0];
            const itemAmt = parseFloat(item.amount) || 0;

            return (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.itemTabPill,
                  isTabActive && styles.itemTabPillActive,
                ]}
                onPress={() => onSelectActiveItem(index)}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.tabMicroIcon,
                    { backgroundColor: meta.bgColor },
                  ]}
                >
                  {meta.icon(11, meta.color)}
                </View>
                <AppText
                  style={[
                    styles.itemTabText,
                    isTabActive && styles.itemTabTextActive,
                  ]}
                >
                  Item {index + 1}
                </AppText>
                {itemAmt > 0 && (
                  <AppText
                    style={[
                      styles.itemTabAmount,
                      isTabActive && styles.itemTabAmountActive,
                    ]}
                  >
                    ₹{itemAmt}
                  </AppText>
                )}
                {items.length > 1 && (
                  <TouchableOpacity
                    style={styles.tabDeleteBtn}
                    onPress={() => onDeleteItem(index)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <Trash2
                      size={11}
                      color={isTabActive ? '#FFFFFF' : '#94A3B8'}
                      strokeWidth={2.2}
                    />
                  </TouchableOpacity>
                )}
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* ── 1. Category Selector Dropdown Card ─────────────── */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <AppText style={styles.sectionLabel}>
            EXPENSE CATEGORY (ITEM {activeItemIndex + 1})
          </AppText>
          <AppText style={styles.sectionSub}>Select category type</AppText>
        </View>

        {/* Selected Category Trigger Button */}
        <TouchableOpacity
          style={[
            styles.categoryDropdownTrigger,
            categoryDropdownOpen && styles.categoryDropdownTriggerActive,
          ]}
          onPress={() => setCategoryDropdownOpen(!categoryDropdownOpen)}
          activeOpacity={0.8}
        >
          <View style={styles.categoryTriggerLeft}>
            <View
              style={[
                styles.categoryTriggerIconBox,
                {
                  backgroundColor: currentCategoryMeta.bgColor,
                  borderColor: currentCategoryMeta.borderColor,
                },
              ]}
            >
              {currentCategoryMeta.icon(18, currentCategoryMeta.color)}
            </View>
            <View>
              <AppText style={styles.categoryTriggerTitle}>
                {currentCategoryMeta.label}
              </AppText>
              <AppText style={styles.categoryTriggerHint}>
                Tap to change category
              </AppText>
            </View>
          </View>
          <ChevronDown
            size={18}
            color="#64748B"
            strokeWidth={2.2}
            style={categoryDropdownOpen ? { transform: [{ rotate: '180deg' }] } : undefined}
          />
        </TouchableOpacity>

        {/* Dropdown Menu Container */}
        {categoryDropdownOpen && (
          <View style={styles.categoryDropdownMenu}>
            {/* Search Input for fast category filtering */}
            <View style={styles.categorySearchContainer}>
              <Search size={14} color="#94A3B8" strokeWidth={2.2} />
              <AppTextInput
                style={styles.categorySearchInput}
                placeholder="Search categories..."
                placeholderTextColor="#94A3B8"
                value={categorySearchQuery}
                onChangeText={setCategorySearchQuery}
                autoCorrect={false}
              />
              {categorySearchQuery.length > 0 && (
                <TouchableOpacity
                  onPress={() => setCategorySearchQuery('')}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <AppText style={styles.categoryClearSearchText}>Clear</AppText>
                </TouchableOpacity>
              )}
            </View>

            {/* Category Options List */}
            <View style={styles.categoryItemsList}>
              {filteredCategories.length === 0 ? (
                <View style={styles.emptyCategoriesBox}>
                  <AppText style={styles.emptyCategoriesText}>
                    No matching categories found
                  </AppText>
                </View>
              ) : (
                filteredCategories.map((cat) => {
                  const isSelected = activeItem.category === cat.id;
                  return (
                    <TouchableOpacity
                      key={cat.id}
                      style={[
                        styles.categoryOptionItem,
                        isSelected && styles.categoryOptionItemSelected,
                      ]}
                      onPress={() => {
                        onUpdateItem(activeItemIndex, { category: cat.id });
                        setCategoryDropdownOpen(false);
                        setCategorySearchQuery('');
                      }}
                      activeOpacity={0.7}
                    >
                      <View style={styles.categoryOptionLeft}>
                        <View
                          style={[
                            styles.categoryOptionIconCircle,
                            {
                              backgroundColor: cat.bgColor,
                              borderColor: cat.borderColor,
                            },
                          ]}
                        >
                          {cat.icon(16, cat.color)}
                        </View>
                        <AppText
                          style={[
                            styles.categoryOptionTitle,
                            isSelected && styles.categoryOptionTitleSelected,
                          ]}
                        >
                          {cat.label}
                        </AppText>
                      </View>

                      {isSelected ? (
                        <View style={styles.categoryOptionSelectedBadge}>
                          <Check size={13} color="#FFFFFF" strokeWidth={3} />
                        </View>
                      ) : (
                        <View style={styles.categoryOptionRadioUnchecked} />
                      )}
                    </TouchableOpacity>
                  );
                })
              )}
            </View>
          </View>
        )}
      </View>

      {/* ── 2. Amount Input Card ──────────────────────────── */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <AppText style={styles.sectionLabel}>EXPENSE AMOUNT</AppText>
          <AppText style={styles.sectionSub}>Enter total bill value</AppText>
        </View>

        <View style={styles.amountInputContainer}>
          <AppText style={styles.currencyPrefix}>₹</AppText>
          <AppTextInput
            style={styles.amountTextInput}
            value={activeItem.amount}
            onChangeText={(text) => onUpdateItem(activeItemIndex, { amount: text })}
            keyboardType="numeric"
            placeholder="0"
            placeholderTextColor="#94A3B8"
          />
        </View>

        {/* Quick Amount Pills */}
        <View style={styles.quickAmountRow}>
          {QUICK_AMOUNTS.map((addVal) => (
            <TouchableOpacity
              key={addVal}
              style={styles.quickAmountPill}
              onPress={() => handleQuickAdd(addVal)}
              activeOpacity={0.7}
            >
              <AppText style={styles.quickAmountPillText}>+₹{addVal}</AppText>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={[styles.quickAmountPill, styles.quickAmountClear]}
            onPress={() => onUpdateItem(activeItemIndex, { amount: '' })}
            activeOpacity={0.7}
          >
            <AppText style={styles.quickAmountClearText}>Clear</AppText>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── 3. Description & Claim Details Card ───────────── */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <AppText style={styles.sectionLabel}>PURPOSE & CLAIM LINK</AppText>
          <AppText style={styles.sectionSub}>Provide details and linked file</AppText>
        </View>

        {/* Description Input */}
        <View style={styles.fieldBlock}>
          <AppText style={styles.fieldLabel}>DESCRIPTION / PURPOSE</AppText>
          <AppTextInput
            style={styles.textInputArea}
            value={activeItem.description}
            onChangeText={(text) => onUpdateItem(activeItemIndex, { description: text })}
            placeholder="e.g. Fuel for site inspection or hotel invoice"
            placeholderTextColor="#94A3B8"
            multiline
            numberOfLines={2}
          />
        </View>

        {/* Associated Claim ID Selector */}
        <View style={styles.fieldBlock}>
          <AppText style={styles.fieldLabel}>ASSOCIATED CLAIM / VISIT</AppText>
          <TouchableOpacity
            style={styles.claimDropdownBtn}
            onPress={() => setClaimDropdownOpen(!claimDropdownOpen)}
            activeOpacity={0.8}
          >
            <View style={styles.claimDropdownLeft}>
              <View style={styles.claimIconCircle}>
                <FileText size={15} color={Colors.primary} strokeWidth={2.2} />
              </View>
              <View>
                <AppText style={styles.claimDropdownText}>{selectedClaimId}</AppText>
                {selectedClaim && (
                  <AppText style={styles.claimDropdownSub}>
                    {selectedClaim.insured} • {selectedClaim.insurer}
                  </AppText>
                )}
              </View>
            </View>
            <ChevronDown
              size={16}
              color="#64748B"
              strokeWidth={2.2}
            />
          </TouchableOpacity>

          {/* Dropdown Options */}
          {claimDropdownOpen && (
            <View style={styles.claimDropdownList}>
              {claims.map((c) => {
                const isSelected = selectedClaimId === c.id;
                return (
                  <TouchableOpacity
                    key={c.id}
                    style={[
                      styles.claimDropdownItem,
                      isSelected && styles.claimDropdownItemSelected,
                    ]}
                    onPress={() => {
                      onSelectClaimId(c.id);
                      setClaimDropdownOpen(false);
                    }}
                  >
                    <View>
                      <AppText style={styles.claimItemClaimId}>{c.id}</AppText>
                      <AppText style={styles.claimItemInsured}>
                        {c.insured} • {c.insurer}
                      </AppText>
                    </View>
                    {isSelected && (
                      <Check size={14} color={Colors.primary} strokeWidth={2.8} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>
      </View>

      {/* ── 4. Next Button CTA ────────────────────────────── */}
      <TouchableOpacity
        style={styles.primaryActionButton}
        onPress={onNext}
        activeOpacity={0.85}
      >
        <AppText style={styles.primaryActionButtonText}>Next Step</AppText>
        <ArrowRight size={16} color="#FFFFFF" strokeWidth={2.4} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 14,
  },
  batchHeaderCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: 12,
    ...getAccentBorder(Colors.primary, { baseWidth: 0.5 }),
    gap: 10,
    ...Shadow.card,
  },
  batchHeaderTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  batchHeaderTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  batchIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  batchHeaderTitle: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  batchHeaderSubtitle: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.semiBold,
    color: Colors.primary,
  },
  addAnotherBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  addAnotherBtnText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
  },
  itemTabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 2,
  },
  itemTabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  itemTabPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  tabMicroIcon: {
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTabText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#475569',
  },
  itemTabTextActive: {
    color: '#FFFFFF',
  },
  itemTabAmount: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
    color: '#0284C7',
  },
  itemTabAmountActive: {
    color: '#E0F2FE',
  },
  tabDeleteBtn: {
    padding: 2,
    marginLeft: 2,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 0.5,
    borderColor: '#E2E8F0',
    gap: 12,
    ...Shadow.card,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    paddingBottom: 2,
  },
  sectionLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
    color: '#1E293B',
    letterSpacing: 0.6,
  },
  sectionSub: {
    fontSize: FontSizes.s9,
    color: '#94A3B8',
    fontFamily: Fonts.medium,
  },
  categoryDropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  categoryDropdownTriggerActive: {
    borderColor: Colors.primary,
    backgroundColor: '#EFF6FF',
  },
  categoryTriggerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  categoryTriggerIconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  categoryTriggerTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  categoryTriggerHint: {
    fontSize: FontSizes.s9,
    color: '#64748B',
    marginTop: 1,
  },
  categoryDropdownMenu: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 2,
    overflow: 'hidden',
    ...Shadow.card,
  },
  categorySearchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingHorizontal: 12,
    height: 42,
    gap: 8,
  },
  categorySearchInput: {
    flex: 1,
    fontSize: FontSizes.sm,
    color: '#0F172A',
    paddingVertical: 0,
  },
  categoryClearSearchText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
  categoryItemsList: {
    maxHeight: 240,
  },
  emptyCategoriesBox: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCategoriesText: {
    fontSize: FontSizes.xs,
    color: '#94A3B8',
    fontFamily: Fonts.medium,
  },
  categoryOptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  categoryOptionItemSelected: {
    backgroundColor: '#EFF6FF',
  },
  categoryOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  categoryOptionIconCircle: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  categoryOptionTitle: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.semiBold,
    color: '#334155',
  },
  categoryOptionTitleSelected: {
    color: Colors.primary,
    fontFamily: Fonts.bold,
  },
  categoryOptionSelectedBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryOptionRadioUnchecked: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#CBD5E1',
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 14,
    height: 54,
  },
  currencyPrefix: {
    fontSize: FontSizes.xxl,
    fontFamily: Fonts.extraBold,
    color: Colors.primary,
    marginRight: 8,
  },
  amountTextInput: {
    flex: 1,
    fontSize: FontSizes.xxl,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
  },
  quickAmountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  quickAmountPill: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  quickAmountPillText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
  quickAmountClear: {
    backgroundColor: '#F1F5F9',
    borderColor: '#E2E8F0',
  },
  quickAmountClearText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: '#64748B',
  },
  fieldBlock: {
    gap: 6,
  },
  fieldLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#64748B',
    letterSpacing: 0.5,
  },
  textInputArea: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 11,
    fontSize: FontSizes.md,
    color: '#0F172A',
    minHeight: 62,
    textAlignVertical: 'top',
  },
  claimDropdownBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  claimDropdownLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  claimIconCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  claimDropdownText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  claimDropdownSub: {
    fontSize: FontSizes.s9,
    color: '#64748B',
    marginTop: 1,
  },
  claimDropdownList: {
    backgroundColor: Colors.white,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginTop: 4,
    overflow: 'hidden',
    ...Shadow.card,
  },
  claimDropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  claimDropdownItemSelected: {
    backgroundColor: '#EFF6FF',
  },
  claimItemClaimId: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  claimItemInsured: {
    fontSize: FontSizes.s9,
    color: '#64748B',
    marginTop: 2,
  },
  primaryActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 4,
    ...Shadow.button,
  },
  primaryActionButtonText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
  },
});
