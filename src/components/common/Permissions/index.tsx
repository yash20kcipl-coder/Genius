import {
  Linking,
  PermissionsAndroid,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  Camera,
  FolderOpen,
  MapPin,
  Mic,
  Settings,
  ShieldAlert,
  Video,
} from 'lucide-react-native';
import Button from '../Button';
import { AppText } from '../AppText';
import { AppModal } from '../AppModal';
import React, { useEffect, useState } from 'react';
import { Colors, Fonts, FontSizes, Radius, Spacing } from '../../../theme';
import { AppPermissionType, PERMISSIONS_CONFIG } from './permissionsConfig';

export interface PermissionModalProps {
  type?: AppPermissionType;
  visible?: boolean;
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  primaryText?: string;
  secondaryText?: string;
  loading?: boolean;
  onCheck?: (granted: boolean) => void;
  onPrimaryPress?: () => void;
  onClose: () => void;
}

const TYPE_ICONS: Record<AppPermissionType, React.ReactNode> = {
  location: <MapPin size={26} color={Colors.primary} strokeWidth={2.2} />,
  camera: <Camera size={26} color={Colors.primary} strokeWidth={2.2} />,
  microphone: <Mic size={26} color={Colors.primary} strokeWidth={2.2} />,
  call: <Video size={26} color={Colors.primary} strokeWidth={2.2} />,
  storage: <FolderOpen size={26} color={Colors.primary} strokeWidth={2.2} />,
};

/**
 * Type-driven permission modal modeled after Ranniti's PermissionsPopUp.
 * Checks Android runtime permissions, prompts the OS dialog, or guides to Settings if blocked.
 */
export const PermissionModal: React.FC<PermissionModalProps> = ({
  type,
  visible: controlledVisible,
  title: customTitle,
  description: customDescription,
  icon: customIcon,
  primaryText,
  secondaryText = 'Not Now',
  loading = false,
  onCheck,
  onPrimaryPress,
  onClose,
}) => {
  const [blockedText, setBlockedText] = useState('');
  const [requesting, setRequesting] = useState(false);
  const [internalVisible, setInternalVisible] = useState(false);
  const isVisible = controlledVisible !== undefined ? controlledVisible : internalVisible;
  const configItem = type ? PERMISSIONS_CONFIG.find((item) => item.type === type) : undefined;

  useEffect(() => {
    if (!configItem) {
      return;
    }

    if (controlledVisible === false) {
      setBlockedText('');
      return;
    }

    let cancelled = false;

    const checkPermissions = async () => {
      if (Platform.OS !== 'android' || configItem.androidPermissions.length === 0) {
        if (!cancelled) {
          onCheck?.(true);
          if (controlledVisible === undefined) {
            setInternalVisible(false);
          }
        }
        return;
      }

      const results = await Promise.all(
        configItem.androidPermissions.map((perm) => PermissionsAndroid.check(perm))
      );

      if (cancelled) {
        return;
      }

      if (results.every(Boolean)) {
        onCheck?.(true);
        if (controlledVisible === undefined) {
          setInternalVisible(false);
        }
      } else if (controlledVisible === undefined) {
        setInternalVisible(true);
      }
    };

    const timer = setTimeout(() => {
      void checkPermissions();
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [configItem, controlledVisible, onCheck]);

  const handleClose = () => {
    setBlockedText('');
    if (controlledVisible === undefined) {
      setInternalVisible(false);
    }
    onClose();
  };

  const handleAllowPress = async () => {
    if (onPrimaryPress) {
      onPrimaryPress();
      return;
    }

    if (blockedText || Platform.OS !== 'android' || !configItem || configItem.androidPermissions.length === 0) {
      await Linking.openSettings();
      handleClose();
      return;
    }

    setRequesting(true);
    try {
      const grants = await PermissionsAndroid.requestMultiple(configItem.androidPermissions);
      const values = Object.values(grants);

      if (values.every((status) => status === PermissionsAndroid.RESULTS.GRANTED)) {
        onCheck?.(true);
        handleClose();
        return;
      }

      const isBlocked = values.some(
        (status) => status === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN
      );
      if (isBlocked) {
        setBlockedText('Permission is permanently blocked. Please enable it in Settings.');
      } else {
        onCheck?.(false);
        handleClose();
      }
    } catch (e) {
      console.error('Permission request error:', e);
      onCheck?.(false);
      handleClose();
    } finally {
      setRequesting(false);
    }
  };

  const resolvedTitle = customTitle ?? configItem?.title ?? 'Permission Required';
  const resolvedDescription =
    customDescription ??
    configItem?.description ??
    'Please allow the required permission to continue.';
  const resolvedIcon =
    customIcon ?? (type ? TYPE_ICONS[type] : <ShieldAlert size={26} color={Colors.primary} strokeWidth={2.2} />);
  const resolvedPrimaryText =
    primaryText ?? (blockedText ? 'Open Settings' : 'Allow');
  const isBusy = loading || requesting;

  return (
    <AppModal
      type="center"
      visible={isVisible}
      onClose={handleClose}
      dismissible={!isBusy}
      contentStyle={styles.cardContent}
    >
      <View style={styles.iconCircle}>{resolvedIcon}</View>

      <AppText style={styles.title}>{resolvedTitle}</AppText>
      <AppText style={styles.description}>{resolvedDescription}</AppText>

      {blockedText ? <AppText style={styles.blockedText}>{blockedText}</AppText> : null}

      <Button
        size="md"
        title={resolvedPrimaryText}
        onPress={handleAllowPress}
        loading={isBusy}
        icon={
          blockedText || onPrimaryPress ? (
            <Settings size={17} color={Colors.white} strokeWidth={2.2} />
          ) : undefined
        }
        style={styles.primaryBtn}
        textStyle={styles.primaryBtnText}
      />

      <TouchableOpacity
        style={styles.cancelBtn}
        onPress={() => {
          if (!isBusy) {
            handleClose();
          }
        }}
        activeOpacity={0.75}
      >
        <AppText style={styles.cancelBtnText}>{secondaryText}</AppText>
      </TouchableOpacity>
    </AppModal>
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
    marginBottom: Spacing.md,
  },
  blockedText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: Colors.danger,
    textAlign: 'center',
    marginBottom: Spacing.md,
  },
  primaryBtn: {
    width: '100%',
    marginHorizontal: 0,
    marginBottom: 0,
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
