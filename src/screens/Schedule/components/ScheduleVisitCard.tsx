import React from 'react';
import { View, StyleSheet, TouchableOpacity, StyleProp, ViewStyle, Platform } from 'react-native';
import {
  Car,
  ChevronRight,
  Navigation,
  Phone,
  MapPin,
  House,
  HeartPulse,
  Flame,
  ShieldCheck,
} from 'lucide-react-native';
import { VisitItem } from '../../../types/schedule';
import { Colors, Radius, Spacing, Shadow, getAccentBorder, Fonts, FontSizes } from '../../../theme';
import { AppText } from '../../../components/common';

export interface ScheduleVisitCardProps {
  visit: VisitItem;
  onSelect: (visit: VisitItem) => void;
  onCall?: (phone?: string) => void;
  onNavigate?: (visit: VisitItem) => void;
  style?: StyleProp<ViewStyle>;
}

export const getLobBadge = (lob?: string) => {
  switch (lob) {
    case 'Motor':
      return {
        bg: '#EFF6FF',
        text: '#1D4ED8',
        border: '#BFDBFE',
        accent: '#2563EB',
      };
    case 'Home':
      return {
        bg: '#FFF7ED',
        text: '#C2410C',
        border: '#FED7AA',
        accent: '#EA580C',
      };
    case 'Health':
      return {
        bg: '#FAF5FF',
        text: '#7E22CE',
        border: '#E9D5FF',
        accent: '#9333EA',
      };
    case 'Fire':
      return {
        bg: '#FEF2F2',
        text: '#B91C1C',
        border: '#FECACA',
        accent: '#DC2626',
      };
    default:
      return {
        bg: '#F0FDFA',
        text: '#0F766E',
        border: '#99F6E4',
        accent: '#0D9488',
      };
  }
};

export const getStatusBadge = (status: string) => {
  switch (status) {
    case 'completed':
      return { bg: '#DCFCE7', text: '#16A34A', border: '#86EFAC', label: 'Completed' };
    case 'on_time':
      return { bg: '#E0F2FE', text: '#0284C7', border: '#BAE6FD', label: 'On Time' };
    case 'at_risk':
      return { bg: '#FEF3C7', text: '#D97706', border: '#FDE68A', label: 'At Risk' };
    case 'overdue':
      return { bg: '#FEE2E2', text: '#DC2626', border: '#FECACA', label: 'Overdue' };
    case 'upcoming':
    default:
      return { bg: '#F8FAFC', text: '#64748B', border: '#E2E8F0', label: 'Upcoming' };
  }
};

export const renderLobIcon = (lob: string | undefined, color: string) => {
  switch (lob) {
    case 'Motor':
      return <Car size={13} color={color} strokeWidth={2.4} />;
    case 'Home':
      return <House size={13} color={color} strokeWidth={2.4} />;
    case 'Health':
      return <HeartPulse size={13} color={color} strokeWidth={2.4} />;
    case 'Fire':
      return <Flame size={13} color={color} strokeWidth={2.4} />;
    default:
      return <ShieldCheck size={13} color={color} strokeWidth={2.4} />;
  }
};

export const ScheduleVisitCard: React.FC<ScheduleVisitCardProps> = ({
  visit,
  onSelect,
  onCall,
  onNavigate,
  style,
}) => {
  const lobName = visit.lob?.trim() || '';
  const lobStyle = getLobBadge(lobName);
  const statusStyle = getStatusBadge(visit.status);
  const statusLabel = visit.adminInstructions?.trim() || '';
  const claimRef = (visit.grNo || visit.claimId || '').trim();
  const hasCompanyInfo = Boolean(
    visit.insuranceCompany?.trim() || visit.insuredName?.trim()
  );
  const locationText =
    visit.lossLocation?.address || visit.lossLocation?.city || '';
  const hasCoordinates =
    Boolean(visit.lossLocation?.latitude) &&
    Boolean(visit.lossLocation?.longitude);
  const canNavigate = Boolean(
    onNavigate && (hasCoordinates || locationText)
  );

  return (
    <TouchableOpacity
      activeOpacity={0.88}
      onPress={() => onSelect(visit)}
      style={[
        styles.card,
        getAccentBorder(lobStyle.accent),
        style,
      ]}
    >
      <View style={styles.cardMainContent}>
        {/* Top Badges Row */}
        {(Boolean(lobName) || Boolean(claimRef) || Boolean(statusLabel)) && (
          <View style={styles.cardTopRow}>
            {/* LOB Tag */}
            {Boolean(lobName) && (
              <View
                style={[
                  styles.lobBadge,
                  {
                    backgroundColor: lobStyle.bg,
                    borderColor: lobStyle.border,
                  },
                ]}
              >
                {renderLobIcon(lobName, lobStyle.text)}
                <AppText
                  style={[
                    styles.lobBadgeText,
                    { color: lobStyle.text },
                  ]}
                >
                  {lobName}
                </AppText>
              </View>
            )}

            {/* Claim ID Pill */}
            {Boolean(claimRef) && (
              <View style={styles.claimIdPill}>
                <AppText style={styles.claimIdText} numberOfLines={1}>
                  {claimRef}
                </AppText>
              </View>
            )}

            {/* Status Tag */}
            {Boolean(statusLabel) && (
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor: statusStyle.bg,
                    borderColor: statusStyle.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.statusDot,
                    { backgroundColor: statusStyle.text },
                  ]}
                />
                <AppText
                  style={[
                    styles.statusBadgeText,
                    { color: statusStyle.text },
                  ]}
                >
                  {statusLabel}
                </AppText>
              </View>
            )}
          </View>
        )}

        {/* Insurer & Insured Name */}
        {hasCompanyInfo && (
          <View style={styles.companyInfoRow}>
            {Boolean(visit.insuranceCompany?.trim()) && (
              <AppText style={styles.companyName} numberOfLines={1}>
                {visit.insuranceCompany}
              </AppText>
            )}
            {Boolean(visit.insuredName?.trim()) && (
              <AppText style={styles.insuredName} numberOfLines={1}>
                Insured: <AppText style={styles.insuredBold}>{visit.insuredName}</AppText>
              </AppText>
            )}
          </View>
        )}

        {/* Loss Location Snippet */}
        {Boolean(locationText) && (
          <View style={styles.locationRow}>
            <MapPin size={14} color={Colors.primary} strokeWidth={2.2} style={styles.locIcon} />
            <AppText style={styles.locationText} numberOfLines={1}>
              {locationText}
            </AppText>
            {Boolean(visit.distance?.trim()) && (
              <AppText style={styles.distanceBadge}>
                {visit.distance} away
              </AppText>
            )}
          </View>
        )}

        {/* Quick Action Footer Bar */}
        <View style={styles.cardActionFooter}>
          <View style={styles.actionButtonsGroup}>
            {/* 1-Tap Call */}
            {Boolean(onCall && visit.insuredPhone?.trim()) && (
              <TouchableOpacity
                style={styles.actionBtn}
                activeOpacity={0.7}
                onPress={() => onCall?.(visit.insuredPhone)}
              >
                <Phone size={12} color={Colors.primary} strokeWidth={2.2} />
                <AppText style={styles.actionBtnText}>Call Insured</AppText>
              </TouchableOpacity>
            )}

            {/* 1-Tap Navigate */}
            {canNavigate && (
              <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => onNavigate?.(visit)}
                style={[styles.actionBtn, styles.navigateBtn]}
              >
                <Navigation size={12} color="#059669" strokeWidth={2.2} />
                <AppText style={[styles.actionBtnText, styles.navigateBtnText]}>
                  Directions
                </AppText>
              </TouchableOpacity>
            )}
          </View>

          {/* Detail Chevron Circle */}
          <View style={styles.chevronCircle}>
            <ChevronRight size={15} color={Colors.primary} strokeWidth={2.6} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    flexDirection: 'row',
    borderRadius: Radius.lg,
    backgroundColor: Colors.white,
    ...Shadow.card,
  },
  cardAccentBar: {
    width: 5,
  },
  cardMainContent: {
    flex: 1,
    padding: Spacing.md,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  lobBadge: {
    gap: 4,
    borderRadius: 8,
    borderWidth: .5,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  lobBadgeText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },
  claimIdPill: {
    borderWidth: .5,
    borderRadius: 8,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  claimIdText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#475569',
    letterSpacing: 0.2,
  },
  statusBadge: {
    gap: 5,
    borderWidth: .5,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    borderRadius: Radius.full,
  },
  statusDot: {
    width: 4,
    height: 4,
    borderRadius: 3,
  },
  statusBadgeText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },
  companyInfoRow: {
    marginBottom: 6,
  },
  companyName: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    marginBottom: 2,
    letterSpacing: -0.2,
  },
  insuredName: {
    fontSize: FontSizes.sm,
    color: '#64748B',
  },
  insuredBold: {
    fontFamily: Fonts.semiBold,
    color: '#1E293B',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  locIcon: {
    marginRight: 5,
  },
  locationText: {
    flex: 1,
    fontSize: FontSizes.xs,
    color: '#475569',
    fontFamily: Fonts.medium,
  },
  distanceBadge: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#2563EB',
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginLeft: 6,
  },
  cardActionFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  actionButtonsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  actionBtn: {
    gap: 5,
    borderWidth: .5,
    borderRadius: 18,
    paddingVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    borderColor: '#DBEAFE',
    backgroundColor: '#EFF6FF',
  },
  actionBtnText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#1D4ED8',
  },
  navigateBtn: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
  },
  navigateBtnText: {
    color: '#047857',
  },
  chevronCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
});
