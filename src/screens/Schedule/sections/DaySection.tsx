import React, { useCallback } from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { getStatusDotColor } from '../styles';
import { Colors, Radius, Fonts, FontSizes } from '../../../theme';
import { Clock, Layers } from 'lucide-react-native';
import { VisitItem } from '../../../types/schedule';
import { DaySummaryCard } from '../components/DaySummaryCard';
import { makePhoneCall, startNavigation } from '../../../utils';
import { MdFlatList } from '../../../components/common/MdFlatList';
import { ScheduleVisitCard } from '../components/ScheduleVisitCard';
import { DayTransitConnector } from '../components/DayTransitConnector';
import { AppText } from '../../../components/common';

export interface DaySectionProps {
  dateTitle: string; // e.g. "Mon, 7 Sep 2026"
  visits: VisitItem[];
  onSelectVisit: (visit: VisitItem) => void;
  onRefresh?: () => void;
}

export const DaySection: React.FC<DaySectionProps> = ({
  dateTitle,
  visits,
  onSelectVisit,
  onRefresh,
}) => {
  const getNodeColor = (_index: number, status: string) => {
    return getStatusDotColor(status);
  };

  const handleCall = useCallback((phone?: string) => {
    makePhoneCall(phone);
  }, []);

  const handleNavigate = useCallback((visit: VisitItem) => {
    startNavigation(visit.lossLocation, visit.insuredName || 'Survey Inspection');
  }, []);

  const renderTimelineItem = ({ item: visit, index }: { item: VisitItem; index: number }) => {
    const nodeColor = getNodeColor(index, visit.status);
    const isLast = index === visits.length - 1;
    const isNextUp = index === 0 && visit.status === 'on_time';

    // Check if other visits share the exact same start time (concurrent appointments)
    const concurrentVisits = visits.filter(
      (v) => v.id !== visit.id && v.time === visit.time
    );
    const isConcurrent = concurrentVisits.length > 0;

    // Check if the next visit is in the same time slot so we skip false transit travel time
    const nextVisit = visits[index + 1];
    const isSameTimeAsNext = nextVisit && nextVisit.time === visit.time;

    return (
      <View style={styles.timelineRowContainer}>
        {/* Left Rail Column */}
        <View style={styles.railColumn}>
          <View style={[styles.timelineNodeOuter, { borderColor: nodeColor }]}>
            <View style={[styles.timelineNodeInner, { backgroundColor: nodeColor }]} />
          </View>
          {!isLast && <View style={styles.railLine} />}
        </View>

        {/* Content Column */}
        <View style={styles.contentColumn}>
          {/* Time Row */}
          <View style={styles.timeRow}>
            <View style={styles.timeTagBox}>
              <Clock size={13} color="#1E293B" strokeWidth={2.2} />
              <AppText style={styles.timeText}>
                {visit.time}
                {visit.endTime ? ` – ${visit.endTime}` : ''}
              </AppText>
            </View>

            <View style={styles.timeRowRightBadges}>
              {isConcurrent && (
                <View style={styles.concurrentPill}>
                  <Layers size={11} color="#B45309" strokeWidth={2.4} />
                  <AppText style={styles.concurrentText}>
                    Concurrent ({concurrentVisits.length + 1})
                  </AppText>
                </View>
              )}

              {isNextUp && (
                <View style={styles.activeTagPill}>
                  <View style={styles.activePulsingDot} />
                  <AppText style={styles.activeTagText}>NEXT UP</AppText>
                </View>
              )}
            </View>
          </View>

          {/* Reusable Visit Card */}
          <ScheduleVisitCard
            visit={visit}
            onCall={handleCall}
            onSelect={onSelectVisit}
            onNavigate={handleNavigate}
          />

          {/* Travel Connector between visits (skipped if concurrent in same window) */}
          {visit.travelToNext && !isLast && !isSameTimeAsNext && (
            <DayTransitConnector travel={visit.travelToNext} />
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <MdFlatList<VisitItem>
        data={visits}
        refresh={onRefresh}
        renderItem={renderTimelineItem}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        ListHeaderComponent={
          visits.length > 0 ? (
            <DaySummaryCard dateTitle={dateTitle} visits={visits} />
          ) : null
        }
        empty={{
          title: 'No Visits Scheduled',
          message: `There are no survey inspection visits scheduled for ${dateTitle}.`,
          icon: <Clock size={36} color={Colors.primary} strokeWidth={1.8} />,
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 100,
  },
  timelineRowContainer: {
    flexDirection: 'row',
  },
  railColumn: {
    width: 28,
    alignItems: 'center',
    paddingTop: 6,
  },
  timelineNodeOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2.5,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  timelineNodeInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  railLine: {
    flex: 1,
    width: 1.5,
    marginTop: 7,
    backgroundColor: '#CBD5E1',
  },
  contentColumn: {
    flex: 1,
    paddingLeft: 8,
    paddingBottom: 12,
  },
  timeRow: {
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeTagBox: {
    gap: 6,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 5,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  timeText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#1E293B',
    letterSpacing: -0.2,
  },
  timeRowRightBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  concurrentPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 7,
    paddingVertical: 3.5,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  concurrentText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#B45309',
  },
  activeTagPill: {
    gap: 5,
    borderWidth: 1,
    paddingVertical: 4,
    alignItems: 'center',
    paddingHorizontal: 8,
    flexDirection: 'row',
    borderColor: '#86EFAC',
    borderRadius: Radius.full,
    backgroundColor: '#DCFCE7',
  },
  activePulsingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#16A34A',
  },
  activeTagText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
    color: '#15803D',
    letterSpacing: 0.3,
  },
});
