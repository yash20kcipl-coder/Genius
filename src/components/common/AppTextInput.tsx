import {
  TextInput,
  TextInputProps,
  View,
  TouchableOpacity,
  Modal,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from 'react-native';
import React, { useState } from 'react';
import { AppText, FontWeight } from './AppText';
import { X, Search } from 'lucide-react-native';
import { Colors, Fonts, FontSizes } from '../../theme';
import CountryPicker, { CountryCode, Country } from '@vricosti/react-native-country-picker-modal';

const getFlagEmoji = (cca2: string) => {
  const codePoints = cca2
    .toUpperCase()
    .split('')
    .map((char) => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
};

export interface CountrySelection {
  flagEmoji: string;
  callingCode: string;
  countryCode: CountryCode;
}

export interface AppTextInputProps extends TextInputProps {
  weight?: FontWeight;
  callingCode?: string;
  countryCode?: CountryCode;
  showCountryPicker?: boolean;
  rowStyle?: StyleProp<ViewStyle>;
  countryBoxStyle?: StyleProp<ViewStyle>;
  inputContainerStyle?: StyleProp<ViewStyle>;
  onSelectCountry?: (selection: CountrySelection) => void;
}

/**
 * Shared TextInput wrapper that applies the Inter font family by default,
 * with optional integrated CountryPicker for phone inputs.
 */
export const AppTextInput = React.forwardRef<TextInput, AppTextInputProps>(
  (
    {
      weight = 'regular',
      style,
      showCountryPicker = false,
      countryCode: controlledCountryCode,
      callingCode: controlledCallingCode,
      onSelectCountry,
      rowStyle,
      countryBoxStyle,
      inputContainerStyle,
      ...rest
    },
    ref
  ) => {
    const [internalCountryCode, setInternalCountryCode] = useState<CountryCode>('IN');
    const [internalCallingCode, setInternalCallingCode] = useState('+91');
    const [pickerVisible, setPickerVisible] = useState(false);

    const activeCountryCode = controlledCountryCode ?? internalCountryCode;
    const activeCallingCode = controlledCallingCode ?? internalCallingCode;
    const activeFlagEmoji = getFlagEmoji(activeCountryCode);

    if (!showCountryPicker) {
      return (
        <TextInput
          ref={ref as any}
          style={[{ fontFamily: Fonts[weight] }, style]}
          {...rest}
          allowFontScaling={false}
        />
      );
    }

    return (
      <View style={[styles.inputRow, rowStyle]}>
        <TouchableOpacity
          style={[styles.countryCodeBox, countryBoxStyle]}
          onPress={() => setPickerVisible(true)}
          activeOpacity={0.7}
        >
          <AppText style={styles.flag}>{activeFlagEmoji}</AppText>
          <AppText style={styles.dialCode}>{activeCallingCode}</AppText>
        </TouchableOpacity>

        <Modal
          transparent
          animationType="slide"
          visible={pickerVisible}
          onRequestClose={() => setPickerVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <TouchableOpacity
              style={StyleSheet.absoluteFill}
              activeOpacity={1}
              onPress={() => setPickerVisible(false)}
            />
            <View style={styles.modalSheet}>
              <CountryPicker
                withFlag
                withEmoji
                withFilter
                withCallingCode
                withModal={false}
                withFlagButton={false}
                withCloseButton={false}
                visible={pickerVisible}
                countryCode={activeCountryCode}
                onClose={() => setPickerVisible(false)}
                renderCountryFilter={(filterProps) => (
                  <View style={styles.filterHeaderRow}>
                    <View style={styles.searchContainer}>
                      <Search size={18} color={Colors.textMuted} />
                      <TextInput
                        {...filterProps}
                        allowFontScaling={false}
                        style={styles.searchInput}
                        clearButtonMode="while-editing"
                        placeholder="Search country...."
                        placeholderTextColor={Colors.textMuted}
                      />
                    </View>
                    <TouchableOpacity
                      style={styles.modalCloseButton}
                      onPress={() => setPickerVisible(false)}
                      activeOpacity={0.7}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <X size={20} color={Colors.text} />
                    </TouchableOpacity>
                  </View>
                )}
                onSelect={(country: Country) => {
                  const nextCode = country.cca2;
                  const nextDial = country.callingCode[0] ? `+${country.callingCode[0]}` : '';
                  const nextFlag = getFlagEmoji(nextCode);

                  if (controlledCountryCode === undefined) {
                    setInternalCountryCode(nextCode);
                  }
                  if (controlledCallingCode === undefined) {
                    setInternalCallingCode(nextDial);
                  }
                  onSelectCountry?.({
                    countryCode: nextCode,
                    callingCode: nextDial,
                    flagEmoji: nextFlag,
                  });
                  setPickerVisible(false);
                }}
              />
            </View>
          </View>
        </Modal>
        <View style={[styles.inputBox, inputContainerStyle]}>
          <TextInput
            ref={ref as any}
            style={[{ fontFamily: Fonts[weight] }, style]}
            {...rest}
            allowFontScaling={false}
          />
        </View>
      </View>
    );
  }
);

AppTextInput.displayName = 'AppTextInput';

const styles = StyleSheet.create({
  inputRow: {
    flexDirection: 'row',
    gap: 12,
  },
  countryCodeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    backgroundColor: Colors.white,
    width: 90,
    height: 56,
    gap: 8,
  },
  flag: {
    width: 20,
    height: 20,
  },
  dialCode: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.semiBold,
    color: Colors.text,
  },
  inputBox: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    backgroundColor: Colors.white,
    height: 56,
    justifyContent: 'center',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    height: '80%',
    maxHeight: '80%',
    backgroundColor: Colors.white,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    overflow: 'hidden',
  },
  filterHeaderRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  modalCloseButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: FontSizes.sm,
    fontFamily: Fonts.regular,
    color: Colors.text,
    paddingVertical: 0,
  },
});

export default AppTextInput;
