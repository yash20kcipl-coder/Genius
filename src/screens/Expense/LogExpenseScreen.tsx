import {
  Plus,
  Send,
  FileText,
  ChevronDown,
  Check,
  MapPin,
  Layers,
  Receipt,
} from 'lucide-react-native';
import {
  NewExpensePayload,
  ExpenseDraftEntry,
} from '../../types/expense';
import {
  addExpenseAction,
  addMultipleExpensesAction,
} from '../../store/actions/expense';
import { RootStackParamList } from '../../types';
import React, { useState, useMemo } from 'react';
import { AppText } from '../../components/common';
import { showToast } from '../../store/actions/toast';
import { useDispatch, useSelector } from 'react-redux';
import { Header } from '../../components/common/Header';
import { AppDispatch, RootState } from '../../store/store';
import { SafeView } from '../../components/common/SafeView';
import { ClaimOption } from './components/Step1ExpenseEntry';
import { ScrollView } from '../../components/common/ScrollView';
import { getCategoryMeta } from './components/ExpenseCategoryIcons';
import { CreateExpenseModal } from './components/CreateExpenseModal';
import { Step4ExpenseSuccess } from './components/Step4ExpenseSuccess';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ExpenseBatchItemCard } from './components/ExpenseBatchItemCard';
import { Colors, Radius, Spacing, Shadow, Fonts, FontSizes } from '../../theme';
import { View, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';

type Props = NativeStackScreenProps<RootStackParamList, 'LogExpense'>;

const MOCK_ACTIVE_CLAIMS: ClaimOption[] = [
  { id: 'IN98-FRPS-2608-0136', insured: 'Ramesh Patel', insurer: 'Shree Insurance' },
  { id: 'MH02-MOTR-2608-0412', insured: 'Priya Sharma', insurer: 'HDFC ERGO' },
  { id: 'DL04-FIRE-2608-0889', insured: 'Aarav Mehta', insurer: 'ICICI Lombard' },
];

const SAMPLE_RECEIPT_URL =
  'https://images.unsplash.com/photo-1607344645866-009c320c5ab8?w=500&auto=format&fit=crop&q=60';

export const LogExpenseScreen: React.FC<Props> = ({ navigation, route }) => {
  const dispatch = useDispatch<AppDispatch>();
  const {
    mileageRatePerKm,
    autoGpsDistanceKm,
    autoGpsLocation,
  } = useSelector((state: RootState) => state.expense);

  // Initial claim
  const initialClaim = route.params?.claimId || 'IN98-FRPS-2608-0136';
  const [selectedClaimId, setSelectedClaimId] = useState(initialClaim);
  const [claimDropdownOpen, setClaimDropdownOpen] = useState(false);

  // Submitted state (shows Step4 success)
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Multi-Expense Items State
  const [items, setItems] = useState<ExpenseDraftEntry[]>([
    {
      id: `item-${Date.now()}-0`,
      category: 'fuel',
      amount: String(Math.round(autoGpsDistanceKm * mileageRatePerKm)),
      description: 'Site inspection fuel & travel',
      receiptPhotoUri: SAMPLE_RECEIPT_URL,
    },
  ]);

  // Modal State for Create / Edit Expense Popup
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ExpenseDraftEntry | null>(null);

  const selectedClaim =
    MOCK_ACTIVE_CLAIMS.find((c) => c.id === selectedClaimId) ||
    MOCK_ACTIVE_CLAIMS[0];

  // Item Management Handlers
  const handleOpenCreateModal = () => {
    setEditingItem(null);
    setIsCreateModalOpen(true);
  };

  const handleOpenEditModal = (item: ExpenseDraftEntry) => {
    setEditingItem(item);
    setIsCreateModalOpen(true);
  };

  const handleSaveExpense = (savedItem: ExpenseDraftEntry) => {
    setItems((prev) => {
      const existingIndex = prev.findIndex((it) => it.id === savedItem.id);
      if (existingIndex >= 0) {
        const next = [...prev];
        next[existingIndex] = savedItem;
        showToast('Expense updated');
        return next;
      } else {
        showToast(`Added ${savedItem.category.toUpperCase()} expense`);
        return [...prev, savedItem];
      }
    });
  };

  const handleDeleteItem = (index: number) => {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
    showToast('Expense item removed');
  };

  const handleUpdateItem = (
    index: number,
    updates: Partial<ExpenseDraftEntry>
  ) => {
    setItems((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, ...updates } : item))
    );
  };

  // Live Batch Total
  const totalBatchAmount = useMemo(() => {
    return items.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
  }, [items]);

  // Submission Validation & Execution
  const handleSubmitAll = async () => {
    if (items.length === 0) {
      showToast(
        'No Expenses',
        'Please add at least one expense using the + button before submitting.',
        'info'
      );
      return;
    }

    // Validate each item
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      const amt = parseFloat(item.amount);
      if (!amt || amt <= 0) {
        showToast(
          'Missing Amount',
          `Please enter a valid amount for Expense #${i + 1} (${item.category.toUpperCase()}).`,
          'error'
        );
        return;
      }
      if (!item.description.trim()) {
        showToast(
          'Missing Description',
          `Please enter a description for Expense #${i + 1}.`,
          'error'
        );
        return;
      }
      if (
        item.category === 'fuel' &&
        item.isMileageOverridden &&
        !item.overrideReason?.trim()
      ) {
        showToast(
          'Override Reason Required',
          `Please enter a mandatory reason for the mileage distance override on Expense #${i + 1}.`,
          'error'
        );
        return;
      }
    }

    setIsSubmitting(true);

    const payloads: NewExpensePayload[] = items.map((item) => {
      const isFuel = item.category === 'fuel';
      const itemAmt = parseFloat(item.amount) || 0;
      const isOverridden = Boolean(item.isMileageOverridden);
      const activeDistance = isOverridden
        ? parseFloat(item.overrideDistance || '') || autoGpsDistanceKm
        : autoGpsDistanceKm;

      return {
        claimId: selectedClaimId,
        category: item.category,
        amount: itemAmt,
        description: item.description,
        receiptPhotoUri: item.receiptPhotoUri,
        gpsLocation: {
          latitude: autoGpsLocation.latitude,
          longitude: autoGpsLocation.longitude,
          address: autoGpsLocation.address,
          timestamp: new Date().toISOString(),
        },
        mileage: isFuel
          ? {
            journeyDistanceKm: autoGpsDistanceKm,
            ratePerKm: mileageRatePerKm,
            claimableAmount: itemAmt,
            isOverridden,
            overrideDistanceKm: isOverridden ? activeDistance : undefined,
            overrideReason: isOverridden ? item.overrideReason : undefined,
          }
          : undefined,
      };
    });

    if (payloads.length === 1) {
      await dispatch(addExpenseAction(payloads[0]));
    } else {
      await dispatch(addMultipleExpensesAction(payloads));
    }

    setIsSubmitting(false);
    setIsSubmitted(true);
    showToast(
      items.length > 1
        ? `${items.length} expenses submitted successfully`
        : 'Expense submitted successfully'
    );
  };

  const handleResetForAnother = () => {
    setItems([
      {
        id: `item-${Date.now()}-0`,
        category: 'fuel',
        amount: String(Math.round(autoGpsDistanceKm * mileageRatePerKm)),
        description: '',
      },
    ]);
    setIsSubmitted(false);
  };

  // If already submitted, show the success breakdown
  if (isSubmitted) {
    return (
      <SafeView hideTop style={styles.container}>
        <Header
          statusBarHidden
          title="Expenses Submitted"
          onBack={() => navigation.goBack()}
        />
        <ScrollView
          useThemeBackground={false}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <Step4ExpenseSuccess
            selectedClaimId={selectedClaimId}
            amount={totalBatchAmount}
            itemCount={items.length}
            items={items}
            categoryMeta={getCategoryMeta(items[0]?.category || 'fuel')}
            autoGpsLocation={autoGpsLocation}
            hasReceipt={items.some((it) => Boolean(it.receiptPhotoUri))}
            onViewHistory={() => navigation.navigate('ExpenseHistory')}
            onLogAnother={handleResetForAnother}
          />
        </ScrollView>
      </SafeView>
    );
  }

  return (
    <SafeView hideTop style={styles.container}>
      {/* ── 1. Top Header ─────────────────────────────────────── */}
      <Header
        statusBarHidden
        title={items.length > 1 ? `Log Expenses (${items.length})` : 'Log Expense'}
        onBack={() => navigation.goBack()}
      // rightAction={
      //   <TouchableOpacity
      //     style={styles.headerPlusBtn}
      //     onPress={handleOpenCreateModal}
      //     activeOpacity={0.75}
      //     accessibilityLabel="Add Expense"
      //   >
      //     <Plus size={18} color="#FFFFFF" strokeWidth={2.6} />
      //   </TouchableOpacity>
      // }
      />

      <ScrollView
        useThemeBackground={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ── 2. Claim Selector & GPS Header Bar ───────────────── */}
        <View style={styles.claimGpsCard}>
          {/* Claim Selector */}
          <View style={styles.claimSection}>
            <View style={styles.claimSectionHeader}>
              <AppText style={styles.cardMiniLabel}>ASSOCIATED CLAIM / VISIT</AppText>
              <AppText style={styles.verifiedTagText}>Active</AppText>
            </View>

            <TouchableOpacity
              style={styles.claimPickerBtn}
              onPress={() => setClaimDropdownOpen(!claimDropdownOpen)}
              activeOpacity={0.8}
            >
              <View style={styles.claimPickerLeft}>
                <View style={styles.claimIconCircle}>
                  <FileText size={16} color={Colors.primary} strokeWidth={2.3} />
                </View>
                <View style={styles.claimMeta}>
                  <AppText style={styles.claimIdText}>{selectedClaim.id}</AppText>
                  <AppText style={styles.claimSubText}>
                    {selectedClaim.insured} • {selectedClaim.insurer}
                  </AppText>
                </View>
              </View>
              <ChevronDown
                size={16}
                color="#64748B"
                strokeWidth={2.4}
                style={[
                  styles.dropdownChevron,
                  claimDropdownOpen && styles.dropdownChevronOpen,
                ]}
              />
            </TouchableOpacity>

            {/* Claim Dropdown Options */}
            {claimDropdownOpen && (
              <View style={styles.claimDropdownList}>
                {MOCK_ACTIVE_CLAIMS.map((c) => {
                  const isCur = c.id === selectedClaimId;
                  return (
                    <TouchableOpacity
                      key={c.id}
                      style={[
                        styles.claimDropdownItem,
                        isCur && styles.claimDropdownItemActive,
                      ]}
                      onPress={() => {
                        setSelectedClaimId(c.id);
                        setClaimDropdownOpen(false);
                      }}
                      activeOpacity={0.7}
                    >
                      <View style={styles.claimItemMeta}>
                        <AppText
                          style={[
                            styles.claimItemTitle,
                            isCur && styles.claimItemTitleActive,
                          ]}
                        >
                          {c.id}
                        </AppText>
                        <AppText style={styles.claimItemSub}>
                          {c.insured} • {c.insurer}
                        </AppText>
                      </View>
                      {isCur && <Check size={16} color={Colors.primary} strokeWidth={2.5} />}
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>

          {/* GPS Location Proof Badge */}
          <View style={styles.gpsBadgeRow}>
            <View style={styles.gpsBadgeLeft}>
              <View style={styles.gpsDot} />
              <MapPin size={13} color="#16A34A" strokeWidth={2.4} />
              <AppText style={styles.gpsAddressText} numberOfLines={1}>
                {autoGpsLocation.address}
              </AppText>
            </View>
            <View style={styles.gpsTag}>
              <AppText style={styles.gpsTagText}>SA-11 Verified</AppText>
            </View>
          </View>
        </View>

        {/* ── 3. Expense Items Header ──────────────────────────── */}
        <View style={styles.sectionHeaderRow}>
          <View style={styles.sectionTitleWithIcon}>
            <View style={styles.batchCountPill}>
              <Layers size={13} color={Colors.primary} strokeWidth={2.4} />
              <AppText style={styles.batchCountText}>{items.length} {items.length === 1 ? 'ITEM' : 'ITEMS'}</AppText>
            </View>
            <AppText style={styles.sectionTitle}>Expense Line Items</AppText>
          </View>

          <View style={styles.headerRightGroup}>
            <AppText style={styles.liveBatchTotal}>
              Total: ₹{totalBatchAmount.toLocaleString('en-IN')}
            </AppText>
            <TouchableOpacity
              style={styles.addMiniBtn}
              onPress={handleOpenCreateModal}
              activeOpacity={0.7}
            >
              <Plus size={13} color={Colors.primary} strokeWidth={2.6} />
              <AppText style={styles.addMiniBtnText}>Add</AppText>
            </TouchableOpacity>
          </View>
        </View>

        {/* ── 4. Vertical Stacked Expense Cards ────────────────── */}
        <View style={styles.itemsStack}>
          {items.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIconCircle}>
                <Receipt size={24} color={Colors.primary} strokeWidth={2} />
              </View>
              <AppText style={styles.emptyTitle}>No Expenses Added Yet</AppText>
              <AppText style={styles.emptySub}>
                Tap the '+' button above or below to log fuel, toll, food, accommodation, or other expenses.
              </AppText>
              <TouchableOpacity
                style={styles.emptyAddBtn}
                onPress={handleOpenCreateModal}
                activeOpacity={0.8}
              >
                <Plus size={15} color="#FFFFFF" strokeWidth={2.6} />
                <AppText style={styles.emptyAddBtnText}>Add First Expense</AppText>
              </TouchableOpacity>
            </View>
          ) : (
            items.map((item, index) => (
              <ExpenseBatchItemCard
                key={item.id}
                item={item}
                index={index}
                onEdit={() => handleOpenEditModal(item)}
                onDelete={() => handleDeleteItem(index)}
                autoGpsDistanceKm={autoGpsDistanceKm}
                mileageRatePerKm={mileageRatePerKm}
              />
            ))
          )}
        </View>

        {/* ── 5. "+ Add Another Expense" CTA Card ──────────────── */}
        <TouchableOpacity
          style={styles.addAnotherCard}
          onPress={handleOpenCreateModal}
          activeOpacity={0.75}
        >
          <View style={styles.addPlusCircle}>
            <Plus size={18} color="#FFFFFF" strokeWidth={2.8} />
          </View>
          <View style={styles.addAnotherMeta}>
            <AppText style={styles.addAnotherTitle}>+ Add Expense Item</AppText>
            <AppText style={styles.addAnotherSub}>
              Enter Fuel, Toll, Local Transport, Food, Hotel, or Other together
            </AppText>
          </View>
        </TouchableOpacity>

        {/* Spacer for sticky bottom bar */}
        <View style={styles.bottomListSpacer} />
      </ScrollView>

      {/* ── 7. Fixed Sticky Bottom Summary & Submit Bar ───────── */}
      <View style={styles.stickyBottomBar}>
        <View style={styles.bottomTotalBox}>
          <AppText style={styles.bottomTotalLabel}>
            TOTAL EXPENSE ({items.length} {items.length === 1 ? 'ITEM' : 'ITEMS'})
          </AppText>
          <AppText style={styles.bottomTotalAmount}>
            ₹ {totalBatchAmount.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </AppText>
        </View>

        <TouchableOpacity
          style={[
            styles.submitAllBtn,
            isSubmitting && styles.submitAllBtnDisabled,
          ]}
          onPress={handleSubmitAll}
          disabled={isSubmitting}
          activeOpacity={0.85}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <>
              <Send size={16} color="#FFFFFF" strokeWidth={2.4} />
              <AppText style={styles.submitAllBtnText}>
                {items.length > 1 ? `Submit ${items.length} Expenses` : 'Submit Expense'}
              </AppText>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* ── 8. Create / Edit Expense Popup Modal ──────────────── */}
      <CreateExpenseModal
        visible={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveExpense}
        initialData={editingItem}
        autoGpsDistanceKm={autoGpsDistanceKm}
        mileageRatePerKm={mileageRatePerKm}
        claimId={selectedClaim.id}
      />
    </SafeView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    padding: Spacing.md,
    gap: 14,
  },
  claimGpsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 12,
    ...Shadow.card,
  },
  claimSection: {
    gap: 6,
  },
  claimSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardMiniLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
    color: '#64748B',
    letterSpacing: 0.6,
  },
  verifiedTagText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#16A34A',
  },
  claimPickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: Radius.md,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  claimPickerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  claimIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  claimMeta: {
    flex: 1,
  },
  claimIdText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  claimSubText: {
    fontSize: FontSizes.xs,
    color: '#64748B',
    marginTop: 1,
  },
  dropdownChevron: {
    transform: [{ rotate: '0deg' }],
  },
  dropdownChevronOpen: {
    transform: [{ rotate: '180deg' }],
  },
  claimDropdownList: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    marginTop: 4,
    overflow: 'hidden',
  },
  claimDropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: '#F1F5F9',
  },
  claimDropdownItemActive: {
    backgroundColor: '#EFF6FF',
  },
  claimItemMeta: {
    flex: 1,
  },
  claimItemTitle: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#1E293B',
  },
  claimItemTitleActive: {
    color: Colors.primary,
  },
  claimItemSub: {
    fontSize: FontSizes.s9,
    color: '#64748B',
    marginTop: 1,
  },
  gpsBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  gpsBadgeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    marginRight: 6,
  },
  gpsDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#16A34A',
  },
  gpsAddressText: {
    fontSize: FontSizes.s9,
    color: '#15803D',
    fontFamily: Fonts.semiBold,
    flex: 1,
  },
  gpsTag: {
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  gpsTagText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
    color: '#16A34A',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 2,
    marginTop: 2,
  },
  sectionTitleWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  batchCountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  batchCountText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
    color: Colors.primary,
  },
  sectionTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  liveBatchTotal: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.extraBold,
    color: Colors.primary,
  },
  itemsStack: {
    gap: 12,
  },
  addAnotherCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1.5,
    borderColor: '#93C5FD',
    borderStyle: 'dashed',
  },
  addPlusCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addAnotherMeta: {
    flex: 1,
  },
  addAnotherTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
  addAnotherSub: {
    fontSize: FontSizes.s9,
    color: '#64748B',
    marginTop: 2,
  },
  bottomListSpacer: {
    height: 90,
  },
  stickyBottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingHorizontal: Spacing.md,
    paddingTop: 10,
    paddingBottom: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    ...Shadow.card,
  },
  bottomTotalBox: {
    flex: 1,
  },
  bottomTotalLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
    color: '#64748B',
    letterSpacing: 0.5,
  },
  bottomTotalAmount: {
    fontSize: FontSizes.lg,
    fontFamily: Fonts.extraBold,
    color: Colors.primary,
    marginTop: 1,
  },
  submitAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
    minWidth: 160,
    ...Shadow.button,
  },
  submitAllBtnDisabled: {
    opacity: 0.65,
  },
  submitAllBtnText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
  },
  headerPlusBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.35)',
  },
  headerRightGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  addMiniBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: Radius.full,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  addMiniBtnText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
    ...Shadow.card,
  },
  emptyIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  emptySub: {
    fontSize: FontSizes.xs,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
    paddingHorizontal: 12,
  },
  emptyAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: Radius.md,
    marginTop: 6,
    ...Shadow.button,
  },
  emptyAddBtnText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
  },
});
