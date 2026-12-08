import React, { useRef, useEffect, useMemo } from 'react';
import { View, TouchableOpacity, StyleSheet, Animated, Easing, Platform } from 'react-native';
import dayjs from 'dayjs';
import { Bell, RefreshCw, Calendar, Wifi } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DashboardUserData } from '../mockData';
import { useNetworkStatus } from '../../../hooks';
import { Spacing, Radius, Colors, Fonts } from '../../../theme';
import { SafeImage } from '../../../components/common/SafeImage';
import { AppText } from '../../../components/common';

interface Props {
  user: DashboardUserData;
  onNotificationPress?: () => void;
  onProfilePress?: () => void;
  onRefreshPress?: () => void;
  isRefreshing?: boolean;
}

export const DashboardHeader: React.FC<Props> = ({
  user,
  onNotificationPress,
  onProfilePress,
  onRefreshPress,
  isRefreshing = false,
}) => {
  const insets = useSafeAreaInsets();
  const network = useNetworkStatus();
  const spinValue = useRef(new Animated.Value(0)).current;

  // Determine dynamic greeting based on time of day
  const greeting = useMemo(() => {
    const hour = dayjs().hour();
    if (hour < 12) {
      return 'Good morning,';
    }
    if (hour < 17) {
      return 'Good afternoon,';
    }
    return 'Good evening,';
  }, []);

  const formattedDate = useMemo(() => {
    return dayjs().format('ddd, D MMM');
  }, []);

  useEffect(() => {
    if (isRefreshing) {
      Animated.loop(
        Animated.timing(spinValue, {
          toValue: 1,
          duration: 850,
          easing: Easing.linear,
          useNativeDriver: true,
        })
      ).start();
    } else {
      spinValue.stopAnimation();
      spinValue.setValue(0);
    }
  }, [isRefreshing, spinValue]);

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View
      style={[
        styles.headerContainer,
        { paddingTop: insets.top > 0 ? insets.top + 8 : 14 },
      ]}
    >
      {/* Top Bar: User Profile & Actions */}
      <View style={styles.headerContentRow}>
        {/* Left: User Profile & Status */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onProfilePress}
          style={styles.headerLeft}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        >
          <View style={styles.avatarWrapper}>
            <SafeImage
              iconColor="#FFFFFF"
              uri={user.avatarUrl}
              placeholderType="avatar"
              style={styles.avatarImage}
              containerStyles={styles.avatarContainer}
            />
            <View
              style={[
                styles.statusDotBadge,
                { backgroundColor: network.dotColor || '#10B981' },
              ]}
            />
          </View>
          <View style={styles.userTextContainer}>
            <AppText numberOfLines={1} style={styles.welcomeText}>
              {greeting}
            </AppText>
            <AppText numberOfLines={1} style={styles.userNameText}>
              {user.name}
            </AppText>
          </View>
        </TouchableOpacity>

        {/* Right: Sleek Sync Capsule + Frosted Bell */}
        <View style={styles.headerRight}>
          {/* Horizontal Sync Capsule */}
          <TouchableOpacity
            style={[
              styles.syncPill,
              isRefreshing && styles.syncPillActive,
            ]}
            activeOpacity={0.75}
            onPress={onRefreshPress}
            disabled={isRefreshing}
            accessibilityLabel={
              isRefreshing
                ? 'Syncing data'
                : `Last synced at ${user.lastSync}. Tap to sync.`
            }
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Animated.View style={{ transform: [{ rotate: spin }] }}>
              <RefreshCw
                size={12}
                color={isRefreshing ? '#93C5FD' : '#FFFFFF'}
                strokeWidth={2.4}
              />
            </Animated.View>
            <AppText
              numberOfLines={1}
              style={[
                styles.syncPillText,
                isRefreshing && styles.syncPillTextActive,
              ]}
            >
              {isRefreshing ? 'Syncing...' : user.lastSync || 'Sync'}
            </AppText>
          </TouchableOpacity>

          {/* Frosted Notification Bell */}
          <TouchableOpacity
            style={styles.bellButton}
            activeOpacity={0.75}
            onPress={onNotificationPress}
            accessibilityLabel="Notifications"
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Bell size={18} color="#FFFFFF" strokeWidth={2.2} />
            {user.unreadNotifications > 0 && (
              <View style={styles.notificationBadge}>
                <AppText style={styles.notificationBadgeText} numberOfLines={1}>
                  {user.unreadNotifications > 99 ? '99+' : user.unreadNotifications}
                </AppText>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Date & Network Status Sub-Strip */}
      <View style={styles.subHeaderStrip}>
        <View style={styles.dateChip}>
          <Calendar size={13} color="#93C5FD" strokeWidth={2.2} />
          <AppText style={styles.dateChipText}>{formattedDate}</AppText>
        </View>

        <View style={styles.networkStatusChip}>
          <Wifi
            size={12}
            color={network.isConnected ? '#86EFAC' : '#FCA5A5'}
            strokeWidth={2.2}
          />
          <AppText
            style={[
              styles.networkStatusText,
              { color: network.isConnected ? '#BBF7D0' : '#FECDD3' },
            ]}
          >
            {network.isConnected ? 'Online' : 'Offline'}
          </AppText>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: Colors.primary,
    borderBottomLeftRadius: 22,
    borderBottomRightRadius: 22,
    paddingHorizontal: Spacing.lg,
    paddingBottom: 14,
    borderWidth: 1,
    borderColor: '#153278',
    ...Platform.select({
      ios: {
        shadowColor: '#0F2460',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  headerContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginRight: Spacing.sm,
  },
  avatarWrapper: {
    position: 'relative',
  },
  avatarContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.85)',
    overflow: 'hidden',
  },
  avatarImage: {
    height: '100%',
    width: '100%',
    borderRadius: 1000,
  },
  statusDotBadge: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 13,
    height: 13,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  userTextContainer: {
    flexShrink: 1,
    justifyContent: 'center',
  },
  welcomeText: {
    fontSize: 12,
    fontFamily: Fonts.medium,
    color: '#93C5FD',
    marginBottom: 1,
    letterSpacing: 0.2,
  },
  userNameText: {
    fontSize: 17,
    color: '#FFFFFF',
    fontFamily: Fonts.extraBold,
    letterSpacing: -0.3,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  syncPill: {
    height: 34,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: Radius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
  },
  syncPillActive: {
    borderColor: '#93C5FD',
    backgroundColor: 'rgba(37, 99, 235, 0.4)',
  },
  syncPillText: {
    fontSize: 11.5,
    fontFamily: Fonts.semiBold,
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  syncPillTextActive: {
    color: '#93C5FD',
  },
  bellButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#EF4444',
    borderWidth: 1.5,
    borderColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 3,
  },
  notificationBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontFamily: Fonts.extraBold,
    textAlign: 'center',
    includeFontPadding: false,
    lineHeight: 11,
  },
  subHeaderStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  dateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateChipText: {
    fontSize: 12,
    color: '#DBEAFE',
    fontFamily: Fonts.semiBold,
    letterSpacing: -0.1,
  },
  networkStatusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  networkStatusText: {
    fontSize: 11,
    fontFamily: Fonts.semiBold,
  },
});

export default DashboardHeader;
