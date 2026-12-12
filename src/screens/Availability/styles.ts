import { StyleSheet, Platform } from 'react-native';
import { Colors, Radius, Spacing, Shadow, Fonts, FontSizes } from '../../theme';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },

  // Segmented Mode Switcher
  segmentedTabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EDF2F7',
    borderRadius: Radius.lg,
    padding: 4,
    marginHorizontal: Spacing.lg,
    marginTop: 10,
    marginBottom: 6,
  },
  segmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingVertical: 10,
    borderRadius: Radius.md,
  },
  segmentBtnActive: {
    backgroundColor: Colors.primary,
    ...Shadow.button,
  },
  segmentBtnText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#64748B',
  },
  segmentBtnTextActive: {
    color: '#FFFFFF',
  },

  scrollContent: {
    padding: Spacing.lg,
    paddingTop: 8,
  },
  tabContentGroup: {
    gap: 14,
  },

  // Status Hero Card (Tab 1)
  statusHeroCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    ...Shadow.card,
  },
  statusHeroCardAvailable: {
    borderColor: '#BBF7D0',
    backgroundColor: '#F0FDF4',
  },
  statusHeroCardUnavailable: {
    borderColor: '#FECDD3',
    backgroundColor: '#FFF1F2',
  },
  statusHeroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusHeroTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  statusHeroIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusHeroTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
  },
  statusHeroSubtitle: {
    fontSize: FontSizes.xs,
    color: '#64748B',
    marginTop: 2,
  },
  activeLeaveNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(239, 68, 68, 0.08)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.md,
    marginTop: 12,
  },
  activeLeaveNoticeText: {
    fontSize: FontSizes.xs,
    color: '#DC2626',
    fontFamily: Fonts.medium,
  },

  // Common Card
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Shadow.card,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  cardTitleIconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },

  // Date Range Grid
  dateRangeGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  dateBlock: {
    flex: 1,
  },
  dateBlockLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#94A3B8',
    letterSpacing: 0.8,
    marginBottom: 6,
  },
  datePickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  datePickerBtnText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.semiBold,
    color: '#1E293B',
  },

  sectionMiniLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#64748B',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 12,
  },
  quickPresetChip: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  quickPresetChipText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: '#334155',
  },
  presetReasonChip: {
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  presetReasonChipSelected: {
    backgroundColor: '#EFF6FF',
    borderColor: Colors.primary,
  },
  presetReasonChipText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: '#475569',
  },
  presetReasonChipTextSelected: {
    color: Colors.primary,
    fontFamily: Fonts.bold,
  },
  notesTextInput: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    padding: 12,
    fontSize: FontSizes.sm,
    color: '#1E293B',
    minHeight: 64,
    textAlignVertical: 'top',
    marginBottom: 14,
  },
  saveAvailabilityBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    borderRadius: 12,
    ...Shadow.button,
  },
  saveAvailabilityBtnText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
  },

  // Info Callout
  infoCalloutCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#EFF6FF',
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  infoCalloutTextGroup: {
    flex: 1,
    gap: 3,
  },
  infoCalloutTitle: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#1D4ED8',
  },
  infoCalloutBody: {
    fontSize: FontSizes.xs,
    color: '#334155',
    lineHeight: 17,
  },

  // Claim Context Box (Tab 2)
  claimContextRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  claimContextLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  fileIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  claimContextLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#94A3B8',
    letterSpacing: 0.8,
  },
  claimContextId: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
  },
  claimContextBadge: {
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  claimContextBadgeText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#0284C7',
  },
  claimContextMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  claimMetaText: {
    fontSize: FontSizes.xs,
    color: '#64748B',
  },
  claimMetaHighlight: {
    fontFamily: Fonts.bold,
    color: '#1E293B',
  },
  claimMetaDivider: {
    color: '#CBD5E1',
  },

  // Quick Dates Grid
  quickDatesGrid: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  quickDateBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  quickDateBoxSelected: {
    backgroundColor: '#EFF6FF',
    borderColor: Colors.primary,
  },
  quickDateBoxLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.semiBold,
    color: '#64748B',
  },
  quickDateBoxLabelSelected: {
    color: Colors.primary,
  },
  quickDateBoxDate: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#1E293B',
    marginTop: 2,
  },
  quickDateBoxDateSelected: {
    color: Colors.primary,
  },

  // Selected Date Banner
  selectedDateBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  selectedDateBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  selectedDateBannerTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  selectedDateBannerSubtitle: {
    fontSize: FontSizes.s9,
    color: '#64748B',
    marginTop: 1,
  },

  // Time Slots
  timeSlotsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  timeSlotCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 3,
  },
  timeSlotCardSelected: {
    backgroundColor: '#EFF6FF',
    borderColor: Colors.primary,
  },
  timeSlotTitle: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: '#334155',
  },
  timeSlotTitleSelected: {
    color: Colors.primary,
  },
  timeSlotTime: {
    fontSize: FontSizes.s9,
    color: '#64748B',
  },

  // Reason Text Area
  reasonTextArea: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    padding: 12,
    fontSize: FontSizes.sm,
    color: '#1E293B',
    minHeight: 70,
    textAlignVertical: 'top',
    marginBottom: 12,
  },
  auditNoticeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F0FDF4',
    padding: 10,
    borderRadius: 10,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  auditNoticeText: {
    fontSize: FontSizes.s9,
    color: '#15803D',
    lineHeight: 15,
    flex: 1,
  },
  submitProposalPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 12,
    ...Shadow.button,
  },
  submitProposalPrimaryBtnText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },

  // Modal Sheet: Custom Date Picker
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: Spacing.xl,
    paddingBottom: Platform.select({ ios: 40, android: 24 }),
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: FontSizes.lg,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
  },
  modalSubtitle: {
    fontSize: FontSizes.xs,
    color: '#64748B',
    marginTop: 2,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateChoicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  modalDateItem: {
    width: '22%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#FAFAFA',
  },
  modalDateItemSelected: {
    borderColor: Colors.primary,
    backgroundColor: '#EFF6FF',
  },
  modalDateItemDay: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.semiBold,
    color: '#64748B',
  },
  modalDateItemDate: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    marginTop: 2,
  },
  modalDateItemTextSelected: {
    color: Colors.primary,
  },
});
