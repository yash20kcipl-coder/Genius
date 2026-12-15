import React, { useEffect, useState } from 'react';
import {
  LayoutChangeEvent,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { AppText } from '../../components/common';
import { Colors, Fonts, FontSizes, Shadow } from '../../theme';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Calendar, ClipboardCheck, Home } from 'lucide-react-native';

const TAB_META: Record<
  string,
  {
    label: string;
    Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
  }
> = {
  Home: { label: 'Home', Icon: Home },
  Schedule: { label: 'Schedule', Icon: Calendar },
  MyAssignment: { label: 'Assignments', Icon: ClipboardCheck },
};

const PILL_PADDING = 6;
const PILL_SPRING = {
  damping: 20,
  stiffness: 240,
  mass: 0.8,
};
const ITEM_TIMING = {
  duration: 210,
  easing: Easing.out(Easing.cubic),
};

interface AnimatedTabItemProps {
  label: string;
  IconComponent: React.ComponentType<{
    size?: number;
    color?: string;
    strokeWidth?: number;
  }>;
  isFocused: boolean;
  accessibilityLabel?: string;
  onPress: () => void;
  onLongPress: () => void;
}

const AnimatedTabItem: React.FC<AnimatedTabItemProps> = ({
  label,
  IconComponent,
  isFocused,
  accessibilityLabel,
  onPress,
  onLongPress,
}) => {
  const focusProgress = useSharedValue(isFocused ? 1 : 0);
  const pressScale = useSharedValue(1);

  useEffect(() => {
    focusProgress.value = withTiming(isFocused ? 1 : 0, ITEM_TIMING);
  }, [isFocused, focusProgress]);

  const containerStyle = useAnimatedStyle(() => {
    const focusScale = interpolate(focusProgress.value, [0, 1], [0.94, 1]);
    return {
      transform: [{ scale: focusScale * pressScale.value }],
    };
  });

  const inactiveIconStyle = useAnimatedStyle(() => ({
    opacity: 1 - focusProgress.value,
  }));

  const activeIconStyle = useAnimatedStyle(() => ({
    opacity: focusProgress.value,
  }));

  const labelWrapStyle = useAnimatedStyle(() => ({
    opacity: focusProgress.value,
    maxWidth: interpolate(focusProgress.value, [0, 1], [0, 96]),
    marginLeft: interpolate(focusProgress.value, [0, 1], [0, 6]),
    transform: [{ translateX: interpolate(focusProgress.value, [0, 1], [-6, 0]) }],
  }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={() => {
        pressScale.value = withTiming(0.92, { duration: 90 });
      }}
      onPressOut={() => {
        pressScale.value = withSpring(1, { damping: 14, stiffness: 260 });
      }}
      style={styles.tabButton}
    >
      <Animated.View style={[styles.tabInner, containerStyle]}>
        {/* Cross-fading icon stack (inactive #64748B -> active #FFFFFF) */}
        <View style={styles.iconStack}>
          <Animated.View style={inactiveIconStyle}>
            <IconComponent size={16} color="#64748B" strokeWidth={2} />
          </Animated.View>
          <Animated.View style={[styles.activeIconOverlay, activeIconStyle]}>
            <IconComponent size={16} color="#FFFFFF" strokeWidth={2.3} />
          </Animated.View>
        </View>

        {/* Smoothly expanding & fading label */}
        <Animated.View style={[styles.labelClip, labelWrapStyle]}>
          <AppText style={styles.activeLabel} numberOfLines={1}>
            {label}
          </AppText>
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
};

export const FloatingGlassTabBar: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const insets = useSafeAreaInsets();
  const [barWidth, setBarWidth] = useState(0);
  const pillIndex = useSharedValue(state.index);

  const tabCount = state.routes.length;
  const innerWidth = Math.max(0, barWidth - PILL_PADDING * 2);
  const tabWidth = tabCount > 0 ? innerWidth / tabCount : 0;

  useEffect(() => {
    pillIndex.value = withSpring(state.index, PILL_SPRING);
  }, [state.index, pillIndex]);

  const pillAnimatedStyle = useAnimatedStyle(() => {
    const tx = pillIndex.value * tabWidth;
    // Subtle squash-and-stretch while gliding between tabs
    const nearest = Math.round(pillIndex.value);
    const travel = Math.min(1, Math.abs(pillIndex.value - nearest) * 2);
    const stretchX = 1 + travel * 0.06;
    const squashY = 1 - travel * 0.04;

    return {
      width: tabWidth,
      transform: [
        { translateX: tx },
        { scaleX: stretchX },
        { scaleY: squashY },
      ],
    };
  }, [tabWidth]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const nextWidth = e.nativeEvent.layout.width;
    if (nextWidth !== barWidth) {
      setBarWidth(nextWidth);
      pillIndex.value = state.index;
    }
  };

  const bottomOffset = insets.bottom > 0 ? insets.bottom + 8 : 16;

  return (
    <View
      style={[styles.outerWrapper, { paddingBottom: bottomOffset }]}
      pointerEvents="box-none"
    >
      {/* Soft white gradient fade behind the floating tab bar */}
      <View style={styles.backdropGradient} pointerEvents="none">
        <Svg width="100%" height="100%" preserveAspectRatio="none">
          <Defs>
            <LinearGradient id="tabFade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0" />
              <Stop offset="0.45" stopColor="#F8FAFF" stopOpacity="0.72" />
              <Stop offset="1" stopColor="#FFFFFF" stopOpacity="0.98" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="100%" height="100%" fill="url(#tabFade)" />
        </Svg>
      </View>

      <View style={styles.glassContainer} onLayout={handleLayout}>
        {/* Subtle glassy top sheen */}
        <View style={styles.glassSheen} pointerEvents="none" />

        {/* Sliding active pill */}
        {tabWidth > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[styles.activePill, pillAnimatedStyle]}
          />
        )}

        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const { options } = descriptors[route.key];
          const meta = TAB_META[route.name] || { label: route.name, Icon: Home };

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          return (
            <AnimatedTabItem
              key={route.key}
              label={meta.label}
              IconComponent={meta.Icon}
              isFocused={isFocused}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              onPress={onPress}
              onLongPress={onLongPress}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  outerWrapper: {
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 22,
    position: 'absolute',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  backdropGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  glassContainer: {
    height: 58,
    width: '100%',
    maxWidth: 360,
    borderRadius: 29,
    padding: PILL_PADDING,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    backgroundColor: Platform.select({
      ios: 'rgba(255, 255, 255, 0.92)',
      android: 'rgba(255, 255, 255, 0.96)',
      default: 'rgba(255, 255, 255, 0.95)',
    }),
    borderWidth: 1,
    borderColor: 'rgba(226, 232, 240, 0.95)',
    ...Shadow.button,
  },
  glassSheen: {
    position: 'absolute',
    top: 0,
    left: 16,
    right: 16,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  activePill: {
    position: 'absolute',
    top: PILL_PADDING,
    bottom: PILL_PADDING,
    left: PILL_PADDING,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    ...Platform.select({
      ios: {
        shadowColor: '#0F2460',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 6,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  tabButton: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  tabInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  iconStack: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeIconOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  labelClip: {
    overflow: 'hidden',
  },
  activeLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
    letterSpacing: -0.1,
  },
});

export default FloatingGlassTabBar;
