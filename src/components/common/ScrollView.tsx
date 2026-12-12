import { Colors } from '../../theme';
import React, { forwardRef, useState } from 'react';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { ScrollView as RNScrollView, ScrollViewProps as RNScrollViewProps, StyleSheet, ViewStyle, RefreshControl } from 'react-native';

interface ScrollViewProps extends Omit<RNScrollViewProps, 'style' | 'contentContainerStyle'> {
  useFlex?: boolean;
  isKeyboardAware?: boolean;
  bottomOffset?: number;
  progressViewOffset?: number;
  useThemeBackground?: boolean;
  refreshApi?: () => any;
  style?: ViewStyle | ViewStyle[];
  contentContainerStyle?: ViewStyle | ViewStyle[];
}

export const ScrollView = forwardRef<RNScrollView, ScrollViewProps>(({
  style,
  contentContainerStyle,
  useThemeBackground = true,
  isKeyboardAware = false,
  bottomOffset = 20,
  useFlex = true,
  showsVerticalScrollIndicator = false,
  keyboardShouldPersistTaps = "handled",
  refreshApi,
  progressViewOffset,
  children,
  ...props
}, ref) => {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    if (!refreshApi) return;
    setRefreshing(true);
    try {
      await refreshApi();
    } catch (error) {
      console.warn('ScrollView refresh API failed:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const refreshControlElement = refreshApi ? (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      colors={[Colors.primary]}
      progressViewOffset={progressViewOffset}
    />
  ) : props.refreshControl;

  const commonStyle = [
    useFlex && styles.container,
    useThemeBackground && { backgroundColor: Colors.white },
    style,
  ];

  const commonContentContainerStyle = [
    styles.contentContainer,
    contentContainerStyle,
  ];

  if (isKeyboardAware) {
    return (
      <KeyboardAwareScrollView
        {...(props as any)}
        ref={ref as any}
        bottomOffset={bottomOffset}
        style={commonStyle}
        contentContainerStyle={commonContentContainerStyle}
        showsVerticalScrollIndicator={showsVerticalScrollIndicator}
        refreshControl={refreshControlElement}
        keyboardShouldPersistTaps={keyboardShouldPersistTaps}
      >
        {children}
      </KeyboardAwareScrollView>
    );
  }

  return (
    <RNScrollView
      {...props}
      ref={ref as any}
      style={commonStyle}
      keyboardShouldPersistTaps={keyboardShouldPersistTaps}
      contentContainerStyle={commonContentContainerStyle}
      showsVerticalScrollIndicator={showsVerticalScrollIndicator}
      refreshControl={refreshControlElement}
    >
      {children}
    </RNScrollView>
  );
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  contentContainer: {
    flexGrow: 1,
  },
});

