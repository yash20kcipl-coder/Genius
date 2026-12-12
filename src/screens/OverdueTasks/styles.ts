import { StyleSheet, Platform } from 'react-native';
import { Colors, Spacing, Radius, Fonts, FontSizes } from '../../theme';

export const overdueStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  headerTitle: {
    fontSize: FontSizes.lg,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  tabBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    gap: 12,
    backgroundColor: '#FFFFFF',
  },
  tabPill: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  tabInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  tabInactive: {
    backgroundColor: '#F8FAFC',
    borderColor: '#E2E8F0',
  },
  overdueTabActive: {
    backgroundColor: '#FFF1F2',
    borderColor: '#F87171',
    ...Platform.select({
      ios: {
        shadowColor: '#EF4444',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.12,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  atRiskTabActive: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FBBF24',
    ...Platform.select({
      ios: {
        shadowColor: '#F59E0B',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.12,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  tabLabel: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    letterSpacing: -0.2,
  },
  tabLabelInactive: {
    color: '#64748B',
  },
  overdueTabLabelActive: {
    color: '#DC2626',
  },
  atRiskTabLabelActive: {
    color: '#B45309',
  },
  countBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countBadgeInactive: {
    backgroundColor: '#E2E8F0',
  },
  countBadgeOverdueActive: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FECDD3',
  },
  countBadgeAtRiskActive: {
    backgroundColor: '#FEF3C7',
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  countText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
  },
  countTextInactive: {
    color: '#64748B',
  },
  countTextOverdueActive: {
    color: '#B91C1C',
  },
  countTextAtRiskActive: {
    color: '#92400E',
  },
  // Backward compatibility filter row styles
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: 12,
  },
  filterPill: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: Radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  overduePill: {
    backgroundColor: '#FFF1F2',
    borderColor: '#FECDD3',
  },
  overduePillActive: {
    backgroundColor: '#FEE2E2',
    borderColor: '#F87171',
    borderWidth: 2,
  },
  overduePillText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#EF4444',
  },
  atRiskPill: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  atRiskPillActive: {
    backgroundColor: '#FEF3C7',
    borderColor: '#FBBF24',
    borderWidth: 2,
  },
  atRiskPillText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#D97706',
  },
  scrollContent: {
    paddingTop: 8,
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  // Overdue Card
  overdueCard: {
    backgroundColor: '#FFF5F5',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FECDD3',
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#EF4444',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  // At-Risk Card
  atRiskCard: {
    backgroundColor: '#FFFDF5',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FDE68A',
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#F59E0B',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  badgeTextOverdue: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#EF4444',
  },
  badgeTextAtRisk: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#D97706',
  },
  slaDurationOverdue: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: '#EF4444',
    marginLeft: 2,
  },
  slaDurationAtRisk: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: '#D97706',
    marginLeft: 2,
  },
  claimRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  claimNumber: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#1E3A8A',
    letterSpacing: -0.2,
  },
  metaText: {
    fontSize: FontSizes.sm,
    color: '#64748B',
    marginBottom: 10,
    fontFamily: Fonts.regular,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  timeTextOverdue: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.medium,
    color: '#DC2626',
  },
  timeTextAtRisk: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.medium,
    color: '#B45309',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#334155',
    marginTop: 12,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: FontSizes.sm,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 18,
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
