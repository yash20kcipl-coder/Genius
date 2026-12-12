import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import Toast, { ToastConfig as RNToastConfig, ToastConfigParams } from 'react-native-toast-message';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react-native';
import { Colors, Fonts, Radius, Shadow, Spacing, FontSizes } from '../../theme';
import { AppText } from './AppText';

type VariantKey = 'success' | 'error' | 'info' | 'warning';

interface VariantStyle {
  accent: string;
  badgeBg: string;
  border: string;
  Icon: React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;
}

const VARIANTS: Record<VariantKey, VariantStyle> = {
  success: {
    accent: '#16A34A',
    badgeBg: '#DCFCE7',
    border: '#BBF7D0',
    Icon: CheckCircle2,
  },
  error: {
    accent: '#DC2626',
    badgeBg: '#FEE2E2',
    border: '#FECACA',
    Icon: AlertCircle,
  },
  warning: {
    accent: '#EA580C',
    badgeBg: '#FFEDD5',
    border: '#FED7AA',
    Icon: AlertTriangle,
  },
  info: {
    accent: Colors.primary,
    badgeBg: '#DBEAFE',
    border: '#BFDBFE',
    Icon: Info,
  },
};

const ToastCard: React.FC<{
  variant: VariantKey;
  params: ToastConfigParams<any>;
}> = ({ variant, params }) => {
  const { accent, badgeBg, border, Icon } = VARIANTS[variant];
  const { text1, text2 } = params;

  return (
    <View style={[styles.card, { borderColor: border }]}>
      <View style={[styles.accentBar, { backgroundColor: accent }]} />

      <View style={[styles.iconBadge, { backgroundColor: badgeBg }]}>
        <Icon size={18} color={accent} strokeWidth={2.2} />
      </View>

      <View style={styles.textContainer}>
        {!!text1 && (
          <AppText style={styles.title} numberOfLines={2}>
            {text1}
          </AppText>
        )}
        {!!text2 && (
          <AppText style={styles.message} numberOfLines={3}>
            {text2}
          </AppText>
        )}
      </View>

      <TouchableOpacity
        onPress={() => Toast.hide()}
        style={styles.closeBtn}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        activeOpacity={0.6}
      >
        <X size={15} color={Colors.textMuted} strokeWidth={2.2} />
      </TouchableOpacity>
    </View>
  );
};

export const toastConfig: RNToastConfig = {
  success: (params) => <ToastCard variant="success" params={params} />,
  error: (params) => <ToastCard variant="error" params={params} />,
  warning: (params) => <ToastCard variant="warning" params={params} />,
  info: (params) => <ToastCard variant="info" params={params} />,
};

const styles = StyleSheet.create({
  card: {
    width: '92%',
    maxWidth: 420,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    borderWidth: 1,
    paddingVertical: Spacing.md,
    paddingRight: Spacing.md,
    paddingLeft: Spacing.sm,
    gap: Spacing.sm,
    overflow: 'hidden',
    ...Shadow.card,
  },
  accentBar: {
    width: 4,
    alignSelf: 'stretch',
    borderRadius: Radius.full,
  },
  iconBadge: {
    width: 34,
    height: 34,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flex: 1,
    gap: 1,
  },
  title: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: Colors.text,
    lineHeight: 18,
  },
  message: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.semiBold,
    color: Colors.textSecondary,
    lineHeight: 17,
  },
  closeBtn: {
    padding: 4,
    alignSelf: 'flex-start',
  },
});
