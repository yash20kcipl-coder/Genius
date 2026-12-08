import {
  StatusBar,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';
import React from 'react';
import { Colors } from '../../theme';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

export interface SafeViewProps {
  children: React.ReactNode;
  hideTop?: boolean;
  style?: StyleProp<ViewStyle>;
  statusBarColor?: string;
  barStyle?: 'light-content' | 'dark-content';
}

export const SafeView: React.FC<SafeViewProps> = ({
  style,
  children,
  hideTop = false,
  barStyle = 'light-content',
  statusBarColor = Colors.primary,
  ...props
}) => {
  const insets = useSafeAreaInsets();

  return (
    <SafeAreaView
      {...props}
      style={[{ flex: 1 }, style]}
      edges={hideTop ? ['left', 'right', 'bottom'] : ['top', 'left', 'right', 'bottom']}
    >
      <StatusBar barStyle={barStyle} showHideTransition="fade" />
      {children}
      {insets.top > 0 && (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: insets.top,
            backgroundColor: statusBarColor,
            zIndex: 999,
          }}
        />
      )}
    </SafeAreaView>
  );
};

export default SafeView;
