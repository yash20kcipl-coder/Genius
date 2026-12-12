import { StyleSheet, Platform } from 'react-native';
import { Colors, Radius, Spacing, Shadow, Fonts, FontSizes } from '../../theme';
import { VisitStatus } from '../../types/schedule';

export const getStatusDotColor = (status: VisitStatus | string): string => {
  switch (status) {
    case 'completed':
      return '#16A34A';
    case 'on_time':
      return '#0284C7';
    case 'at_risk':
      return '#D97706';
    case 'overdue':
      return '#DC2626';
    case 'upcoming':
    default:
      return '#64748B';
  }
};

export const ScheduleTheme = {
  primary: '#2563EB',
  primaryNavy: '#1A3C8F',
  bgLight: '#F8FAFC',
  cardBg: '#FFFFFF',
  borderLight: '#E2E8F0',
  borderMuted: '#F1F5F9',

  // Wireframe accurate status colors
  status: {
    completed: '#16A34A',
    completedBg: '#DCFCE7',
    completedText: '#16A34A',

    onTime: '#0284C7',
    onTimeBg: '#E0F2FE',
    onTimeText: '#0284C7',

    atRisk: '#D97706',
    atRiskBg: '#FEF3C7',
    atRiskText: '#D97706',

    overdue: '#DC2626',
    overdueBg: '#FEE2E2',
    overdueText: '#DC2626',

    upcoming: '#64748B',
    upcomingBg: '#F1F5F9',
    upcomingText: '#64748B',
  },

  lob: {
    motor: { bg: '#DBEAFE', text: '#1D4ED8', border: '#BFDBFE' },
    home: { bg: '#FFEDD5', text: '#C2410C', border: '#FED7AA' },
    health: { bg: '#F3E8FF', text: '#7E22CE', border: '#E9D5FF' },
    fire: { bg: '#FEE2E2', text: '#B91C1C', border: '#FECACA' },
    marine: { bg: '#CFFAFE', text: '#0E7490', border: '#A5F3FC' },
    engineering: { bg: '#FEF3C7', text: '#B45309', border: '#FDE68A' },
  },
};

export const scheduleStyles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    backgroundColor: Colors.primary,
    borderBottomWidth: 1,
    borderBottomColor: '#153278',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: 14,
  },
  headerLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: FontSizes.lg,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  syncPillSmall: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(110, 231, 183, 0.45)',
  },
  syncDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#34D399',
  },
  syncText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: '#A7F3D0',
  },

  // Calendar View Switcher / Tabs
  tabSegmentWrapper: {
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    paddingTop: 12,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    ...Platform.select({
      ios: {
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 2,
  },
  navArrowBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: .5,
    borderColor: '#E2E8F0',
  },
  navCenterGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  navIconBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: 'rgba(26, 60, 143, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navTitleText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  todayPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(26, 60, 143, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(26, 60, 143, 0.2)',
  },
  todayPillText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
  segmentedControl: {
    padding: 4,
    borderWidth: .5,
    borderRadius: 30,
    flexDirection: 'row',
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  segmentTab: {
    flex: 1,
    gap: 6,
    borderRadius: 30,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentTabActive: {
    backgroundColor: Colors.primary,
    ...Platform.select({
      ios: {
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.28,
        shadowRadius: 5,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  segmentText: {
    color: '#64748B',
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
  },
  segmentTextActive: {
    color: Colors.white,
    fontFamily: Fonts.bold,
  },

  // Legend Bar
  legendBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    justifyContent: 'space-between',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 9,
    height: 9,
    borderRadius: 3,
  },
  legendText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.semiBold,
    color: '#475569',
  },

  // Common Card
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: Spacing.md,
    ...Shadow.card,
  },
});
