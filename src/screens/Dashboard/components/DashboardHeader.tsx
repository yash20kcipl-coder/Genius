import dayjs from 'dayjs';
import { DashboardUserData } from '../mockData';
import { useNetworkStatus } from '../../../hooks';
import { AppText } from '../../../components/common';
import React, { useRef, useEffect, useMemo } from 'react';
import { navigate } from '../../../navigation/navigationUtils';
import { Spacing, Radius, Colors, Fonts, Shadow, FontSizes } from '../../../theme';
import { SafeImage } from '../../../components/common/SafeImage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bell, RefreshCw } from 'lucide-react-native';
import {
  DashboardHeroSection,
  DashboardTodaySchedule,
  HeroVariant,
} from './DashboardHeroSection';
import { View, TouchableOpacity, StyleSheet, Animated, Easing } from 'react-native';

interface Props {
  isRefreshing?: boolean;
  user: DashboardUserData;
  onRefreshPress?: () => void;
  todaySchedule?: DashboardTodaySchedule;
  onPrimaryActionPress?: (variant: HeroVariant) => void;
  onSecondaryActionPress?: (variant: HeroVariant) => void;
}

export const DashboardHeader: React.FC<Props> = ({
  user,
  todaySchedule,
  onRefreshPress,
  onPrimaryActionPress,
  onSecondaryActionPress,
  isRefreshing = false,
}) => {
  const insets = useSafeAreaInsets();
  const network = useNetworkStatus();
  const spinValue = useRef(new Animated.Value(0)).current;

  // Determine dynamic greeting based on time of day
  const greeting = useMemo(() => {
    const hour = dayjs().hour();
    if (hour < 12) {
      return 'Good morning';
    }
    if (hour < 17) {
      return 'Good afternoon';
    }
    return 'Good evening';
  }, []);

  const formattedDate = useMemo(() => {
    return `${dayjs().format('ddd, D MMM').toUpperCase()} · TODAY`;
  }, []);

  const initials = useMemo(() => {
    const parts = (user.userName || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'U';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }, [user.userName]);

  const formattedSyncTime = useMemo(() => {
    if (!user.lastSync) return '';
    return user.lastSync.toLowerCase();
  }, [user.lastSync]);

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
          style={styles.headerLeft}
          onPress={() => navigate('Profile')}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
        >
          <View style={styles.avatarWrapper}>
            {user.userAvatar ? (
              <SafeImage
                iconColor="#FFFFFF"
                uri={user.userAvatar}
                placeholderType="avatar"
                style={styles.avatarImage}
                containerStyles={styles.avatarContainer}
              />
            ) : (
              <View style={styles.avatarContainer}>
                <AppText style={styles.avatarInitials}>{initials}</AppText>
              </View>
            )}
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
              {user.userName}
            </AppText>
          </View>
        </TouchableOpacity>

        {/* Right: Frosted Notification Bell */}
        <View style={styles.headerRight}>
          <TouchableOpacity
            activeOpacity={0.75}
            style={styles.bellButton}
            accessibilityLabel="Notifications"
            onPress={() => navigate('Notifications')}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <Bell size={19} color="#FFFFFF" strokeWidth={2} />
            {(typeof user.unreadNotifications !== 'number' || user.unreadNotifications > 0) && (
              <View style={styles.notificationDot} />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Date & Online/Sync Sub-Strip */}
      <View style={styles.subHeaderStrip}>
        <AppText style={styles.dateChipText}>{formattedDate}</AppText>

        <TouchableOpacity
          activeOpacity={0.75}
          disabled={isRefreshing}
          onPress={onRefreshPress}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          style={styles.networkSyncRow}
          accessibilityLabel={
            isRefreshing
              ? 'Syncing data'
              : `Online status ${network.isConnected ? 'Online' : 'Offline'}, synced ${formattedSyncTime}. Tap to sync.`
          }
        >
          {isRefreshing ? (
            <Animated.View style={{ transform: [{ rotate: spin }] }}>
              <RefreshCw size={11} color="#93C5FD" strokeWidth={2.4} />
            </Animated.View>
          ) : (
            <View
              style={[
                styles.onlineDot,
                { backgroundColor: network.isConnected ? '#22C55E' : '#F87171' },
              ]}
            />
          )}
          <AppText style={styles.networkSyncText}>
            {isRefreshing ? 'Syncing...' : `${network.isConnected ? 'Online' : 'Offline'}${formattedSyncTime ? ` · synced ${formattedSyncTime}` : ''}`}
          </AppText>
        </TouchableOpacity>
      </View>

      {/* Hero Survey / Next Stop Section */}
      <DashboardHeroSection
        todaySchedule={todaySchedule}
        onPrimaryActionPress={onPrimaryActionPress}
        onSecondaryActionPress={onSecondaryActionPress}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    borderWidth: 1,
    paddingBottom: 14,
    borderColor: '#153278',
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    paddingHorizontal: Spacing.lg,
    backgroundColor: Colors.primary,
    ...Shadow.header,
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
    borderWidth: 1,
    borderRadius: 22,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    borderColor: 'rgba(255, 255, 255, 0.25)',
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  avatarInitials: {
    color: '#FFFFFF',
    letterSpacing: 0.4,
    fontSize: FontSizes.lg,
    fontFamily: Fonts.bold,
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
    color: '#93C5FD',
    fontSize: FontSizes.s9,
    fontFamily: Fonts.medium,
  },
  userNameText: {
    color: '#FFFFFF',
    fontSize: FontSizes.md,
    fontFamily: Fonts.extraBold,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bellButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
    backgroundColor: '#F97316',
    borderColor: Colors.primary,
  },
  subHeaderStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  dateChipText: {
    color: '#BFDBFE',
    letterSpacing: 0.4,
    fontSize: FontSizes.s9,
    fontFamily: Fonts.medium,
  },
  networkSyncRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  onlineDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  networkSyncText: {
    color: '#DBEAFE',
    fontSize: FontSizes.s9,
    fontFamily: Fonts.medium,
  },
});

export default DashboardHeader;
