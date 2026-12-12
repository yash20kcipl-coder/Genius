import {
  Animated,
  LayoutChangeEvent,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { AppText } from '../../components/common';
import React, { useEffect, useRef, useState } from 'react';
import { Colors, Fonts, FontSizes, Shadow } from '../../theme';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { Calendar, ClipboardCheck, Home } from 'lucide-react-native';

const TAB_META: Record<
  string,
  { label: string; Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }> }
> = {
  Home: { label: 'Home', Icon: Home },
  Schedule: { label: 'Schedule', Icon: Calendar },
  MyAssignment: { label: 'Assignments', Icon: ClipboardCheck },
};

const PILL_PADDING = 6;

export const FloatingGlassTabBar: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const insets = useSafeAreaInsets();
  const [barWidth, setBarWidth] = useState(0);
  const translateX = useRef(new Animated.Value(0)).current;
  const scaleAnims = useRef(
    state.routes.map((_, idx) => new Animated.Value(idx === state.index ? 1 : 0.92))
  ).current;

  const tabCount = state.routes.length;
  const innerWidth = Math.max(0, barWidth - PILL_PADDING * 2);
  const tabWidth = tabCount > 0 ? innerWidth / tabCount : 0;

  useEffect(() => {
    if (tabWidth > 0) {
      Animated.spring(translateX, {
        toValue: state.index * tabWidth,
        damping: 18,
        stiffness: 180,
        mass: 0.85,
        useNativeDriver: true,
      }).start();
    }

    scaleAnims.forEach((anim, idx) => {
      Animated.spring(anim, {
        toValue: idx === state.index ? 1 : 0.92,
        friction: 6,
        tension: 120,
        useNativeDriver: true,
      }).start();
    });
  }, [state.index, tabWidth, translateX, scaleAnims]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const nextWidth = e.nativeEvent.layout.width;
    if (nextWidth !== barWidth) {
      setBarWidth(nextWidth);
      const nextTabWidth = Math.max(0, nextWidth - PILL_PADDING * 2) / tabCount;
      translateX.setValue(state.index * nextTabWidth);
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

        {/* Sliding active white pill */}
        {tabWidth > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.activePill,
              {
                width: tabWidth,
                transform: [{ translateX }],
              },
            ]}
          />
        )}

        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const { options } = descriptors[route.key];
          const iconColor = isFocused ? '#FFFFFF' : '#64748B';
          const meta = TAB_META[route.name] || { label: route.name, Icon: Home };
          const IconComponent = meta.Icon;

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

          const renderIcon = () => (
            <IconComponent size={18} color={iconColor} strokeWidth={2.2} />
          );

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel}
              onPress={onPress}
              onLongPress={onLongPress}
              activeOpacity={0.85}
              style={styles.tabButton}
            >
              <Animated.View
                style={[
                  styles.tabInner,
                  { transform: [{ scale: scaleAnims[index] }] },
                ]}
              >
                {renderIcon()}
                {isFocused && (
                  <AppText style={styles.activeLabel} numberOfLines={1}>
                    {meta.label}
                  </AppText>
                )}
              </Animated.View>
            </TouchableOpacity>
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
    gap: 6,
    paddingHorizontal: 8,
  },
  activeLabel: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
    letterSpacing: -0.1,
  },
});

export default FloatingGlassTabBar;
