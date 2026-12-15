import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, ViewStyle } from 'react-native';

interface ShimmerProps {
  style?: ViewStyle;
  width?: ViewStyle['width'];
  height?: ViewStyle['height'];
  borderRadius?: number;
}

export const ShimmerPlaceholder = ({ style, width, height, borderRadius = 4 }: ShimmerProps) => {
  const animatedValue = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [animatedValue]);

  return (
    <Animated.View
      style={[
        styles.shimmer,
        {
          opacity: animatedValue,
          width: width || '100%',
          height: height || 20,
          borderRadius,
        },
        style,
      ]}
    />
  );
};

export const AssignmentCardSkeleton = () => {
  return (
    <View style={styles.card}>
        {/* Top Row: LOB Pill + Status Pill */}
        <View style={styles.topRow}>
          <ShimmerPlaceholder width={64} height={22} borderRadius={999} />
          <ShimmerPlaceholder width={84} height={22} borderRadius={999} />
        </View>

        {/* GR NO. + Number */}
        <View style={styles.grBlock}>
          <ShimmerPlaceholder width={46} height={10} borderRadius={4} style={{ marginBottom: 5 }} />
          <ShimmerPlaceholder width={175} height={18} borderRadius={6} />
        </View>

        {/* Insurer / Title */}
        <ShimmerPlaceholder width="65%" height={15} borderRadius={6} style={{ marginTop: 8 }} />

        {/* Location */}
        <View style={styles.locationRow}>
          <ShimmerPlaceholder width={14} height={14} borderRadius={7} />
          <ShimmerPlaceholder width="72%" height={13} borderRadius={5} />
        </View>

        {/* Footer Row */}
        <View style={styles.footerRow}>
          <ShimmerPlaceholder width={150} height={13} borderRadius={5} />
          <ShimmerPlaceholder width={14} height={14} borderRadius={7} />
        </View>
      </View>
      );
};

      const styles = StyleSheet.create({
        shimmer: {
        backgroundColor: '#E5E7EB',
  },
      card: {
        backgroundColor: '#FFFFFF',
      borderRadius: 24,
      padding: 16,
      marginBottom: 8,
      borderWidth: 0.5,
      borderColor: '#E2E8F0',
  },
        topRow: {
        flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10,
  },
      grBlock: {
        marginTop: 2,
  },
      locationRow: {
        flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginTop: 10,
      marginBottom: 12,
  },
      footerRow: {
        flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: '#F1F5F9',
  },
});
