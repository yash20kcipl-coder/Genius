import {
  Modal,
  Pressable,
  StyleProp,
  StyleSheet,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { AppText } from './AppText';
import { X } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Fonts, Radius, Shadow, Spacing, FontSizes } from '../../theme';
import SafeView from './SafeView';

export type AppModalType = 'bottom' | 'center' | 'full';

export interface AppModalProps {
  visible: boolean;
  onClose: () => void;
  type?: AppModalType;
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  showCloseButton?: boolean;
  showHandle?: boolean;
  dismissible?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
}

const OPEN_EASING = Easing.out(Easing.cubic);
const CLOSE_EASING = Easing.in(Easing.cubic);

/**
 * Reusable modal container supporting 'bottom' (bottom sheet) and 'center' (dialog) layouts
 * with smooth open/close animations.
 */
export const AppModal: React.FC<AppModalProps> = ({
  visible,
  onClose,
  type = 'center',
  children,
  title,
  subtitle,
  showCloseButton = true,
  showHandle = type === 'bottom',
  dismissible = true,
  contentStyle,
}) => {
  const insets = useSafeAreaInsets();
  const isBottom = type === 'bottom';
  const isFull = type === 'full';
  const [modalVisible, setModalVisible] = useState(visible);

  const backdropOpacity = useSharedValue(0);
  const translateY = useSharedValue(isBottom ? 320 : 12);
  const scale = useSharedValue(isBottom ? 1 : 0.94);
  const contentOpacity = useSharedValue(isBottom ? 1 : 0);

  useEffect(() => {
    if (isFull) {
      return;
    }
    if (visible) {
      backdropOpacity.value = 0;
      translateY.value = isBottom ? 320 : 12;
      scale.value = isBottom ? 1 : 0.94;
      contentOpacity.value = isBottom ? 1 : 0;
      setModalVisible(true);

      const frame = requestAnimationFrame(() => {
        backdropOpacity.value = withTiming(1, {
          duration: 240,
          easing: OPEN_EASING,
        });
        contentOpacity.value = withTiming(1, {
          duration: 220,
          easing: OPEN_EASING,
        });
        translateY.value = withTiming(0, {
          duration: 280,
          easing: OPEN_EASING,
        });
        scale.value = withTiming(1, {
          duration: 240,
          easing: OPEN_EASING,
        });
      });

      return () => cancelAnimationFrame(frame);
    }

    if (modalVisible) {
      backdropOpacity.value = withTiming(0, {
        duration: 200,
        easing: CLOSE_EASING,
      });

      if (isBottom) {
        translateY.value = withTiming(
          320,
          { duration: 220, easing: CLOSE_EASING },
          (finished) => {
            if (finished) {
              runOnJS(setModalVisible)(false);
            }
          }
        );
      } else {
        contentOpacity.value = withTiming(0, {
          duration: 180,
          easing: CLOSE_EASING,
        });
        scale.value = withTiming(
          0.94,
          { duration: 180, easing: CLOSE_EASING },
          (finished) => {
            if (finished) {
              runOnJS(setModalVisible)(false);
            }
          }
        );
      }
    }
  }, [
    visible,
    isBottom,
    modalVisible,
    backdropOpacity,
    contentOpacity,
    translateY,
    scale,
  ]);

  const backdropAnimatedStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const surfaceAnimatedStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [
      { translateY: translateY.value },
      { scale: scale.value },
    ],
  }));

  const handleClose = () => {
    if (dismissible) {
      onClose();
    }
  };

  if (isFull) {
    return (
      <Modal
        visible={visible}
        animationType="slide"
        onRequestClose={handleClose}
      >
        <SafeView>
          {children}
        </SafeView>
      </Modal>
    );
  }

  return (
    <Modal
      transparent
      animationType="none"
      visible={modalVisible}
      onRequestClose={handleClose}
    >
      <View
        style={[
          styles.overlay,
          isBottom ? styles.overlayBottom : styles.overlayCenter,
        ]}
      >
        <Animated.View style={[styles.backdrop, backdropAnimatedStyle]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />
        </Animated.View>

        <Animated.View
          style={[
            styles.surface,
            isBottom
              ? [
                styles.bottomSheet,
                { paddingBottom: Math.max(insets.bottom, Spacing.lg) + Spacing.sm },
              ]
              : styles.centerCard,
            contentStyle,
            surfaceAnimatedStyle,
          ]}
        >
          {isBottom && showHandle && <View style={styles.handle} />}

          {(title || subtitle || showCloseButton) && (
            <View
              style={[
                styles.header,
                !title && !subtitle && styles.headerFloatingClose,
              ]}
            >
              {(title || subtitle) && (
                <View style={styles.titleWrap}>
                  {!!title && <AppText style={styles.title}>{title}</AppText>}
                  {!!subtitle && <AppText style={styles.subtitle}>{subtitle}</AppText>}
                </View>
              )}

              {showCloseButton && (
                <TouchableOpacity
                  onPress={handleClose}
                  style={styles.closeBtn}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <X size={18} color={Colors.textSecondary} strokeWidth={2.2} />
                </TouchableOpacity>
              )}
            </View>
          )}

          {children}
        </Animated.View >
      </View >
    </Modal >
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
  },
  overlayBottom: {
    justifyContent: 'flex-end',
  },
  overlayCenter: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: Spacing.xl,
  },
  surface: {
    backgroundColor: Colors.white,
    ...Shadow.card,
  },
  bottomSheet: {
    width: '100%',
    borderTopLeftRadius: Radius.xl,
    borderTopRightRadius: Radius.xl,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  centerCard: {
    width: '100%',
    maxWidth: 360,
    borderRadius: Radius.xl,
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.lg,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: Radius.full,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginBottom: Spacing.md,
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.md,
    justifyContent: 'space-between',
  },
  headerFloatingClose: {
    marginBottom: 0,
    justifyContent: 'flex-end',
  },
  titleWrap: {
    flex: 1,
    paddingRight: Spacing.sm,
  },
  title: {
    fontSize: FontSizes.base,
    fontFamily: Fonts.bold,
    color: Colors.text,
  },
  subtitle: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.regular,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: Radius.full,
    backgroundColor: Colors.surfaceSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default AppModal;
