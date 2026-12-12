import React from 'react';
import { Fonts } from '../../theme';
import { Text, TextProps } from 'react-native';

export type FontWeight = keyof typeof Fonts;

export interface AppTextProps extends TextProps {
  weight?: FontWeight;
}

/**
 * Shared Text wrapper that applies the Inter font family by default.
 */
export const AppText: React.FC<AppTextProps> = ({
  weight = 'regular',
  style,
  ...rest
}) => {
  return (
    <Text
      style={[{ fontFamily: Fonts[weight] }, style]}
      {...rest}
      allowFontScaling={false}
    />
  );
};

export default AppText;
