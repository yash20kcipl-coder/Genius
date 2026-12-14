import React from 'react';
import {
  Building2,
  Check,
  ChevronLeft,
  MoreVertical,
} from 'lucide-react-native';
import Animated, {
  Extrapolation,
  interpolate,
  SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { styles } from '../styles';
import { Colors } from '../../../theme';
import {
  getLobBadge,
  getStatusBadge,
  renderLobIcon,
} from '../../Schedule/components/ScheduleVisitCard';
import { AppText } from '../../../components/common';
import { VisitItem, VisitStatus } from '../../../types/schedule';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LayoutChangeEvent, TouchableOpacity, View } from 'react-native';

interface TopBarProps {
  onBack: () => void;
  onOpenOptions: () => void;
}

export const ClaimPinnedTopBar: React.FC<TopBarProps> = ({
  onBack,
  onOpenOptions,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.pinnedTopBarWrap,
        { paddingTop: insets.top > 0 ? insets.top + 8 : 14 },
      ]}
    >
      <View style={styles.heroTopBar}>
        <TouchableOpacity
          style={styles.headerIconButton}
          onPress={onBack}
          activeOpacity={0.75}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <ChevronLeft size={20} color={Colors.white} strokeWidth={2.4} />
        </TouchableOpacity>

        <AppText style={styles.heroScreenTitle}>Claim details</AppText>

        <View
          // activeOpacity={0.75}
          // onPress={onOpenOptions}
          // hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={[styles.headerIconButton, { borderWidth: 0, backgroundColor: "transparent" }]}
        >
          {/* <MoreVertical size={20} color={Colors.white} strokeWidth={2.2} /> */}
        </View>
      </View>
    </View>
  );
};

interface HeroBodyProps {
  visit: VisitItem;
  currentStatus: VisitStatus;
  scrollY: SharedValue<number>;
  collapsibleHeight: number;
  onMeasureHeight: (height: number) => void;
  onOpenStatusModal: () => void;
}

export const ClaimHeroCollapsibleBody: React.FC<HeroBodyProps> = ({
  visit,
  currentStatus,
  scrollY,
  collapsibleHeight,
  onMeasureHeight,
  onOpenStatusModal,
}) => {
  const statusBadge = getStatusBadge(currentStatus);
  const lobStyle = getLobBadge(visit.lob);

  const handleLayout = (e: LayoutChangeEvent) => {
    const h = e.nativeEvent.layout.height;
    if (h > 0 && Math.abs(h - collapsibleHeight) > 1) {
      onMeasureHeight(h);
    }
  };

  const animatedStyle = useAnimatedStyle(() => {
    if (collapsibleHeight <= 0) {
      return {};
    }
    return {
      transform: [
        {
          translateY: interpolate(
            scrollY.value,
            [0, collapsibleHeight],
            [0, -collapsibleHeight],
            Extrapolation.CLAMP
          ),
        },
      ],
      opacity: interpolate(
        scrollY.value,
        [0, collapsibleHeight * 0.7],
        [1, 0],
        Extrapolation.CLAMP
      ),
    };
  }, [collapsibleHeight]);

  return (
    <Animated.View
      onLayout={handleLayout}
      style={[styles.heroCollapsibleBody, animatedStyle]}
    >
      <AppText style={styles.heroClaimLabel}>CLAIM REFERENCE</AppText>
      <AppText style={styles.heroClaimId} numberOfLines={1}>
        {visit.claimId}
      </AppText>

      <View style={styles.heroInsurerRow}>
        <Building2 size={14} color="#BFDBFE" strokeWidth={2} />
        <AppText style={styles.heroInsurerText} numberOfLines={1}>
          {visit.insuranceCompany}
        </AppText>
      </View>

      <View style={styles.heroBadgeRow}>
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onOpenStatusModal}
          style={[styles.heroStatusPill, { backgroundColor: statusBadge.bg }]}
        >
          <Check size={12} color={statusBadge.text} strokeWidth={2.6} />
          <AppText style={[styles.heroStatusText, { color: statusBadge.text }]}>
            {statusBadge.label}
          </AppText>
        </TouchableOpacity>

        <View style={[styles.heroLobPill, { backgroundColor: lobStyle.bg }]}>
          {renderLobIcon(visit.lob, lobStyle.text)}
          <AppText style={[styles.heroLobText, { color: lobStyle.text }]}>
            {visit.lob}
          </AppText>
        </View>
      </View>
    </Animated.View>
  );
};
