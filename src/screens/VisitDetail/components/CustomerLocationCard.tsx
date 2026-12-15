import React from 'react';
import {
  Compass,
  Mail,
  MapPin,
  Navigation,
  Phone,
} from 'lucide-react-native';
import { VisitItem } from '../../../types/schedule';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { AppText, SectionCard } from '../../../components/common';
import { Colors, Fonts, FontSizes, Radius, Shadow } from '../../../theme';
import { makePhoneCall, openMapLocation, sendEmail, sendSMS, startNavigation } from '../../../utils';

interface Props {
  visit: VisitItem;
}

export const CustomerLocationCard: React.FC<Props> = ({ visit }) => {

  const initials = (visit.insuredName || 'U')
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const fullAddress =
    typeof visit.lossLocation === 'string'
      ? visit.lossLocation
      : `${[visit.lossLocation.address, visit.lossLocation.city, visit.lossLocation.state]
        .filter(Boolean)
        .join(', ')}${visit.lossLocation.pincode ? ' – ' + visit.lossLocation.pincode : ''}`;

  // Split optional role in parentheses e.g. "Anil Verma (Workshop Manager)"
  const contactMatch = visit.contactName?.match(/^(.*?)\s*\((.*?)\)$/);
  const contactDisplayName = contactMatch ? contactMatch[1] : visit.contactName;
  const contactRole = contactMatch ? contactMatch[2] : undefined;

  const handleCall = (phoneNumber?: string) => {
    makePhoneCall(phoneNumber || visit.insuredPhone);
  };

  const handleSendSMS = (phoneNumber?: string) => {
    sendSMS(phoneNumber || visit.insuredPhone);
  };

  return (
    <>
      {/* Card 2: Insured Customer */}
      <SectionCard>
        <View style={localStyles.customerHeader}>
          <View style={localStyles.avatarCircle}>
            <AppText style={localStyles.avatarText}>{initials}</AppText>
          </View>
          <View style={localStyles.customerTitleGroup}>
            <AppText style={localStyles.microLabel}>INSURED CUSTOMER</AppText>
            <AppText style={localStyles.customerName} numberOfLines={1}>
              {visit.insuredName}
            </AppText>
          </View>
        </View>

        {/* Contact Details Sub-box */}
        <View style={localStyles.contactBox}>
          {visit.insuredPhone &&
            <View style={localStyles.phoneRow}>
              <View style={localStyles.contactLeft}>
                <Phone size={15} color="#64748B" strokeWidth={2} />
                <AppText style={localStyles.phoneText}>{visit.insuredPhone}</AppText>
              </View>

              <View style={localStyles.contactActions}>
                {/* <TouchableOpacity
                activeOpacity={0.75}
                style={localStyles.smsCircleBtn}
                onPress={() => handleSendSMS(visit.insuredPhone)}
                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
              >
                <MessageSquare size={15} color="#334155" strokeWidth={2} />
              </TouchableOpacity> */}

                <TouchableOpacity
                  activeOpacity={0.8}
                  style={localStyles.callCircleBtn}
                  onPress={() => handleCall(visit.insuredPhone)}
                  hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                >
                  <Phone size={15} color="#FFFFFF" strokeWidth={2.2} />
                </TouchableOpacity>

              </View>
            </View>
          }

          {visit.insuredEmail && (
            <>
              <View style={localStyles.boxDivider} />
              <TouchableOpacity
                style={localStyles.emailRow}
                onPress={() => sendEmail(visit.insuredEmail)}
                activeOpacity={0.7}
              >
                <View style={localStyles.emailLeft}>
                  <Mail size={15} color="#64748B" strokeWidth={2} />
                  <AppText style={localStyles.emailText} numberOfLines={1}>
                    {visit.insuredEmail}
                  </AppText>
                </View>

                <View style={localStyles.mailCircleBtn}>
                  <Mail size={14} color="#334155" strokeWidth={2} />
                </View>
              </TouchableOpacity>
            </>
          )}

          {visit.insuredAddress ? (
            <>
              <View style={localStyles.boxDivider} />
              <TouchableOpacity
                activeOpacity={0.7}
                style={localStyles.addressRow}
                onPress={() => startNavigation({ address: visit.insuredAddress }, visit.insuredName)}
              >
                <View style={localStyles.addressLeft}>
                  <MapPin size={15} color="#64748B" strokeWidth={2} />
                  <AppText style={localStyles.customerAddressText}>
                    {visit.insuredAddress}
                  </AppText>
                </View>

                <View style={localStyles.mailCircleBtn}>
                  <Navigation size={14} color="#334155" strokeWidth={2} />
                </View>
              </TouchableOpacity>
            </>
          ) : null}
        </View>
      </SectionCard>

      {/* Card 3: Site Location */}
      <SectionCard style={localStyles.locationCard}>
        {/* Stylized Map Visual Banner */}
        <TouchableOpacity
          activeOpacity={0.9}
          style={localStyles.mapBanner}
          onPress={() => openMapLocation(visit.lossLocation, visit.insuredName)}
        >
          <View style={localStyles.mapParkPatch} />
          <View style={localStyles.mapWaterPatch} />
          <View style={localStyles.mapRoadDiag1} />
          <View style={localStyles.mapRoadDiag2} />
          <View style={localStyles.mapRoadCross} />

          <View style={localStyles.mapPinWrap}>
            <MapPin size={28} color="#C2410C" fill="#EA580C" strokeWidth={1.8} />
          </View>

          <View style={localStyles.mapDistancePill}>
            <Compass size={12} color="#16A34A" strokeWidth={2.3} />
            {/* <AppText style={localStyles.mapDistanceText}>
              {visit.travelToNext?.duration
                ? `${visit.distance} · ${visit.travelToNext.duration}`
                : visit.distance}
            </AppText> */}
          </View>
        </TouchableOpacity>

        <View style={localStyles.locationBody}>
          <View style={localStyles.addressBlock}>
            <AppText style={localStyles.microLabel}>SITE LOCATION</AppText>
            <AppText style={localStyles.addressText}>{fullAddress}</AppText>
          </View>

          {/* Site Contact Person */}
          {visit.contactName ? (
            <View style={localStyles.siteContactBox}>
              <View style={localStyles.siteContactInfo}>
                <AppText style={localStyles.siteContactName} numberOfLines={1}>
                  {contactDisplayName}
                </AppText>
                {contactRole ? (
                  <AppText style={localStyles.siteContactMeta}>{contactRole}</AppText>
                ) : null}
                {visit.contactPhone ? (
                  <AppText style={localStyles.siteContactMeta}>
                    {visit.contactPhone}
                  </AppText>
                ) : null}
              </View>

              {visit.contactPhone ? (
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={localStyles.siteCallBtn}
                  onPress={() => handleCall(visit.contactPhone)}
                >
                  <Phone size={13} color={Colors.primary} strokeWidth={2.3} />
                  <AppText style={localStyles.siteCallText}>Call</AppText>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : null}

          {/* Map Action Buttons */}
          <View style={localStyles.mapButtonsRow}>
            <TouchableOpacity
              activeOpacity={0.75}
              style={localStyles.openMapBtn}
              onPress={() => openMapLocation(visit.lossLocation, visit.insuredName)}
            >
              <MapPin size={15} color={Colors.primary} strokeWidth={2.2} />
              <AppText style={localStyles.openMapText}>Open Maps</AppText>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.82}
              style={localStyles.navigateBtn}
              onPress={() => startNavigation(visit.lossLocation, visit.insuredName || 'Survey Site')}
            >
              <Navigation size={15} color="#FFFFFF" strokeWidth={2.2} />
              <AppText style={localStyles.navigateText}>Navigate</AppText>
            </TouchableOpacity>
          </View>
        </View>
      </SectionCard>
    </>
  );
};

const localStyles = StyleSheet.create({
  customerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8EFFC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
  customerTitleGroup: {
    flex: 1,
  },
  microLabel: {
    color: '#64748B',
    letterSpacing: 0.6,
    fontSize: FontSizes.s8,
    fontFamily: Fonts.bold,
  },
  customerName: {
    color: '#0F172A',
    fontSize: FontSizes.lg,
    fontFamily: Fonts.bold,
  },
  contactBox: {
    backgroundColor: '#F4F7FB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  contactLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  phoneText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  contactActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  smsCircleBtn: {
    width: 34,
    height: 34,
    borderWidth: .5,
    borderRadius: 17,
    alignItems: 'center',
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  callCircleBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  emailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  emailLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  mailCircleBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emailText: {
    flex: 1,
    fontSize: FontSizes.sm,
    fontFamily: Fonts.semiBold,
    color: Colors.primary,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  addressLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  customerAddressText: {
    flex: 1,
    fontSize: FontSizes.sm,
    fontFamily: Fonts.medium,
    color: '#334155',
    lineHeight: 18,
  },
  locationCard: {
    padding: 0,
    gap: 0,
    overflow: 'hidden',
  },
  mapBanner: {
    height: 104,
    backgroundColor: '#E9EEF5',
    position: 'relative',
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapParkPatch: {
    position: 'absolute',
    right: -10,
    top: -12,
    width: 140,
    height: 80,
    borderRadius: 24,
    backgroundColor: '#DDF3E4',
  },
  mapWaterPatch: {
    position: 'absolute',
    left: 16,
    bottom: -24,
    width: 110,
    height: 60,
    borderRadius: 20,
    backgroundColor: '#DDEAFE',
  },
  mapRoadDiag1: {
    position: 'absolute',
    width: '140%',
    height: 7,
    backgroundColor: '#FFFFFF',
    transform: [{ rotate: '14deg' }],
    top: 44,
  },
  mapRoadDiag2: {
    position: 'absolute',
    width: 6,
    height: 140,
    backgroundColor: '#FFFFFF',
    transform: [{ rotate: '22deg' }],
    left: '48%',
  },
  mapRoadCross: {
    position: 'absolute',
    width: '120%',
    height: 5,
    backgroundColor: '#F8FAFC',
    transform: [{ rotate: '-18deg' }],
    top: 66,
  },
  mapPinWrap: {
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  mapDistancePill: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.white,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    ...Shadow.card,
  },
  mapDistanceText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: '#15803D',
  },
  locationBody: {
    padding: 14,
    gap: 12,
  },
  addressBlock: {
    gap: 3,
  },
  addressText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    lineHeight: 19,
  },
  siteContactBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F4F7FB',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 10,
  },
  siteContactInfo: {
    flex: 1,
    gap: 1,
  },
  siteContactName: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  siteContactMeta: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.regular,
    color: '#64748B',
  },
  siteCallBtn: {
    gap: 5,
    borderWidth: .5,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    borderColor: '#E2E8F0',
    borderRadius: Radius.full,
    backgroundColor: Colors.white,
  },
  siteCallText: {
    color: Colors.primary,
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
  },
  mapButtonsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  openMapBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#F4F7FB',
    borderRadius: Radius.full,
    paddingVertical: 12,
  },
  openMapText: {
    color: Colors.primary,
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
  },
  navigateBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
    paddingVertical: 12,
  },
  navigateText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: Colors.white,
  },
});

export default CustomerLocationCard;
