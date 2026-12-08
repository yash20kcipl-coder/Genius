import React from 'react';
import { TextInput, TextInputProps } from 'react-native';
import { Fonts } from '../../theme';
import { FontWeight } from './AppText';

export interface AppTextInputProps extends TextInputProps {
  weight?: FontWeight;
}

/**
 * Shared TextInput wrapper that applies the Inter font family by default.
 */
export const AppTextInput = React.forwardRef<TextInput, AppTextInputProps>(
  ({ weight = 'regular', style, ...rest }, ref) => {
    return (
      <TextInput
        ref={ref}
        style={[{ fontFamily: Fonts[weight] }, style]}
        {...rest}
      />
    );
  }
);

AppTextInput.displayName = 'AppTextInput';

export default AppTextInput;
