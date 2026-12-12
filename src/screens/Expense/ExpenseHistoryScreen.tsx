import {
  Plus,
} from 'lucide-react-native';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { RootStackParamList } from '../../types';
import React, { useState, useMemo } from 'react';
import { AppText } from '../../components/common';
import { ExpenseCard } from './components/ExpenseCard';
import { Header } from '../../components/common/Header';
import { NoData } from '../../components/common/NoData';
import { SafeView } from '../../components/common/SafeView';
import { ExpenseItem, ExpenseStatus } from '../../types/expense';
import { ExpenseDetailModal } from './components/ExpenseDetailModal';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { View, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { Colors, Radius, Spacing, Shadow, getAccentBorder, Fonts, FontSizes } from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'ExpenseHistory'>;

type FilterTab = 'all' | ExpenseStatus;

const TABS: { id: FilterTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'submitted', label: 'Submitted' },
  { id: 'approved', label: 'Approved' },
  { id: 'paid', label: 'Paid' },
  { id: 'returned', label: 'Returned' },
];

export const ExpenseHistoryScreen: React.FC<Props> = ({ navigation }) => {
  const expenses = useSelector((state: RootState) => state.expense.expenses);

  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [selectedExpense, setSelectedExpense] = useState<ExpenseItem | null>(null);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Summary Metrics
  const summary = useMemo(() => {
    return expenses.reduce(
      (acc, curr) => {
        acc.total += curr.amount;
        if (curr.status === 'approved') acc.approved += curr.amount;
        else if (curr.status === 'submitted') acc.submitted += curr.amount;
        else if (curr.status === 'returned') acc.returned += curr.amount;
        else if (curr.status === 'paid') acc.paid += curr.amount;
        return acc;
      },
      { total: 0, approved: 0, submitted: 0, returned: 0, paid: 0 }
    );
  }, [expenses]);

  // Filtered List
  const filteredExpenses = useMemo(() => {
    if (activeTab === 'all') return expenses;
    return expenses.filter((e) => e.status === activeTab);
  }, [expenses, activeTab]);

  const handleCardPress = (item: ExpenseItem) => {
    setSelectedExpense(item);
    setDetailModalVisible(true);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    setIsRefreshing(false);
  };

  return (
    <SafeView hideTop style={styles.container}>
      {/* ── 1. Header ─────────────────────────────────────────── */}
      <Header
        statusBarHidden
        title="Expense History"
        onBack={() => navigation.goBack()}
        rightComponent={
          <TouchableOpacity
            style={styles.headerAddBtn}
            onPress={() => navigation.navigate('LogExpense')}
            activeOpacity={0.75}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Plus size={18} color="#FFFFFF" strokeWidth={2.4} />
          </TouchableOpacity>
        }
      />

      {/* ── 2. Monthly Summary Metrics Card ─────────────────────── */}
      <View style={styles.summaryBar}>
        <View style={styles.summaryCol}>
          <AppText style={styles.summaryColLabel}>Total Expenses</AppText>
          <AppText style={styles.summaryColValue}>
            ₹{summary.total.toLocaleString('en-IN')}
          </AppText>
        </View>

        <View style={styles.summaryDivider} />

        <View style={styles.summaryCol}>
          <AppText style={styles.summaryColLabel}>Approved</AppText>
          <AppText style={[styles.summaryColValue, { color: '#16A34A' }]}>
            ₹{summary.approved.toLocaleString('en-IN')}
          </AppText>
        </View>

        <View style={styles.summaryDivider} />

        <View style={styles.summaryCol}>
          <AppText style={styles.summaryColLabel}>Paid</AppText>
          <AppText style={[styles.summaryColValue, { color: '#7E22CE' }]}>
            ₹{summary.paid.toLocaleString('en-IN')}
          </AppText>
        </View>

        <View style={styles.summaryDivider} />

        <View style={styles.summaryCol}>
          <AppText style={styles.summaryColLabel}>Pending</AppText>
          <AppText style={[styles.summaryColValue, { color: '#0284C7' }]}>
            ₹{summary.submitted.toLocaleString('en-IN')}
          </AppText>
        </View>
      </View>

      {/* ── 3. Segmented Filter Tabs ───────────────────────────── */}
      <View style={styles.filterTabsContainer}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={TABS}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.filterTabsContent}
          renderItem={({ item }) => {
            const isSelected = activeTab === item.id;
            const count =
              item.id === 'all'
                ? expenses.length
                : expenses.filter((e) => e.status === item.id).length;

            return (
              <TouchableOpacity
                style={[
                  styles.filterTabPill,
                  isSelected && styles.filterTabPillActive,
                ]}
                onPress={() => setActiveTab(item.id)}
                activeOpacity={0.7}
              >
                <AppText
                  style={[
                    styles.filterTabLabel,
                    isSelected && styles.filterTabLabelActive,
                  ]}
                >
                  {item.label}
                </AppText>
                {count > 0 && (
                  <View
                    style={[
                      styles.filterTabCountBadge,
                      isSelected && styles.filterTabCountBadgeActive,
                    ]}
                  >
                    <AppText
                      style={[
                        styles.filterTabCountText,
                        isSelected && styles.filterTabCountTextActive,
                      ]}
                    >
                      {count}
                    </AppText>
                  </View>
                )}
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* ── 4. Expenses List ──────────────────────────────────── */}
      <FlatList
        data={filteredExpenses}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ExpenseCard item={item} onPress={handleCardPress} />
        )}
        contentContainerStyle={styles.listContent}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        refreshing={isRefreshing}
        onRefresh={handleRefresh}
        ListEmptyComponent={
          <NoData
            title="No Expenses Found"
            message={
              activeTab === 'all'
                ? 'You have not logged any travel or site inspection expenses yet.'
                : `No expenses matching the "${activeTab}" status.`
            }
            actionLabel="Log New Expense"
            onAction={() => navigation.navigate('LogExpense')}
          />
        }
      />

      {/* ── 5. Detail Inspector Modal ──────────────────────────── */}
      <ExpenseDetailModal
        visible={detailModalVisible}
        item={selectedExpense}
        onClose={() => setDetailModalVisible(false)}
      />
    </SafeView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  headerAddBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },

  // Summary Metrics Bar
  summaryBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.lg,
    marginTop: 10,
    marginBottom: 6,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 16,
    ...getAccentBorder(Colors.primary),
    ...Shadow.card,
  },
  summaryCol: {
    alignItems: 'center',
    flex: 1,
    gap: 2,
  },
  summaryColLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#94A3B8',
    letterSpacing: 0.4,
  },
  summaryColValue: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  summaryDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#F1F5F9',
  },

  // Filter Tabs
  filterTabsContainer: {
    paddingVertical: 8,
  },
  filterTabsContent: {
    paddingHorizontal: Spacing.lg,
    gap: 8,
  },
  filterTabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: Radius.full,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  filterTabPillActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
    ...Shadow.button,
  },
  filterTabLabel: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: '#475569',
  },
  filterTabLabelActive: {
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
  },
  filterTabCountBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: Radius.full,
    backgroundColor: '#F1F5F9',
  },
  filterTabCountBadgeActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  filterTabCountText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#64748B',
  },
  filterTabCountTextActive: {
    color: '#FFFFFF',
  },

  // List Content
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 40,
    paddingTop: 4,
  },
});
