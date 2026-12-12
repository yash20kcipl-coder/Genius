import React from 'react';
import { View, StyleSheet, FlatList } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { RootStackParamList } from '../../types';
import { Colors, Spacing, Radius, Fonts, FontSizes } from '../../theme';
import { Header } from '../../components/common/Header';
import { SafeView } from '../../components/common/SafeView';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppText } from '../../components/common';

type Props = NativeStackScreenProps<RootStackParamList, 'Notifications'>;

// Inline SVGs
const FileTextIcon = ({ color = '#0059DF', size = 18 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <Path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
  </Svg>
);

const CheckCircleIcon = ({ color = '#10B981', size = 18 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <Path d="M22 4L12 14.01l-3-3" />
  </Svg>
);

const AlertTriangleIcon = ({ color = '#EF4444', size = 18 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01" />
  </Svg>
);

interface NotificationItem {
  id: string;
  type: 'assignment' | 'success' | 'alert';
  title: string;
  message: string;
  time: string;
  read: boolean;
}

const MOCK_NOTIFICATIONS: NotificationItem[] = [
  {
    id: '1',
    type: 'assignment',
    title: 'New Assignment Assigned',
    message: 'GR No. IN11-1514-1545-0000 has been successfully assigned to you.',
    time: 'Today | 11:23 am',
    read: false,
  },
  {
    id: '2',
    type: 'success',
    title: 'Report Submission Successful',
    message: 'Your survey report for GR No. IN11-1514-1545-0002 has been submitted successfully.',
    time: 'Yesterday | 04:30 pm',
    read: true,
  },
  {
    id: '3',
    type: 'alert',
    title: 'Warning: Time Limit Expiring',
    message: 'Only 10 minutes left to accept GR No. IN11-1514-1545-0001.',
    time: '2 days ago | 09:15 am',
    read: true,
  },
];

export default function NotificationsScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const unreadCount = MOCK_NOTIFICATIONS.filter((n) => !n.read).length;

  const renderIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'assignment':
        return (
          <View style={[styles.iconWrapper, { backgroundColor: '#EEF2FF' }]}>
            <FileTextIcon color="#0059DF" size={18} />
          </View>
        );
      case 'success':
        return (
          <View style={[styles.iconWrapper, { backgroundColor: '#ECFDF5' }]}>
            <CheckCircleIcon color="#10B981" size={18} />
          </View>
        );
      case 'alert':
        return (
          <View style={[styles.iconWrapper, { backgroundColor: '#FEE2E2' }]}>
            <AlertTriangleIcon color="#EF4444" size={18} />
          </View>
        );
    }
  };

  return (
    <SafeView hideTop style={styles.safeArea}>
      {/* Common App Header */}
      <Header
        title="Notifications"
        onBack={() => navigation.goBack()}
        statusBarHidden
        rightComponent={
          unreadCount > 0 ? (
            <View style={styles.unreadHeaderBadge}>
              <AppText style={styles.unreadHeaderBadgeText}>{unreadCount} New</AppText>
            </View>
          ) : undefined
        }
      />

      <FlatList
        data={MOCK_NOTIFICATIONS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 20 },
        ]}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <View style={[styles.card, !item.read && styles.unreadCard]}>
            <View style={styles.cardHeader}>
              {renderIcon(item.type)}
              <View style={styles.titleContainer}>
                <AppText style={styles.titleText}>{item.title}</AppText>
                <AppText style={styles.timeText}>{item.time}</AppText>
              </View>
              {!item.read && <View style={styles.unreadDot} />}
            </View>
            <AppText style={styles.messageText}>{item.message}</AppText>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <AppText style={styles.emptyText}>No notifications found</AppText>
          </View>
        }
      />
    </SafeView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  unreadHeaderBadge: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  unreadHeaderBadgeText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
  listContent: {
    padding: Spacing.lg,
    gap: 12,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 10,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  unreadCard: {
    borderColor: '#0059DF',
    backgroundColor: '#F8FAFC',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  titleContainer: {
    flex: 1,
  },
  titleText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#1F2937',
  },
  timeText: {
    fontSize: FontSizes.s9,
    color: '#6B7280',
    marginTop: 2,
    fontFamily: Fonts.medium,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#0059DF',
  },
  messageText: {
    fontSize: FontSizes.sm,
    color: '#4B5563',
    lineHeight: 18,
    fontFamily: Fonts.medium,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptyText: {
    fontSize: FontSizes.md,
    color: '#9CA3AF',
    fontFamily: Fonts.medium,
  },
});
