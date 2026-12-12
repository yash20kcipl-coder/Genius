import {
  CheckCircle2,
  RefreshCw,
  FileCheck,
} from 'lucide-react-native';
import { AppText } from '../../components/common';
import { Colors, Spacing, Fonts, FontSizes } from '../../theme';
import React, { useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/store';
import { triggerScheduleSyncAction } from '../../store/actions/schedule';
import { RootStackParamList } from '../../types';
import { Header } from '../../components/common/Header';
import { SafeView } from '../../components/common/SafeView';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { View, StyleSheet, TouchableOpacity, Animated, Easing, ScrollView, Platform } from 'react-native';

type Props = NativeStackScreenProps<RootStackParamList, 'ScheduleSync'>;

export const ScheduleSyncScreen: React.FC<Props> = ({ navigation }) => {
  const dispatch = useDispatch<AppDispatch>();
  const syncState = useSelector((state: RootState) => state.schedule.syncState);
  const [isRotating, setIsRotating] = useState(false);
  const spinValue = useRef(new Animated.Value(0)).current;

  const handleSync = async () => {
    setIsRotating(true);
    Animated.loop(
      Animated.timing(spinValue, {
        toValue: 1,
        duration: 700,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    await dispatch(triggerScheduleSyncAction());

    spinValue.stopAnimation();
    spinValue.setValue(0);
    setIsRotating(false);
  };

  const spin = spinValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const checkListItems = [
    { id: '1', title: 'Schedule updated' },
    { id: '2', title: 'New assignments' },
    { id: '3', title: 'Status synced' },
    { id: '4', title: 'Messages synced' },
  ];

  return (
    <SafeView style={styles.container}>
      {/* Top Header */}
      <Header
        title="Sync Status"
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Connection Status Card */}
        <View style={styles.connectionCard}>
          <View style={styles.connectionLeft}>
            {/* Green Connected Indicator */}
            <View style={styles.connectedOuterCircle}>
              <View style={styles.connectedInnerDot} />
            </View>
            <View>
              <AppText style={styles.connectedTitleText}>Connected</AppText>
              <AppText style={styles.lastSyncSubtitleText}>
                Last sync: {syncState.lastSyncTime}
              </AppText>
            </View>
          </View>

          {/* Refresh Action Button */}
          <TouchableOpacity
            style={styles.refreshRoundBtn}
            onPress={handleSync}
            disabled={isRotating}
            activeOpacity={0.7}
          >
            <Animated.View style={{ transform: [{ rotate: spin }] }}>
              <RefreshCw size={19} color="#059669" strokeWidth={2.4} />
            </Animated.View>
          </TouchableOpacity>
        </View>

        {/* Sync Checklist Card */}
        <View style={styles.checklistCard}>
          {checkListItems.map((item, index) => (
            <View
              key={item.id}
              style={[
                styles.checklistItemRow,
                index === checkListItems.length - 1 && styles.checklistItemRowLast,
              ]}
            >
              <View style={styles.checkIconWrapper}>
                <CheckCircle2 size={20} color="#16A34A" strokeWidth={2.6} />
              </View>
              <AppText style={styles.checklistLabel}>{item.title}</AppText>
            </View>
          ))}
        </View>

        {/* Genius Platform Sync Info Card */}
        <View style={styles.geniusBannerCard}>
          <View style={styles.geniusIconContainer}>
            <FileCheck size={20} color="#2563EB" strokeWidth={2.2} />
          </View>
          <AppText style={styles.geniusBannerText}>
            All changes are synced with Genius platform.
          </AppText>
        </View>
      </ScrollView>
    </SafeView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: 14,
    backgroundColor: Colors.primary,
    borderBottomWidth: 1,
    borderBottomColor: '#153278',
  },
  headerTitle: {
    fontSize: FontSizes.lg,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  scrollContent: {
    padding: Spacing.lg,
    gap: 16,
  },
  connectionCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  connectionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  connectedOuterCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#DCFCE7',
    borderWidth: 1.5,
    borderColor: '#86EFAC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectedInnerDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#16A34A',
  },
  connectedTitleText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    marginBottom: 2,
  },
  lastSyncSubtitleText: {
    fontSize: FontSizes.sm,
    color: '#64748B',
    fontFamily: Fonts.medium,
  },
  refreshRoundBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checklistCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    paddingVertical: 6,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: {
        shadowColor: '#0F172A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  checklistItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  checklistItemRowLast: {
    borderBottomWidth: 0,
  },
  checkIconWrapper: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checklistLabel: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.semiBold,
    color: '#1E293B',
  },
  geniusBannerCard: {
    backgroundColor: '#EFF6FF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: '#DBEAFE',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  geniusIconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  geniusBannerText: {
    flex: 1,
    fontSize: FontSizes.sm,
    fontFamily: Fonts.semiBold,
    color: '#1E40AF',
    lineHeight: 18,
  },
});
