import React from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { AlertTriangle, X } from 'lucide-react-native';
import { Colors, Fonts, Radius, Spacing, FontSizes } from '../../theme';
import { AppModal } from './AppModal';
import { AppText } from './AppText';

export interface ConfirmationModalProps {
  visible: boolean;
  title: string;
  message: string;
  icon?: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  secondaryActionText?: string;
  primaryIcon?: React.ReactNode;
  secondaryIcon?: React.ReactNode;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onSecondaryActionPress?: () => void;
  onClose: () => void;
}

/**
 * Modern, reusable center confirmation dialog built on AppModal.
 */
export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  visible,
  title,
  message,
  icon,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  secondaryActionText,
  primaryIcon,
  secondaryIcon,
  destructive = false,
  loading = false,
  onConfirm,
  onSecondaryActionPress,
  onClose,
}) => {
  const hasSecondaryAction = Boolean(secondaryActionText && onSecondaryActionPress);

  const handleClose = () => {
    if (!loading) onClose();
  };

  return (
    <AppModal
      type="center"
      visible={visible}
      onClose={handleClose}
      dismissible={!loading}
      showCloseButton={false}
      contentStyle={styles.cardContent}
    >
      {/* Top-right subtle close button */}
      <TouchableOpacity
        onPress={handleClose}
        style={styles.closeBtn}
        activeOpacity={0.7}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <X size={15} color="#64748B" strokeWidth={2.2} />
      </TouchableOpacity>

      {/* Squircle Icon Badge */}
      <View
        style={[
          styles.iconHalo,
          destructive && styles.iconHaloDestructive,
        ]}
      >
        <View
          style={[
            styles.iconSquircle,
            destructive && styles.iconSquircleDestructive,
          ]}
        >
          {icon ?? (
            <AlertTriangle
              size={22}
              color={destructive ? '#DC2626' : Colors.primary}
              strokeWidth={2.2}
            />
          )}
        </View>
      </View>

      {/* Title & Message */}
      <AppText style={styles.title}>{title}</AppText>
      <AppText style={styles.message}>{message}</AppText>

      {/* Actions */}
      {hasSecondaryAction ? (
        <View style={styles.stackedActions}>
          <TouchableOpacity
            onPress={onConfirm}
            disabled={loading}
            activeOpacity={0.82}
            style={[
              styles.actionBtn,
              styles.primaryBtn,
              destructive && styles.destructiveBtn,
              loading && styles.disabledBtn,
            ]}
          >
            {loading ? (
              <ActivityIndicator color={Colors.white} size="small" />
            ) : (
              <>
                {primaryIcon}
                <AppText style={styles.primaryBtnText}>{confirmText}</AppText>
              </>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onSecondaryActionPress}
            disabled={loading}
            activeOpacity={0.8}
            style={[
              styles.actionBtn,
              styles.secondaryBtn,
              loading && styles.disabledBtn,
            ]}
          >
            {secondaryIcon}
            <AppText style={styles.secondaryBtnText}>{secondaryActionText}</AppText>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleClose}
            disabled={loading}
            activeOpacity={0.75}
            style={[styles.actionBtn, styles.cancelBtn]}
          >
            <AppText style={styles.cancelBtnText}>{cancelText}</AppText>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.rowActions}>
          <TouchableOpacity
            onPress={handleClose}
            disabled={loading}
            activeOpacity={0.75}
            style={[styles.actionBtn, styles.rowBtn, styles.cancelBtn]}
          >
            <AppText style={styles.cancelBtnText}>{cancelText}</AppText>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onConfirm}
            disabled={loading}
            activeOpacity={0.82}
            style={[
              styles.actionBtn,
              styles.rowBtn,
              styles.primaryBtn,
              destructive && styles.destructiveBtn,
              loading && styles.disabledBtn,
            ]}
          >
            {loading ? (
              <ActivityIndicator color={Colors.white} size="small" />
            ) : (
              <>
                {primaryIcon}
                <AppText style={styles.primaryBtnText}>{confirmText}</AppText>
              </>
            )}
          </TouchableOpacity>
        </View>
      )}
    </AppModal>
  );
};

const styles = StyleSheet.create({
  cardContent: {
    alignItems: 'center',
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    borderWidth: 0.5,
    borderColor: '#E2E8F0',
  },
  closeBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    borderWidth: 0.5,
    borderColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconHalo: {
    width: 64,
    height: 64,
    borderRadius: 22,
    backgroundColor: 'rgba(26, 60, 143, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  iconHaloDestructive: {
    backgroundColor: 'rgba(220, 38, 38, 0.07)',
  },
  iconSquircle: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: '#EFF6FF',
    borderWidth: 0.5,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSquircleDestructive: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  title: {
    fontSize: FontSizes.h4,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    textAlign: 'center',
    letterSpacing: -0.3,
    marginBottom: 6,
  },
  message: {
    marginBottom: 15,
    fontSize: FontSizes.md,
    fontFamily: Fonts.regular,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 19,
    paddingHorizontal: Spacing.sm,
  },
  divider: {
    width: '100%',
    height: 0.5,
    backgroundColor: '#E2E8F0',
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  rowActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    width: '100%',
  },
  stackedActions: {
    width: '100%',
    gap: 8,
  },
  actionBtn: {
    height: 44,
    borderRadius: Radius.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: Spacing.md,
  },
  rowBtn: {
    flex: 1,
  },
  primaryBtn: {
    backgroundColor: Colors.primary,
    ...Platform.select({
      ios: {
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.22,
        shadowRadius: 6,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  destructiveBtn: {
    backgroundColor: '#DC2626',
    ...Platform.select({
      ios: {
        shadowColor: '#DC2626',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.24,
        shadowRadius: 6,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  secondaryBtn: {
    backgroundColor: '#EFF6FF',
    borderWidth: 0.5,
    borderColor: '#BFDBFE',
  },
  cancelBtn: {
    backgroundColor: '#F8FAFC',
    borderWidth: 0.5,
    borderColor: '#E2E8F0',
  },
  disabledBtn: {
    opacity: 0.65,
  },
  primaryBtnText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: Colors.white,
  },
  secondaryBtnText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
  cancelBtnText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.semiBold,
    color: '#475569',
  },
});
