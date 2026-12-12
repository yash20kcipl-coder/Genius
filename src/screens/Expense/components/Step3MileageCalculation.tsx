import React from 'react';
import { View, StyleSheet, TouchableOpacity } from 'react-native';
import {
  Navigation,
  Check,
  AlertTriangle,
  ArrowRight,
  Calculator,
} from 'lucide-react-native';
import { Colors, Radius, Spacing, Shadow, Fonts, FontSizes } from '../../../theme';
import { AppText, AppTextInput } from '../../../components/common';

interface Step3MileageCalculationProps {
  autoGpsDistanceKm: number;
  mileageRatePerKm: number;
  claimableMileageAmount: number;
  activeDistance: number;
  isOverridden: boolean;
  onToggleOverride: (val: boolean) => void;
  overrideDistanceStr: string;
  onChangeOverrideDistance: (val: string) => void;
  overrideReason: string;
  onChangeOverrideReason: (val: string) => void;
  onViewRoute: () => void;
  isSubmitting: boolean;
  onSubmit: () => void;
}

export const Step3MileageCalculation: React.FC<Step3MileageCalculationProps> = ({
  autoGpsDistanceKm,
  mileageRatePerKm,
  claimableMileageAmount,
  activeDistance,
  isOverridden,
  onToggleOverride,
  overrideDistanceStr,
  onChangeOverrideDistance,
  overrideReason,
  onChangeOverrideReason,
  onViewRoute,
  isSubmitting,
  onSubmit,
}) => {
  return (
    <View style={styles.container}>
      {/* ── 1. Journey Distance & Rate Card ───────────────── */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <AppText style={styles.sectionLabel}>JOURNEY & RATE PARAMETERS</AppText>
          <AppText style={styles.sectionSub}>Policy verified</AppText>
        </View>

        <View style={styles.metricsGrid}>
          {/* Distance Box */}
          <View style={styles.metricBox}>
            <AppText style={styles.metricBoxLabel}>JOURNEY DISTANCE</AppText>
            <AppText style={styles.metricBoxValue}>{autoGpsDistanceKm} km</AppText>
            <TouchableOpacity
              style={styles.viewRouteBtn}
              onPress={onViewRoute}
              activeOpacity={0.7}
            >
              <Navigation size={11} color={Colors.primary} strokeWidth={2.4} />
              <AppText style={styles.viewRouteBtnText}>View Route</AppText>
            </TouchableOpacity>
          </View>

          {/* Rate Box */}
          <View style={styles.metricBox}>
            <AppText style={styles.metricBoxLabel}>APPROVED RATE</AppText>
            <AppText style={styles.metricBoxValue}>₹{mileageRatePerKm}</AppText>
            <View style={styles.rateUnitBadge}>
              <AppText style={styles.rateUnitBadgeText}>per km</AppText>
            </View>
          </View>
        </View>
      </View>

      {/* ── 2. Claimable Total Hero Card ──────────────────── */}
      <View style={styles.claimableHeroCard}>
        <View style={styles.claimableHeroTop}>
          <View style={styles.calcIconCircle}>
            <Calculator size={16} color={Colors.primary} strokeWidth={2.2} />
          </View>
          <AppText style={styles.claimableHeroLabel}>REIMBURSABLE AMOUNT</AppText>
        </View>

        <AppText style={styles.claimableHeroValue}>
          ₹ {claimableMileageAmount.toFixed(2)}
        </AppText>

        <View style={styles.formulaPill}>
          <AppText style={styles.formulaPillText}>
            Calculation: {activeDistance} km × ₹{mileageRatePerKm}/km
          </AppText>
        </View>
      </View>

      {/* ── 3. Manual Distance Override Card ──────────────── */}
      <View style={styles.card}>
        <TouchableOpacity
          style={styles.overrideToggleRow}
          onPress={() => onToggleOverride(!isOverridden)}
          activeOpacity={0.7}
        >
          <View
            style={[
              styles.checkboxSquare,
              isOverridden && styles.checkboxSquareActive,
            ]}
          >
            {isOverridden && (
              <Check size={12} color="#FFFFFF" strokeWidth={3} />
            )}
          </View>
          <View style={styles.overrideToggleTextCol}>
            <AppText style={styles.overrideToggleTitle}>
              Override distance manually
            </AppText>
            <AppText style={styles.overrideToggleSub}>
              Enable if route had diversions or detours
            </AppText>
          </View>
        </TouchableOpacity>

        {isOverridden && (
          <View style={styles.overrideForm}>
            <View style={styles.fieldBlock}>
              <AppText style={styles.fieldLabel}>ACTUAL DISTANCE TRAVELED (KM)</AppText>
              <AppTextInput
                style={styles.textInputSingle}
                value={overrideDistanceStr}
                onChangeText={onChangeOverrideDistance}
                keyboardType="numeric"
                placeholder="e.g. 52.0"
                placeholderTextColor="#94A3B8"
              />
            </View>

            <View style={styles.fieldBlock}>
              <AppText style={styles.fieldLabel}>JUSTIFICATION / REASON *</AppText>
              <AppTextInput
                style={styles.textInputArea}
                value={overrideReason}
                onChangeText={onChangeOverrideReason}
                placeholder="e.g. Highway bridge closed, detour taken via ring road"
                placeholderTextColor="#94A3B8"
                multiline
                numberOfLines={2}
              />
            </View>

            <View style={styles.overrideWarningCard}>
              <AlertTriangle size={15} color="#D97706" strokeWidth={2.4} />
              <AppText style={styles.overrideWarningText}>
                Manual overrides are logged and require Branch Admin approval.
              </AppText>
            </View>
          </View>
        )}
      </View>

      {/* ── 4. Final Submit CTA ───────────────────────────── */}
      <TouchableOpacity
        style={[
          styles.primaryActionButton,
          isSubmitting && styles.btnDisabled,
        ]}
        onPress={onSubmit}
        disabled={isSubmitting}
        activeOpacity={0.85}
      >
        <AppText style={styles.primaryActionButtonText}>
          {isSubmitting ? 'Submitting...' : 'Submit Expense'}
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
  metricsGrid: {
    flexDirection: 'row',
    gap: 10,
  },
  metricBox: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    gap: 6,
  },
  metricBoxLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
    color: '#64748B',
    letterSpacing: 0.5,
  },
  metricBoxValue: {
    fontSize: FontSizes.xl,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  viewRouteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  viewRouteBtnText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
  rateUnitBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Radius.full,
  },
  rateUnitBadgeText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.semiBold,
    color: '#64748B',
  },
  claimableHeroCard: {
    backgroundColor: '#EFF6FF',
    borderRadius: Radius.lg,
    padding: 18,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    gap: 6,
    ...Shadow.card,
  },
  claimableHeroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  calcIconCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  claimableHeroLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
    color: '#1E40AF',
    letterSpacing: 0.7,
  },
  claimableHeroValue: {
    fontSize: FontSizes.display,
    fontFamily: Fonts.extraBold,
    color: Colors.primary,
    letterSpacing: -0.5,
  },
  formulaPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: Radius.full,
    borderWidth: 0.5,
    borderColor: '#BFDBFE',
    marginTop: 2,
  },
  formulaPillText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: '#475569',
  },
  overrideToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkboxSquare: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: '#94A3B8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxSquareActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  overrideToggleTextCol: {
    flex: 1,
  },
  overrideToggleTitle: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#1E293B',
  },
  overrideToggleSub: {
    fontSize: FontSizes.s9,
    color: '#64748B',
    marginTop: 1,
  },
  overrideForm: {
    gap: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  fieldBlock: {
    gap: 5,
  },
  fieldLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#64748B',
    letterSpacing: 0.5,
  },
  textInputSingle: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  textInputArea: {
    backgroundColor: '#F8FAFC',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 10,
    fontSize: FontSizes.sm,
    color: '#0F172A',
    minHeight: 58,
    textAlignVertical: 'top',
  },
  overrideWarningCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF3C7',
    padding: 10,
    borderRadius: 8,
    borderWidth: 0.5,
    borderColor: '#FDE68A',
  },
  overrideWarningText: {
    fontSize: FontSizes.s9,
    color: '#92400E',
    fontFamily: Fonts.semiBold,
    flex: 1,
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
