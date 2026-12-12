import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import {
  Camera,
  MapPin,
  Trash2,
  ArrowRight,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react-native';
import { SafeImage } from '../../../components/common/SafeImage';
import { Colors, Radius, Spacing, Shadow, Fonts, FontSizes } from '../../../theme';
import { AppText } from '../../../components/common';

interface Step2ReceiptGpsProps {
  receiptPhotoUri?: string;
  onAttachPhoto: (uri: string) => void;
  onRemovePhoto: () => void;
  autoGpsLocation: {
    latitude: number;
    longitude: number;
    address: string;
  };
  isFuelCategory: boolean;
  isSubmitting: boolean;
  onNext: () => void;
}

const SAMPLE_RECEIPT_URL =
  'https://images.unsplash.com/photo-1607344645866-009c320c5ab8?w=500&auto=format&fit=crop&q=60';

export const Step2ReceiptGps: React.FC<Step2ReceiptGpsProps> = ({
  receiptPhotoUri,
  onAttachPhoto,
  onRemovePhoto,
  autoGpsLocation,
  isFuelCategory,
  isSubmitting,
  onNext,
}) => {
  return (
    <View style={styles.container}>
      {/* ── 1. Receipt Photograph Card ────────────────────── */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <AppText style={styles.sectionLabel}>RECEIPT PHOTOGRAPH</AppText>
          <AppText style={styles.sectionSub}>Required for verification</AppText>
        </View>

        {receiptPhotoUri ? (
          <View style={styles.receiptPreviewBox}>
            <SafeImage
              uri={receiptPhotoUri}
              style={styles.receiptPreviewImage}
              placeholderType="landscape"
            />
            {/* Top Overlay Badges */}
            <View style={styles.receiptOverlayTop}>
              <View style={styles.receiptVerifiedBadge}>
                <ShieldCheck size={12} color="#16A34A" strokeWidth={2.4} />
                <AppText style={styles.receiptVerifiedText}>Receipt Attached</AppText>
              </View>

              <View style={styles.receiptActionsRow}>
                <TouchableOpacity
                  style={styles.receiptActionBtn}
                  onPress={() => onAttachPhoto(SAMPLE_RECEIPT_URL)}
                  activeOpacity={0.7}
                >
                  <RotateCcw size={14} color="#475569" strokeWidth={2.2} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.receiptActionBtn, styles.receiptActionBtnDelete]}
                  onPress={onRemovePhoto}
                  activeOpacity={0.7}
                >
                  <Trash2 size={14} color="#EF4444" strokeWidth={2.2} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.receiptUploadPlaceholder}>
            <View style={styles.uploadIconCircle}>
              <Camera size={26} color={Colors.primary} strokeWidth={2} />
            </View>
            <AppText style={styles.uploadPlaceholderTitle}>
              Capture or Upload Receipt
            </AppText>
            <AppText style={styles.uploadPlaceholderSub}>
              Ensure date, vendor name, and total amount are legible
            </AppText>

            <TouchableOpacity
              style={styles.uploadTriggerBtn}
              onPress={() => onAttachPhoto(SAMPLE_RECEIPT_URL)}
              activeOpacity={0.8}
            >
              <Camera size={14} color="#FFFFFF" strokeWidth={2.3} />
              <AppText style={styles.uploadTriggerBtnText}>Attach Photo</AppText>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* ── 2. GPS Location Evidence Card ─────────────────── */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.gpsLabelRow}>
            <AppText style={styles.sectionLabel}>GPS LOCATION EVIDENCE</AppText>
            <View style={styles.liveGpsBadge}>
              <View style={styles.liveGpsDot} />
              <AppText style={styles.liveGpsBadgeText}>Live GPS</AppText>
            </View>
          </View>
          <AppText style={styles.sectionSub}>Auto-captured</AppText>
        </View>

        {/* Coordinates Pill Strip */}
        <View style={styles.coordsStrip}>
          <View style={styles.coordCol}>
            <AppText style={styles.coordLabel}>LATITUDE</AppText>
            <AppText style={styles.coordValue}>
              {autoGpsLocation.latitude.toFixed(4)}° N
            </AppText>
          </View>
          <View style={styles.coordDivider} />
          <View style={styles.coordCol}>
            <AppText style={styles.coordLabel}>LONGITUDE</AppText>
            <AppText style={styles.coordValue}>
              {autoGpsLocation.longitude.toFixed(4)}° E
            </AppText>
          </View>
        </View>

        {/* Schematic Map Graphic Tile */}
        <View style={styles.mapGraphicCard}>
          <View style={styles.mapWaterBody} />
          <View style={styles.mapRoadHorizontal} />
          <View style={styles.mapRoadVertical} />

          <View style={styles.mapPinContainer}>
            <View style={styles.mapPinPulse} />
            <MapPin size={22} color="#EF4444" fill="#EF4444" />
          </View>

          <View style={styles.mapAddressPill}>
            <MapPin size={12} color="#64748B" strokeWidth={2} />
            <AppText style={styles.mapAddressPillText} numberOfLines={1}>
              {autoGpsLocation.address}
            </AppText>
          </View>
        </View>

        <AppText style={styles.helperSubText}>
          Location and timestamp are automatically tagged to verify surveyor presence.
        </AppText>
      </View>

      {/* ── 3. Next / Submit CTA ──────────────────────────── */}
      <TouchableOpacity
        style={[
          styles.primaryActionButton,
          isSubmitting && styles.btnDisabled,
        ]}
        onPress={onNext}
        activeOpacity={0.85}
        disabled={isSubmitting}
      >
        <AppText style={styles.primaryActionButtonText}>
          {isFuelCategory
            ? 'Next: Mileage Details'
            : isSubmitting
              ? 'Submitting...'
              : 'Submit Expense'}
        </AppText>
        <ArrowRight size={16} color="#FFFFFF" strokeWidth={2.4} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 14,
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
  receiptPreviewBox: {
    height: 180,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F1F5F9',
  },
  receiptPreviewImage: {
    width: '100%',
    height: '100%',
  },
  receiptOverlayTop: {
    position: 'absolute',
    top: 8,
    left: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  receiptVerifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    ...Shadow.card,
  },
  receiptVerifiedText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#16A34A',
  },
  receiptActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  receiptActionBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.card,
  },
  receiptActionBtnDelete: {
    backgroundColor: '#FEF2F2',
  },
  receiptUploadPlaceholder: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 22,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#BFDBFE',
    gap: 6,
  },
  uploadIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  uploadPlaceholderTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  uploadPlaceholderSub: {
    fontSize: FontSizes.xs,
    color: '#64748B',
    textAlign: 'center',
    maxWidth: 260,
    marginBottom: 6,
  },
  uploadTriggerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: Radius.full,
  },
  uploadTriggerBtnText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
  },
  gpsLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  liveGpsBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radius.full,
  },
  liveGpsDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#16A34A',
  },
  liveGpsBadgeText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
    color: '#15803D',
  },
  coordsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  coordCol: {
    flex: 1,
    alignItems: 'center',
  },
  coordDivider: {
    width: 1,
    height: 24,
    backgroundColor: '#E2E8F0',
  },
  coordLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
    color: '#94A3B8',
    letterSpacing: 0.5,
  },
  coordValue: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#1E293B',
    marginTop: 2,
  },
  mapGraphicCard: {
    height: 110,
    borderRadius: 10,
    backgroundColor: '#E0F2FE',
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  mapWaterBody: {
    position: 'absolute',
    bottom: -15,
    left: -15,
    width: 130,
    height: 70,
    backgroundColor: '#7DD3FC',
    borderRadius: 50,
    opacity: 0.8,
  },
  mapRoadHorizontal: {
    position: 'absolute',
    top: 36,
    left: 0,
    right: 0,
    height: 12,
    backgroundColor: '#FEF3C7',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#FDE68A',
  },
  mapRoadVertical: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 95,
    width: 12,
    backgroundColor: '#FEF3C7',
  },
  mapPinContainer: {
    position: 'absolute',
    top: 28,
    left: '50%',
    marginLeft: -11,
    alignItems: 'center',
  },
  mapPinPulse: {
    position: 'absolute',
    top: -3,
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(239, 68, 68, 0.25)',
  },
  mapAddressPill: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.94)',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
  },
  mapAddressPillText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.semiBold,
    color: '#334155',
    flex: 1,
  },
  helperSubText: {
    fontSize: FontSizes.s9,
    color: '#64748B',
    lineHeight: 15,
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
  btnDisabled: {
    opacity: 0.6,
  },
});
