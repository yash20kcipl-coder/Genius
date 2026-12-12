import { StyleSheet } from 'react-native';
import { Colors, Spacing, Fonts, FontSizes } from '../../theme';

export const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  scrollContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: 40,
  },
  headerContainer: {
    backgroundColor: Colors.primary,
  },
  header: {
    marginBottom: 0,
  },
  dateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    paddingHorizontal: 2,
  },
  dateText: {
    fontSize: FontSizes.xl,
    fontFamily: Fonts.extraBold,
    color: '#1E293B',
    letterSpacing: -0.3,
  },
  calendarButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  listContainer: {
    gap: 16,
  },
});

export default styles;
