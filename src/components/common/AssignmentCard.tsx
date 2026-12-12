import { AppText } from './AppText';
import {
  acceptAssignmentAction,
  rejectAssignmentAction,
  setInProgressAction,
  completeAssignmentAction,
} from '../../store/actions/assignment';
import { Assignment } from '../../types';
import { Fonts, FontSizes } from '../../theme';
import React, { useRef, useState } from 'react';
import RejectReasonModal from './RejectReasonModal';
import Svg, { Path, Circle } from 'react-native-svg';
import { showToast } from '../../store/actions/toast';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/store';
import { View, StyleSheet, TouchableOpacity, Animated, PanResponder, Platform } from 'react-native';

interface Props {
  assignment: Assignment;
  onPress: () => void;
  showRejectButton?: boolean;
}

// Inline SVGs for clean, crisp vector icons
const ClockIcon = ({ color = '#EF4444', size = 14 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <Circle cx="12" cy="12" r="10" />
    <Path d="M12 6v6l4 2" />
  </Svg>
);

const CalendarIcon = ({ color = '#64748B', size = 14 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M19 4H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2z" />
    <Path d="M16 2v4M8 2v4M3 10h18" />
  </Svg>
);

const LocationIcon = ({ color = '#2563EB', size = 16 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <Circle cx="12" cy="10" r="3" />
  </Svg>
);

const CheckIcon = ({ color = '#FFFFFF', size = 12 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M20 6L9 17l-5-5" />
  </Svg>
);

const ArrowRightIcon = ({ color = '#FFFFFF', size = 16 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M5 12h14M12 5l7 7-7 7" />
  </Svg>
);

const PlayCircleIcon = ({ color = '#FFFFFF', size = 18 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <Circle cx="12" cy="12" r="10" />
    <Path d="M10 8.5l6 3.5-6 3.5v-7z" fill={color} />
  </Svg>
);

export default function AssignmentCard({ assignment, onPress, showRejectButton = true }: Props) {
  const dispatch = useDispatch<AppDispatch>();
  const isSurveyorApprovalRequired = useSelector(
    (state: RootState) => state.assignment.isSurveyorApprovalRequired
  );

  const slideX = useRef(new Animated.Value(0)).current;
  const [accepted, setAccepted] = useState(assignment.status === 'accepted');
  const [trackWidth, setTrackWidth] = useState(0);
  const [rejectModalVisible, setRejectModalVisible] = useState(false);

  const handleRejectSubmit = async (reason: string) => {
    if ((globalThis as any).userId) {
      setRejectModalVisible(false);
      await dispatch(rejectAssignmentAction((globalThis as any).userId, Number(assignment.id), reason));
    }
  };

  const thumbWidth = 40;
  const marginSize = 4;
  const maxSlideDistance = trackWidth ? trackWidth - thumbWidth - marginSize * 2 - 2 : 0;

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderMove: (_, gestureState) => {
      const newX = Math.max(0, Math.min(gestureState.dx, maxSlideDistance));
      slideX.setValue(newX);
    },
    onPanResponderRelease: (_, gestureState) => {
      if (gestureState.dx >= maxSlideDistance * 0.8) {
        Animated.timing(slideX, {
          toValue: maxSlideDistance,
          duration: 150,
          useNativeDriver: true,
        }).start(async () => {
          if (!isSurveyorApprovalRequired) {
            const errorMsg = await dispatch(setInProgressAction(assignment.id));
            if (!errorMsg) {
              onPress();
            } else {
              Animated.spring(slideX, {
                toValue: 0,
                useNativeDriver: true,
              }).start();
            }
          } else {
            if ((globalThis as any).userId) {
              const success = await dispatch(acceptAssignmentAction((globalThis as any).userId, Number(assignment.id)));
              if (success) {
                setAccepted(true);
              } else {
                Animated.spring(slideX, {
                  toValue: 0,
                  useNativeDriver: true,
                }).start();
              }
            } else {
              Animated.spring(slideX, {
                toValue: 0,
                useNativeDriver: true,
              }).start();
            }
          }
          slideX.setValue(0);
        });
      } else {
        Animated.spring(slideX, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
      }
    },
  });

  const isCompleted = assignment.status === 'completed' || Boolean(assignment.completedDateTime);
  const isSurveyStarted =
    Boolean(assignment.startDateTime && !assignment.completedDateTime) ||
    assignment.status === 'in_progress';
  const isPending =
    assignment.status === 'pending' && !accepted && !isSurveyStarted && !isCompleted;
  const showAcceptedFeedback = accepted && !isSurveyStarted && !isCompleted;
  const showStartSurvey =
    !accepted &&
    !isSurveyStarted &&
    !isCompleted &&
    (assignment.status === 'accepted' || (assignment.status === 'pending' && !isSurveyorApprovalRequired));

  const handleStartPress = async () => {
    const errorMsg = await dispatch(setInProgressAction(assignment.id));
    if (!errorMsg) {
      onPress();
    }
  };

  const handleCompletePress = async () => {
    const errorMsg = await dispatch(completeAssignmentAction(assignment.id));
    if (errorMsg) {
      showToast('Error', errorMsg, 'error');
    } else {
      onPress();
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.card,
        isPending && styles.cardPending,
      ]}
      onPress={onPress}
      activeOpacity={0.9}
    >
      {/* 1. Header Row: GR No. + Date / Timer */}
      <View style={styles.headerRow}>
        <View>
          <AppText style={styles.grLabel}>GR No.</AppText>
          <AppText style={styles.grNo}>{assignment.grNo}</AppText>
        </View>

        <View style={styles.headerRight}>
          {isPending && assignment.timeLeft ? (
            <View style={styles.timerBadge}>
              <ClockIcon color="#D97706" size={13} />
              <AppText style={styles.timerText}>{assignment.timeLeft}</AppText>
            </View>
          ) : (
            <View style={styles.dateBadge}>
              <CalendarIcon color="#64748B" size={13} />
              <AppText style={styles.dateText}>{assignment.date || 'Today | 11:23 am'}</AppText>
            </View>
          )}
        </View>
      </View>

      {/* 2. Type & Description */}
      <AppText style={styles.type} numberOfLines={1}>
        {assignment.type}
      </AppText>
      <AppText style={styles.description} numberOfLines={2}>
        {assignment.description}
      </AppText>

      {/* 3. Location */}
      <View style={styles.locationRow}>
        <LocationIcon color="#2563EB" size={15} />
        <AppText style={styles.location} numberOfLines={1}>
          {assignment.location}
        </AppText>
      </View>

      {/* 4. Actions / Status States */}
      {isPending && isSurveyorApprovalRequired && (
        <View style={styles.actionWrap}>
          <View
            style={styles.slideTrack}
            onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
          >
            <Animated.View
              style={[
                styles.slideThumb,
                { transform: [{ translateX: slideX }] },
              ]}
              {...panResponder.panHandlers}
            >
              <View style={styles.slideThumbInner}>
                <ArrowRightIcon color="#FFFFFF" size={16} />
              </View>
            </Animated.View>
            <AppText style={styles.slideLabel}>Slide to Accept</AppText>
          </View>
        </View>
      )}

      {showAcceptedFeedback && (
        <View style={styles.acceptedBadge}>
          <View style={styles.checkCircle}>
            <CheckIcon color="#FFFFFF" size={11} />
          </View>
          <AppText style={styles.acceptedText}>Accepted</AppText>
        </View>
      )}

      {showStartSurvey && (
        <TouchableOpacity
          style={styles.startButton}
          onPress={handleStartPress}
          activeOpacity={0.85}
        >
          <PlayCircleIcon color="#FFFFFF" size={18} />
          <AppText style={styles.startButtonText}>Start Survey</AppText>
        </TouchableOpacity>
      )}

      {isSurveyStarted && !isCompleted && (
        <TouchableOpacity
          style={styles.completeButton}
          onPress={handleCompletePress}
          activeOpacity={0.85}
        >
          <View style={styles.checkCircle}>
            <CheckIcon color="#FFFFFF" size={11} />
          </View>
          <AppText style={styles.completeButtonText}>Complete Survey</AppText>
        </TouchableOpacity>
      )}

      {isCompleted && (
        <View>
          <View style={styles.completedDivider} />
          <View style={styles.completedRow}>
            <View style={styles.completedDateSection}>
              <CalendarIcon color="#64748B" size={13} />
              <AppText style={styles.completedDateText}>{assignment.date}</AppText>
            </View>
            <View style={styles.completedPill}>
              <AppText style={styles.completedPillText}>Completed</AppText>
            </View>
          </View>
        </View>
      )}

      <RejectReasonModal
        visible={rejectModalVisible}
        onClose={() => setRejectModalVisible(false)}
        onSubmit={handleRejectSubmit}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Platform.select({
      ios: {
        shadowColor: '#1E3A8A',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  cardPending: {
    borderColor: '#BFDBFE',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  grLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.semiBold,
    color: '#64748B',
  },
  grNo: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#1E3A8A',
    marginTop: 1,
  },
  headerRight: {
    alignItems: 'flex-end',
  },
  timerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  timerText: {
    fontSize: FontSizes.s9,
    color: '#B45309',
    fontFamily: Fonts.bold,
  },
  dateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F8FAFC',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  dateText: {
    fontSize: FontSizes.xs,
    color: '#64748B',
    fontFamily: Fonts.medium,
  },
  type: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    marginBottom: 4,
  },
  description: {
    fontSize: FontSizes.sm,
    color: '#475569',
    lineHeight: 18,
    marginBottom: 10,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  location: {
    fontSize: FontSizes.sm,
    color: '#475569',
    fontFamily: Fonts.medium,
    flex: 1,
  },

  // Slide to accept
  actionWrap: {
    marginTop: 4,
  },
  slideTrack: {
    height: 46,
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  slideThumb: {
    position: 'absolute',
    left: 4,
    top: 2,
    zIndex: 2,
  },
  slideThumbInner: {
    width: 38,
    height: 38,
    borderRadius: 6,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  slideLabel: {
    color: '#2563EB',
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    zIndex: 1,
  },

  // Accepted badge
  acceptedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#16A34A',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
    marginTop: 4,
  },
  checkCircle: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  acceptedText: {
    color: '#FFFFFF',
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
  },

  // Start Survey button
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#2563EB',
    paddingVertical: 11,
    borderRadius: 8,
    gap: 6,
    marginTop: 4,
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
  },

  // Complete Survey button
  completeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#16A34A',
    paddingVertical: 11,
    borderRadius: 8,
    gap: 6,
    marginTop: 4,
  },
  completeButtonText: {
    color: '#FFFFFF',
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
  },

  // Completed footer
  completedDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 10,
  },
  completedRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  completedDateSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  completedDateText: {
    fontSize: FontSizes.xs,
    color: '#64748B',
  },
  completedPill: {
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 3,
  },
  completedPillText: {
    color: '#059669',
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },
});
