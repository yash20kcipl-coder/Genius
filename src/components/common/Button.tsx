import React from 'react';
import { TouchableOpacity, ActivityIndicator, StyleSheet, StyleProp, ViewStyle, TextStyle, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Fonts, FontSizes } from '../../theme';
import { AppText } from './AppText';

export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress: () => void;
  size?: ButtonSize;
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export default function Button({
  title,
  onPress,
  size = 'lg',
  loading = false,
  disabled = false,
  icon,
  style,
  textStyle,
}: ButtonProps) {
  const isButtonDisabled = disabled || loading;
  const insets = useSafeAreaInsets();
  const bottomMargin = Math.max(insets.bottom, 20);

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      disabled={isButtonDisabled}
      style={[
        styles.button,
        sizeStyles[size],
        { marginBottom: bottomMargin },
        isButtonDisabled && styles.buttonDisabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={Colors.white} size="small" />
      ) : (
        <View style={styles.content}>
          {icon}
          <AppText style={[styles.buttonText, textSizeStyles[size], textStyle]}>
            {title}
          </AppText>
        </View>
      )}
    </TouchableOpacity>
  );
}

const sizeStyles: Record<ButtonSize, ViewStyle> = {
  sm: {
    minHeight: 38,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
  },
  md: {
    minHeight: 46,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 11,
  },
  lg: {
    minHeight: 55,
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
};

const textSizeStyles: Record<ButtonSize, TextStyle> = {
  sm: {
    fontSize: FontSizes.sm,
  },
  md: {
    fontSize: FontSizes.md,
  },
  lg: {
    fontSize: FontSizes.md,
  },
};

const styles = StyleSheet.create({
  button: {
    marginHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primaryLight,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonText: {
    letterSpacing: 0.3,
    color: Colors.white,
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
  },
});
