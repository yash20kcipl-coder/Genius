import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Settings, ShieldAlert } from 'lucide-react-native';
import { Colors, Fonts, Radius, Spacing, FontSizes } from '../../theme';
import { AppModal } from './AppModal';
import { AppText } from './AppText';
import Button from './Button';

export interface PermissionModalProps {
  visible: boolean;
  title: string;
  description: string;
  icon?: React.ReactNode;
  primaryText?: string;
  secondaryText?: string;
  loading?: boolean;
  onPrimaryPress: () => void;
  onClose: () => void;
}

/**
 * Reusable popup modal for requesting any device permission or guiding the user to Settings.
 */
export const PermissionModal: React.FC<PermissionModalProps> = ({
  visible,
  title,
  description,
  icon,
  primaryText = 'Allow in Settings',
  secondaryText = 'Not Now',
  loading = false,
  onPrimaryPress,
  onClose,
}) => {
  return (
    <AppModal
      type="center"
      visible={visible}
      onClose={onClose}
      dismissible={!loading}
      contentStyle={styles.cardContent}
    >
      <View style={styles.iconCircle}>
        {icon ?? <ShieldAlert size={26} color={Colors.primary} strokeWidth={2.2} />}
      </View>

      <AppText style={styles.title}>{title}</AppText>
      <AppText style={styles.description}>{description}</AppText>

      <Button
        title={primaryText}
        onPress={onPrimaryPress}
        loading={loading}
        icon={<Settings size={17} color={Colors.white} strokeWidth={2.2} />}
        style={styles.primaryBtn}
        textStyle={styles.primaryBtnText}
      />

      <TouchableOpacity
        style={styles.cancelBtn}
        onPress={() => {
          if (!loading) onClose();
        }}
        activeOpacity={0.75}
      >
        <AppText style={styles.cancelBtnText}>{secondaryText}</AppText>
      </TouchableOpacity >
    </AppModal >
  );
};

const styles = StyleSheet.create({
  cardContent: {
    alignItems: 'center',
  },
  iconCircle: {
    width: 58,
    height: 58,
    borderRadius: Radius.full,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    fontSize: FontSizes.base,
    fontFamily: Fonts.bold,
    color: Colors.text,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  description: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.regular,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: Spacing.lg,
  },
  primaryBtn: {
    width: '100%',
    marginHorizontal: 0,
    marginBottom: 0,
    paddingVertical: 13,
    borderRadius: Radius.md,
    backgroundColor: Colors.primary,
  },
  primaryBtnText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: Colors.white,
  },
  cancelBtn: {
    marginTop: Spacing.sm,
    paddingVertical: 10,
    paddingHorizontal: Spacing.lg,
  },
  cancelBtnText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.semiBold,
    color: Colors.textSecondary,
  },
});

export default PermissionModal;
