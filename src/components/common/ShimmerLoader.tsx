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
      <View style={styles.headerRow}>
        <View>
          <ShimmerPlaceholder width={60} height={12} style={{ marginBottom: 6 }} />
          <ShimmerPlaceholder width={140} height={16} />
        </View>
        <ShimmerPlaceholder width={80} height={18} borderRadius={12} />
      </View>
      
      <ShimmerPlaceholder width="80%" height={16} style={{ marginTop: 16 }} />
      <ShimmerPlaceholder width="95%" height={14} style={{ marginTop: 8 }} />
      
      <View style={styles.locationRow}>
        <ShimmerPlaceholder width={18} height={18} borderRadius={9} style={{ marginRight: 6 }} />
        <ShimmerPlaceholder width={180} height={14} />
      </View>
      
      <ShimmerPlaceholder width="100%" height={48} borderRadius={5} style={{ marginTop: 8 }} />
    </View>
  );
};

const styles = StyleSheet.create({
  shimmer: {
    backgroundColor: '#E5E7EB',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 16,
  },
});
