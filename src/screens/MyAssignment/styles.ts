import { StyleSheet } from 'react-native';
import { Colors, Spacing, Radius, Fonts, FontSizes } from '../../theme';

export const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F9FAFB' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.md,
    backgroundColor: Colors.white,
  },
  headerTitle: {
    fontSize: FontSizes.lg,
    fontFamily: Fonts.bold,
    color: '#1F2937',
  },
  totalBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    paddingHorizontal: 10,
    paddingVertical: 4.5,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  totalBadgeText: {
    color: '#FFFFFF',
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    letterSpacing: 0.2,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  tabItem: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabItemActive: {
    borderBottomColor: '#0059DF',
  },
  tabText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.semiBold,
    color: '#6B7280',
  },
  tabTextActive: {
    color: '#0059DF',
  },
  pendingTabContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  badgeCount: {
    backgroundColor: '#EF4444',
    width: 16,
    height: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeCountText: {
    color: Colors.white,
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
  },
  listContent: {
    padding: Spacing.lg,
    paddingBottom: 100,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: FontSizes.md,
    color: '#9CA3AF',
    fontFamily: Fonts.medium,
  },
});

export default styles;
