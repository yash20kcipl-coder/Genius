import { StyleSheet } from 'react-native';
import { Colors, Spacing, Radius, Fonts, FontSizes } from '../../theme';

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  unreadHeaderBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  unreadHeaderBadgeText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
  listContent: {
    padding: Spacing.lg,
    gap: 12,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 10,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  unreadCard: {
    borderColor: '#0059DF',
    backgroundColor: '#F8FAFC',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleContainer: {
    flex: 1,
  },
  titleText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#1F2937',
  },
  timeText: {
    fontSize: FontSizes.s9,
    color: '#6B7280',
    marginTop: 2,
    fontFamily: Fonts.medium,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#0059DF',
  },
  messageText: {
    fontSize: FontSizes.sm,
    color: '#4B5563',
    lineHeight: 18,
    fontFamily: Fonts.medium,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyText: {
    fontSize: FontSizes.md,
    color: '#9CA3AF',
    fontFamily: Fonts.medium,
  },
});

export default styles;
