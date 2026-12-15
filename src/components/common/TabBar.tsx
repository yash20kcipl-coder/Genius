import {
  LayoutChangeEvent,
  Platform,
  ScrollView,
  StyleProp,
  StyleSheet,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { AppText } from './AppText';
import React, { useEffect, useRef, useState } from 'react';
import { Colors, Spacing, Radius, Fonts, FontSizes } from '../../theme';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

export type TabTheme = 'danger' | 'warning' | 'primary' | 'success' | 'neutral';

export interface TabItem {
  key: string;
  title: string;
  count?: number;
  icon?: React.ReactNode | React.ComponentType<any>;
  theme?: TabTheme;
  activeBgColor?: string;
  activeTextColor?: string;
  inactiveTextColor?: string;
}

export interface TabBarProps {
  tabs: TabItem[];
  activeIndex: number;
  onTabChange: (index: number, key: string) => void;
  scrollable?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  trackStyle?: StyleProp<ViewStyle>;
  tabStyle?: StyleProp<ViewStyle>;
  activeTabStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  activeLabelStyle?: StyleProp<TextStyle>;
}

const THEME_ACTIVE_BG: Record<TabTheme, string> = {
  danger: '#DC2626',
  warning: '#D97706',
  primary: Colors.primary,
  success: '#16A34A',
  neutral: '#0F172A',
};

export const TabBar: React.FC<TabBarProps> = ({
  tabs,
  activeIndex,
  onTabChange,
  scrollable = false,
  containerStyle,
  trackStyle,
  tabStyle,
  activeTabStyle,
  labelStyle,
  activeLabelStyle,
}) => {
  const scrollRef = useRef<any>(null);
  const translateX = useSharedValue(0);
  const indicatorWidth = useSharedValue(0);
  const [trackWidth, setTrackWidth] = useState(0);
  const [tabLayouts, setTabLayouts] = useState<Record<number, { x: number; width: number }>>({});

  const tabCount = Math.max(tabs.length, 1);
  const innerWidth = Math.max(trackWidth - 8, 0);
  const fixedTabWidth = innerWidth / tabCount;

  const activeTab = tabs[activeIndex] || tabs[0];
  const activeIndicatorBg =
    activeTab?.activeBgColor ||
    THEME_ACTIVE_BG[activeTab?.theme || 'primary'] ||
    Colors.primary;

  useEffect(() => {
    if (scrollable) {
      const target = tabLayouts[activeIndex];
      if (target) {
        translateX.value = withSpring(target.x - 4, {
          damping: 20,
          stiffness: 220,
          mass: 0.8,
        });
        indicatorWidth.value = withSpring(target.width, {
          damping: 20,
          stiffness: 220,
          mass: 0.8,
        });
        scrollRef.current?.scrollTo({
          x: Math.max(0, target.x - 24),
          animated: true,
        });
      }
      return;
    }

    if (fixedTabWidth > 0) {
      translateX.value = withSpring(activeIndex * fixedTabWidth, {
        damping: 20,
        stiffness: 220,
        mass: 0.8,
      });
      indicatorWidth.value = fixedTabWidth;
    }
  }, [activeIndex, fixedTabWidth, scrollable, tabLayouts, translateX, indicatorWidth]);

  const handleTrackLayout = (e: LayoutChangeEvent) => {
    if (scrollable) return;
    const width = e.nativeEvent.layout.width;
    if (width !== trackWidth) {
      setTrackWidth(width);
      const nextTabWidth = Math.max(width - 8, 0) / tabCount;
      translateX.value = activeIndex * nextTabWidth;
      indicatorWidth.value = nextTabWidth;
    }
  };

  const handleTabLayout = (idx: number, e: LayoutChangeEvent) => {
    if (!scrollable) return;
    const { x, width } = e.nativeEvent.layout;
    setTabLayouts((prev) => {
      const existing = prev[idx];
      if (existing && existing.x === x && existing.width === width) {
        return prev;
      }
      const next = { ...prev, [idx]: { x, width } };
      if (idx === activeIndex && indicatorWidth.value === 0) {
        translateX.value = x - 4;
        indicatorWidth.value = width;
      }
      return next;
    });
  };

  const indicatorAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    ...(scrollable ? { width: indicatorWidth.value } : {}),
  }));

  const hasIndicator = scrollable ? Boolean(tabLayouts[activeIndex]) : fixedTabWidth > 0;

  const trackContent = (
    <View
      style={[
        styles.segmentedControl,
        scrollable && styles.scrollableTrack,
        trackStyle,
      ]}
      onLayout={handleTrackLayout}
    >
      {hasIndicator && (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.slidingIndicator,
            styles.segmentTabActive,
            {
              ...(!scrollable ? { width: fixedTabWidth } : {}),
              backgroundColor: activeIndicatorBg,
              shadowColor: activeIndicatorBg,
            },
            activeTabStyle,
            indicatorAnimatedStyle,
          ]}
        />
      )}

      {tabs.map((tab, idx) => {
        const isActive = activeIndex === idx;
        const activeBg =
          tab.activeBgColor ||
          THEME_ACTIVE_BG[tab.theme || 'primary'] ||
          Colors.primary;
        const activeTextColor = tab.activeTextColor || Colors.white;
        const inactiveTextColor = tab.inactiveTextColor || '#475569';

        // Helper to render icon with correct active/inactive color & size
        const renderIcon = () => {
          if (!tab.icon) return null;

          if (React.isValidElement(tab.icon)) {
            return React.cloneElement(tab.icon as React.ReactElement<any>, {
              color: isActive ? activeTextColor : inactiveTextColor,
              size: (tab.icon.props as any)?.size || 14,
              strokeWidth: isActive ? 2.4 : 2,
            });
          }

          if (typeof tab.icon === 'function' || typeof tab.icon === 'object') {
            const IconComp = tab.icon as React.ComponentType<any>;
            return (
              <IconComp
                size={14}
                color={isActive ? activeTextColor : inactiveTextColor}
                strokeWidth={isActive ? 2.4 : 2}
              />
            );
          }

          return null;
        };

        return (
          <TouchableOpacity
            key={tab.key || idx}
            activeOpacity={0.8}
            onLayout={(e) => handleTabLayout(idx, e)}
            onPress={() => onTabChange(idx, tab.key)}
            style={[
              styles.segmentTab,
              scrollable && styles.scrollableSegmentTab,
              !hasIndicator &&
              isActive && [
                styles.segmentTabActive,
                {
                  backgroundColor: activeBg,
                  shadowColor: activeBg,
                },
                activeTabStyle,
              ],
              tabStyle,
            ]}
          >
            {renderIcon()}

            <AppText
              style={[
                styles.segmentText,
                isActive
                  ? [styles.segmentTextActive, { color: activeTextColor }, activeLabelStyle]
                  : { color: inactiveTextColor },
                labelStyle,
              ]}
              numberOfLines={1}
            >
              {tab.title}
            </AppText>

            {typeof tab.count === 'number' && (() => {
              const isLightActive =
                activeBg.toUpperCase() === '#FFFFFF' ||
                activeBg.toUpperCase() === '#FFF';
              return (
                <View
                  style={[
                    styles.countBadge,
                    isActive
                      ? isLightActive
                        ? { backgroundColor: '#EFF6FF', borderWidth: 1, borderColor: '#DBEAFE' }
                        : styles.countBadgeActive
                      : styles.countBadgeInactive,
                  ]}
                >
                  <AppText
                    style={[
                      styles.countBadgeText,
                      isActive
                        ? isLightActive
                          ? { color: activeTextColor }
                          : styles.countBadgeTextActive
                        : styles.countBadgeTextInactive,
                    ]}
                  >
                    {tab.count}
                  </AppText>
                </View>
              );
            })()}
          </TouchableOpacity>
        );
      })}
    </View>
  );

  return (
    <View
      style={[
        styles.container,
        scrollable && styles.scrollableOuterContainer,
        containerStyle,
      ]}
    >
      {scrollable ? (
        <ScrollView
          ref={scrollRef}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.scrollTrackContainer}
        >
          {trackContent}
        </ScrollView>
      ) : (
        trackContent
      )}
    </View>
  );
};

export default TabBar;

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    paddingTop: 8,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  scrollableOuterContainer: {
    paddingHorizontal: 0,
  },
  segmentedControl: {
    flexDirection: 'row',
    position: 'relative',
    backgroundColor: '#F1F5F9',
    borderRadius: Radius.full,
    padding: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  scrollTrackContainer: {
    flexGrow: 1,
    paddingHorizontal: Spacing.md,
  },
  scrollableTrack: {
    flexGrow: 1,
  },
  slidingIndicator: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: Radius.full,
  },
  segmentTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 4,
    borderRadius: Radius.full,
  },
  scrollableSegmentTab: {
    flex: 0,
    paddingVertical: 9,
    paddingHorizontal: 14,
    gap: 7,
  },
  segmentTabActive: {
    ...Platform.select({
      ios: {
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.28,
        shadowRadius: 5,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  segmentText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    letterSpacing: -0.2,
  },
  segmentTextActive: {
    fontFamily: Fonts.bold,
  },
  countBadge: {
    minWidth: 22,
    height: 20,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  countBadgeActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.24)',
  },
  countBadgeInactive: {
    backgroundColor: '#E2E8F0',
  },
  countBadgeText: {
    fontSize: FontSizes.s8,
    fontFamily: Fonts.extraBold,
  },
  countBadgeTextActive: {
    color: '#FFFFFF',
  },
  countBadgeTextInactive: {
    color: '#475569',
  },
});
