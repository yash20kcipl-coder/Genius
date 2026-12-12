import React from 'react';
import { View, StyleSheet, Modal, TouchableOpacity, ScrollView, Platform } from 'react-native';
import dayjs from 'dayjs';
import {
  X,
  MapPin,
  Calendar,
  Clock,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Car,
  Fuel,
  Receipt,
  Navigation,
} from 'lucide-react-native';
import { ExpenseItem } from '../../../types/expense';
import { getCategoryMeta } from './ExpenseCategoryIcons';
import { SafeImage } from '../../../components/common/SafeImage';
import { Colors, Radius, Spacing, Shadow, getAccentBorder, Fonts, FontSizes } from '../../../theme';
import { AppText } from '../../../components/common';

export interface ExpenseDetailModalProps {
  visible: boolean;
  item: ExpenseItem | null;
  onClose: () => void;
}

export const ExpenseDetailModal: React.FC<ExpenseDetailModalProps> = ({
  visible,
  item,
  onClose,
}) => {
  if (!item) return null;

  const meta = getCategoryMeta(item.category);

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {/* Header Bar */}
          <View style={styles.headerBar}>
            <View style={styles.headerTitleGroup}>
              <View
                style={[
                  styles.categoryIconBox,
                  { backgroundColor: meta.bgColor, borderColor: meta.borderColor },
                ]}
              >
                {meta.icon(20, meta.color)}
              </View>
              <View>
                <AppText style={styles.categoryTitle}>{meta.label}</AppText>
                <AppText style={styles.claimSubText}>{item.claimId}</AppText>
              </View>
            </View>

            <TouchableOpacity
              style={styles.closeBtn}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <X size={18} color="#64748B" strokeWidth={2.4} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {/* Amount & Status Hero Card */}
            <View style={styles.heroAmountCard}>
              <View>
                <AppText style={styles.amountLabel}>EXPENSE AMOUNT</AppText>
                <AppText style={styles.amountValue}>
                  ₹{item.amount.toLocaleString('en-IN')}
                </AppText>
              </View>

              <View
                style={[
                  styles.statusBadge,
                  item.status === 'approved' && styles.statusBadgeApproved,
                  item.status === 'returned' && styles.statusBadgeReturned,
                  item.status === 'paid' && styles.statusBadgePaid,
                  item.status === 'submitted' && styles.statusBadgeSubmitted,
                ]}
              >
                <AppText
                  style={[
                    styles.statusBadgeText,
                    item.status === 'approved' && { color: '#16A34A' },
                    item.status === 'returned' && { color: '#DC2626' },
                    item.status === 'paid' && { color: '#7E22CE' },
                    item.status === 'submitted' && { color: '#0284C7' },
                  ]}
                >
                  {item.status.toUpperCase()}
                </AppText>
              </View>
            </View>

            {/* Approver Rejection Callout (if returned) */}
            {item.status === 'returned' && item.approverRemarks && (
              <View style={styles.returnedCalloutCard}>
                <AlertTriangle size={18} color="#DC2626" strokeWidth={2.3} />
                <View style={{ flex: 1 }}>
                  <AppText style={styles.returnedCalloutTitle}>
                    Return Remarks from Branch Admin
                  </AppText>
                  <AppText style={styles.returnedCalloutBody}>
                    {item.approverRemarks}
                  </AppText>
                </View>
              </View>
            )}

            {/* Approval Info (if approved/paid) */}
            {(item.status === 'approved' || item.status === 'paid') &&
              item.approvedDate && (
                <View style={styles.approvedCalloutCard}>
                  <CheckCircle2 size={16} color="#16A34A" strokeWidth={2.3} />
                  <AppText style={styles.approvedCalloutText}>
                    Approved by Branch Admin on {item.approvedDate}
                    {item.approverRemarks ? ` (${item.approverRemarks})` : ''}
                  </AppText>
                </View>
              )}

            {/* Expense Description */}
            <View style={styles.sectionBlock}>
              <AppText style={styles.sectionLabel}>PURPOSE / DESCRIPTION</AppText>
              <View style={styles.descriptionBox}>
                <AppText style={styles.descriptionText}>
                  {item.description || 'No description provided.'}
                </AppText>
              </View>
            </View>

            {/* Mileage Breakdown (if available) */}
            {item.mileage && (
              <View style={styles.sectionBlock}>
                <AppText style={styles.sectionLabel}>MILEAGE BREAKDOWN</AppText>
                <View style={styles.mileageCard}>
                  <View style={styles.mileageRow}>
                    <AppText style={styles.mileageLabel}>Journey Distance</AppText>
                    <AppText style={styles.mileageValue}>
                      {item.mileage.journeyDistanceKm} km
                    </AppText>
                  </View>

                  <View style={styles.mileageRow}>
                    <AppText style={styles.mileageLabel}>Configured Org Rate</AppText>
                    <AppText style={styles.mileageValue}>
                      ₹{item.mileage.ratePerKm} / km
                    </AppText>
                  </View>

                  <View style={styles.mileageDivider} />

                  <View style={styles.mileageRow}>
                    <AppText style={styles.mileageTotalLabel}>
                      Claimable Amount
                    </AppText>
                    <AppText style={styles.mileageTotalValue}>
                      ₹{item.mileage.claimableAmount.toFixed(2)}
                    </AppText>
                  </View>

                  {item.mileage.isOverridden && (
                    <View style={styles.overrideNoticeBox}>
                      <AlertTriangle size={13} color="#D97706" strokeWidth={2.3} />
                      <AppText style={styles.overrideNoticeText}>
                        Manual Distance Override:{' '}
                        <AppText style={{ fontFamily: Fonts.bold }}>
                          {item.mileage.overrideDistanceKm} km
                        </AppText>{' '}
                        (Reason: {item.mileage.overrideReason})
                      </AppText>
                    </View>
                  )}
                </View>
              </View>
            )}

            {/* Receipt Photograph */}
            <View style={styles.sectionBlock}>
              <AppText style={styles.sectionLabel}>ATTACHED RECEIPT</AppText>
              {item.receiptPhotoUri ? (
                <View style={styles.receiptImageContainer}>
                  <SafeImage
                    uri={item.receiptPhotoUri}
                    style={styles.receiptImage}
                    placeholderType="landscape"
                  />
                </View>
              ) : (
                <View style={styles.noReceiptBox}>
                  <Receipt size={24} color="#94A3B8" strokeWidth={1.8} />
                  <AppText style={styles.noReceiptText}>
                    No receipt photo was attached
                  </AppText>
                </View>
              )}
            </View>

            {/* Auto GPS Location Stamp */}
            {item.gpsLocation && (
              <View style={styles.sectionBlock}>
                <View style={styles.gpsTitleRow}>
                  <AppText style={styles.sectionLabel}>
                    AUTO-RECORDED GPS LOCATION
                  </AppText>
                  <AppText style={styles.coordsBadge}>
                    {item.gpsLocation.latitude.toFixed(4)}° N,{' '}
                    {item.gpsLocation.longitude.toFixed(4)}° E
                  </AppText>
                </View>

                <View style={styles.gpsLocationCard}>
                  <MapPin size={16} color="#DC2626" strokeWidth={2.3} />
                  <AppText style={styles.gpsAddressText}>
                    {item.gpsLocation.address || 'Location coordinates recorded.'}
                  </AppText>
                </View>
              </View>
            )}

            {/* Date & Time Footer */}
            <View style={styles.timestampRow}>
              <View style={styles.timestampItem}>
                <Calendar size={13} color="#94A3B8" strokeWidth={2} />
                <AppText style={styles.timestampText}>
                  Logged on {dayjs(item.date).format('D MMMM YYYY')}
                </AppText>
              </View>
              <View style={styles.timestampItem}>
                <Clock size={13} color="#94A3B8" strokeWidth={2} />
                <AppText style={styles.timestampText}>{item.time}</AppText>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
    paddingBottom: Platform.select({ ios: 36, android: 20 }),
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  headerTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  categoryIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  categoryTitle: {
    fontSize: FontSizes.base,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
  },
  claimSubText: {
    fontSize: FontSizes.xs,
    color: '#64748B',
    fontFamily: Fonts.semiBold,
    marginTop: 1,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    padding: Spacing.lg,
    gap: 16,
  },
  heroAmountCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    ...getAccentBorder(Colors.primary),
    ...Shadow.card,
  },
  amountLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#94A3B8',
    letterSpacing: 0.8,
  },
  amountValue: {
    fontSize: FontSizes.h3,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
    letterSpacing: -0.5,
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  statusBadgeApproved: {
    backgroundColor: '#DCFCE7',
    borderColor: '#86EFAC',
  },
  statusBadgeReturned: {
    backgroundColor: '#FEE2E2',
    borderColor: '#FECACA',
  },
  statusBadgePaid: {
    backgroundColor: '#F3E8FF',
    borderColor: '#D8B4FE',
  },
  statusBadgeSubmitted: {
    backgroundColor: '#E0F2FE',
    borderColor: '#BAE6FD',
  },
  statusBadgeText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
    letterSpacing: 0.4,
  },
  returnedCalloutCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#FFF1F2',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FECDD3',
  },
  returnedCalloutTitle: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: '#B91C1C',
  },
  returnedCalloutBody: {
    fontSize: FontSizes.xs,
    color: '#991B1B',
    lineHeight: 17,
    marginTop: 2,
  },
  approvedCalloutCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F0FDF4',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#BBF7D0',
  },
  approvedCalloutText: {
    fontSize: FontSizes.xs,
    color: '#15803D',
    fontFamily: Fonts.semiBold,
  },
  sectionBlock: {
    gap: 6,
  },
  sectionLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#64748B',
    letterSpacing: 0.6,
  },
  descriptionBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  descriptionText: {
    fontSize: FontSizes.sm,
    color: '#334155',
    lineHeight: 18,
  },
  mileageCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    gap: 8,
  },
  mileageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mileageLabel: {
    fontSize: FontSizes.sm,
    color: '#64748B',
  },
  mileageValue: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#1E293B',
  },
  mileageDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 4,
  },
  mileageTotalLabel: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  mileageTotalValue: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.extraBold,
    color: Colors.primary,
  },
  overrideNoticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FEF3C7',
    padding: 8,
    borderRadius: 8,
    marginTop: 6,
  },
  overrideNoticeText: {
    fontSize: FontSizes.s9,
    color: '#B45309',
    flex: 1,
  },
  receiptImageContainer: {
    height: 200,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  receiptImage: {
    width: '100%',
    height: '100%',
  },
  noReceiptBox: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    gap: 6,
  },
  noReceiptText: {
    fontSize: FontSizes.xs,
    color: '#94A3B8',
    fontFamily: Fonts.medium,
  },
  gpsTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  coordsBadge: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#475569',
  },
  gpsLocationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  gpsAddressText: {
    fontSize: FontSizes.xs,
    color: '#334155',
    flex: 1,
  },
  timestampRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  timestampItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  timestampText: {
    fontSize: FontSizes.s9,
    color: '#94A3B8',
  },
});
