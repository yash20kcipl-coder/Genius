import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { MapPin, ChevronRight, Car, House, HeartPulse, CheckCircle2, Clock } from 'lucide-react-native';
import { TodaySurveyItem } from '../mockData';
import { Fonts, FontSizes } from '../../../theme';
import { AppText } from '../../../components/common';

interface Props {
  item: TodaySurveyItem;
  onPress?: () => void;
}

export const TodaySurveyCard: React.FC<Props> = ({ item, onPress }) => {
  const isOnTime = item.status === 'on_time';

  const renderCategoryIcon = () => {
    const iconColor = item.categoryTextColor;
    switch (item.category) {
      case 'Motor':
        return <Car size={13} color={iconColor} strokeWidth={2.4} />;
      case 'Home':
        return <House size={13} color={iconColor} strokeWidth={2.4} />;
      case 'Health':
        return <HeartPulse size={13} color={iconColor} strokeWidth={2.4} />;
      default:
        return <Car size={13} color={iconColor} strokeWidth={2.4} />;
    }
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      style={styles.card}
      activeOpacity={0.8}
    >
      {/* 1. Time & Distance Header */}
      <View style={styles.timeRow}>
        <AppText style={styles.timeText}>{item.time}</AppText>
        <AppText style={styles.timeDivider}>|</AppText>
        <AppText style={styles.distanceText}>{item.distance}</AppText>
      </View>

      {/* 2. Company Row with Location Pin & Status Badge */}
      <View style={styles.companyRow}>
        <View style={styles.companyLeft}>
          <MapPin
            size={18}
            color={item.pinColor || '#2563EB'}
            strokeWidth={2.2}
            style={styles.pinIcon}
          />
          <AppText style={styles.companyName} numberOfLines={1}>
            {item.companyName}
          </AppText>
        </View>

        <View style={[styles.statusBadge, isOnTime ? styles.onTimeBadge : styles.upcomingBadge]}>
          {isOnTime ? (
            <CheckCircle2 size={13} color="#059669" strokeWidth={2.4} style={styles.statusIcon} />
          ) : (
            <Clock size={13} color="#2563EB" strokeWidth={2.4} style={styles.statusIcon} />
          )}
          <AppText style={[styles.statusText, isOnTime ? styles.onTimeText : styles.upcomingText]}>
            {item.statusLabel}
          </AppText>
        </View>
      </View>

      {/* 3. Middle Section: Content Details & Right Chevron */}
      <View style={styles.contentRow}>
        <View style={styles.detailsCol}>
          <AppText style={styles.contactPerson}>{item.contactPerson}</AppText>
          <AppText style={styles.claimId}>Claim ID: {item.claimId}</AppText>

          {/* 4. Bottom Category Pill */}
          <View
            style={[
              styles.categoryPill,
              {
                backgroundColor: item.categoryBg,
                borderColor: item.categoryBorder || item.categoryBg,
                borderWidth: item.categoryBorder ? 1 : 0,
              },
            ]}
          >
            {renderCategoryIcon()}
            <AppText style={[styles.categoryText, { color: item.categoryTextColor }]}>
              {item.category}
            </AppText>
          </View>
        </View>

        {/* Right navigation arrow */}
        <View style={styles.chevronWrap}>
          <ChevronRight size={22} color="#2563EB" strokeWidth={2.4} />
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: '#1A3C8F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    marginLeft: 26, // Aligns horizontally with the company title right after the pin
    gap: 8,
  },
  timeText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#1E3A8A',
  },
  timeDivider: {
    fontSize: FontSizes.sm,
    color: '#CBD5E1',
    fontFamily: Fonts.regular,
  },
  distanceText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.medium,
    color: '#64748B',
  },
  companyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  companyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  pinIcon: {
    marginRight: 8,
  },
  companyName: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    flex: 1,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 100,
  },
  statusIcon: {
    marginRight: 4,
  },
  statusText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.semiBold,
  },
  onTimeBadge: {
    backgroundColor: '#D1FAE5',
  },
  onTimeText: {
    color: '#059669',
  },
  upcomingBadge: {
    backgroundColor: '#EFF6FF',
  },
  upcomingText: {
    color: '#2563EB',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginLeft: 26, // Indented nicely under the company title
  },
  detailsCol: {
    flex: 1,
    paddingRight: 8,
  },
  contactPerson: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.medium,
    color: '#475569',
    marginBottom: 2,
  },
  claimId: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.medium,
    color: '#64748B',
    marginBottom: 10,
  },
  categoryPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 3.5,
    borderRadius: 100,
    gap: 4.5,
  },
  categoryText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.semiBold,
  },
  chevronWrap: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: 8,
  },
});

export default TodaySurveyCard;
