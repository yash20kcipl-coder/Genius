import { View, TouchableOpacity, StyleSheet, Platform, StyleProp, ViewStyle, TextStyle, LayoutChangeEvent } from 'react-native';
import React, { useEffect, useState } from 'react';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Colors, Spacing, Radius, Fonts, FontSizes } from '../../theme';
import { AppText } from './AppText';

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
  containerStyle,
  trackStyle,
  tabStyle,
  activeTabStyle,
  labelStyle,
  activeLabelStyle,
}) => {
  const [trackWidth, setTrackWidth] = useState(0);
  const translateX = useSharedValue(0);

  const tabCount = Math.max(tabs.length, 1);
  const innerWidth = Math.max(trackWidth - 8, 0);
  const tabWidth = innerWidth / tabCount;

  const activeTab = tabs[activeIndex] || tabs[0];
  const activeIndicatorBg =
    activeTab?.activeBgColor ||
    THEME_ACTIVE_BG[activeTab?.theme || 'primary'] ||
    Colors.primary;

  useEffect(() => {
    if (tabWidth > 0) {
      translateX.value = withSpring(activeIndex * tabWidth, {
        damping: 20,
        stiffness: 220,
        mass: 0.8,
      });
    }
  }, [activeIndex, tabWidth, translateX]);

  const handleTrackLayout = (e: LayoutChangeEvent) => {
    const width = e.nativeEvent.layout.width;
    if (width !== trackWidth) {
      setTrackWidth(width);
      const nextTabWidth = Math.max(width - 8, 0) / tabCount;
      translateX.value = activeIndex * nextTabWidth;
    }
  };

  const indicatorAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  return (
    <View style={[styles.container, containerStyle]}>
      <View
        style={[styles.segmentedControl, trackStyle]}
        onLayout={handleTrackLayout}
      >
        {tabWidth > 0 && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.slidingIndicator,
              styles.segmentTabActive,
              {
                width: tabWidth,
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
          const inactiveTextColor = tab.inactiveTextColor || '#64748B';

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
              onPress={() => onTabChange(idx, tab.key)}
              style={[
                styles.segmentTab,
                tabWidth === 0 &&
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
  },
  segmentedControl: {
    flexDirection: 'row',
    position: 'relative',
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    padding: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  slidingIndicator: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: 10,
  },
  segmentTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 12,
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
    fontSize: FontSizes.sm,
    fontFamily: Fonts.semiBold,
    letterSpacing: -0.2,
  },
  segmentTextActive: {
    fontFamily: Fonts.bold,
  },
  countBadge: {
    minWidth: 20,
    height: 18,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  countBadgeActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  countBadgeInactive: {
    backgroundColor: '#E2E8F0',
  },
  countBadgeText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
  },
  countBadgeTextActive: {
    color: '#FFFFFF',
  },
  countBadgeTextInactive: {
    color: '#475569',
  },
});
