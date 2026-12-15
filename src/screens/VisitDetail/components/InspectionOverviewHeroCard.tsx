import React from 'react';
import dayjs from 'dayjs';
import { StyleSheet, View } from 'react-native';
import { AlertTriangle, Compass } from 'lucide-react-native';
import { VisitItem, VisitStatus } from '../../../types/schedule';
import { Colors, Fonts, FontSizes, Radius } from '../../../theme';
import { AppText, SectionCard } from '../../../components/common';

interface Props {
  visit: VisitItem;
  currentStatus: VisitStatus;
  slaUrgencyHours?: number;
}

export const InspectionOverviewHeroCard: React.FC<Props> = ({
  visit,
  currentStatus,
  slaUrgencyHours,
}) => {
  const parsedDate = dayjs(visit.date);
  const dateNumber = parsedDate.isValid() ? parsedDate.format('D') : '--';
  const dayLabel = parsedDate.isValid() ? parsedDate.format('ddd').toUpperCase() : 'DAY';
  const monthYearLabel = parsedDate.isValid() ? parsedDate.format('MMM YYYY').toUpperCase() : '';


  return (
    <SectionCard>
      {/* Visit Time Banner */}
      <View style={localStyles.timeStrip}>
        <View style={localStyles.calendarBadge}>
          <AppText style={localStyles.calendarDay}>{dayLabel}</AppText>
          <AppText style={localStyles.calendarDate}>{dateNumber}</AppText>
        </View>

        <View style={localStyles.timeDetails}>
          <AppText style={localStyles.microLabel}>
            VISIT TIME{monthYearLabel ? ` · ${monthYearLabel}` : ''}
          </AppText>
          <AppText style={localStyles.timeRange}>
            {visit.time} {visit.endTime ? ` – ${visit.endTime}` : ''}
          </AppText>
          {visit.travelToNext?.duration &&
            <View style={localStyles.distanceRow}>
              <Compass size={12} color="#16A34A" strokeWidth={2.3} />
              <AppText style={localStyles.distanceText}>
                {visit.travelToNext?.duration ? `${visit.distance} · ${visit.travelToNext.duration} away` : visit.distance}
              </AppText>
            </View>
          }
        </View>
      </View>

      {/* Loss Type & Description */}
      {(visit.lossType || visit.description) && (
        <View style={localStyles.lossBox}>
          {visit.lossType ? (<AppText style={localStyles.lossTitle}>{visit.lossType}</AppText>) : null}
          {visit.description ? (<AppText style={localStyles.lossDesc}>{visit.description}</AppText>) : null}
        </View>
      )}

      {/* Conditional SLA Alert */}
      {currentStatus === 'at_risk' && (
        <View style={[localStyles.slaBanner, localStyles.slaAtRisk]}>
          <AlertTriangle size={15} color="#D97706" strokeWidth={2.2} />
          <AppText style={localStyles.slaText}>
            {slaUrgencyHours !== undefined
              ? `Approaching SLA: ${slaUrgencyHours}h left to start inspection.`
              : 'Approaching SLA deadline. Prioritize arrival.'}
          </AppText>
        </View>
      )}

      {currentStatus === 'overdue' && (
        <View style={[localStyles.slaBanner, localStyles.slaOverdue]}>
          <AlertTriangle size={15} color="#DC2626" strokeWidth={2.2} />
          <AppText style={localStyles.slaText}>
            SLA breached — immediate on-site arrival or update required.
          </AppText>
        </View>
      )}
    </SectionCard>
  );
};

const localStyles = StyleSheet.create({
  timeStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F4F7FB',
    borderRadius: 12,
    padding: 10,
  },
  calendarBadge: {
    width: 50,
    height: 50,
    borderRadius: 12,
    paddingVertical: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
  },
  calendarDay: {
    fontSize: FontSizes.s8,
    fontFamily: Fonts.bold,
    color: '#BFDBFE',
    letterSpacing: 0.5,
  },
  calendarDate: {
    fontSize: FontSizes.xl,
    fontFamily: Fonts.extraBold,
    color: Colors.white,
    lineHeight: 22,
  },
  timeDetails: {
    flex: 1,
    gap: 2,
  },
  microLabel: {
    fontSize: FontSizes.s8,
    fontFamily: Fonts.bold,
    color: '#64748B',
    letterSpacing: 0.6,
  },
  timeRange: {
    color: '#0F172A',
    fontSize: FontSizes.lg,
    fontFamily: Fonts.bold,
  },
  distanceRow: {
    gap: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  distanceText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: '#15803D',
  },
  lossBox: {
    gap: 4,
    paddingHorizontal: 2,
  },
  lossTitle: {
    fontSize: FontSizes.base,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    lineHeight: 19,
  },
  lossDesc: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.regular,
    color: '#64748B',
    lineHeight: 18,
  },
  slaBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderRadius: Radius.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderWidth: 1,
  },
  slaAtRisk: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
  slaOverdue: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  slaText: {
    flex: 1,
    fontSize: FontSizes.xs,
    fontFamily: Fonts.medium,
    color: '#334155',
  },
});
