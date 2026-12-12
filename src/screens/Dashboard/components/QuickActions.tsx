import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { Spacing, Radius, Shadow, Fonts, FontSizes } from '../../../theme';
import { DashboardQuickActionItem } from '../mockData';
import {
  CheckCircle2,
  Camera,
  Receipt,
  MessageSquare,
  ChevronRight,
  Zap,
} from 'lucide-react-native';
import { AppText } from '../../../components/common';

interface Props {
  actions: DashboardQuickActionItem[];
  onActionPress?: (action: DashboardQuickActionItem) => void;
}

export const QuickActions: React.FC<Props> = ({ actions, onActionPress }) => {
  const renderIcon = (type: DashboardQuickActionItem['type']) => {
    switch (type) {
      case 'survey':
        return <CheckCircle2 size={18} color="#16A34A" strokeWidth={2.4} />;
      case 'photo':
        return <Camera size={18} color="#2563EB" strokeWidth={2.2} />;
      case 'expense':
        return <Receipt size={18} color="#EA580C" strokeWidth={2.2} />;
      case 'message':
        return <MessageSquare size={18} color="#7C3AED" strokeWidth={2.2} />;
      default:
        return <CheckCircle2 size={18} color="#16A34A" strokeWidth={2.4} />;
    }
  };

  const getIconBoxStyle = (type: DashboardQuickActionItem['type']) => {
    switch (type) {
      case 'survey':
        return styles.iconBoxGreen;
      case 'photo':
        return styles.iconBoxBlue;
      case 'expense':
        return styles.iconBoxOrange;
      case 'message':
        return styles.iconBoxPurple;
      default:
        return styles.iconBoxGreen;
    }
  };

  const getDefaultSubtitle = (type: DashboardQuickActionItem['type']) => {
    switch (type) {
      case 'survey':
        return "Today's visits";
      case 'photo':
        return 'Field media';
      case 'expense':
        return 'Log receipts';
      case 'message':
        return 'Alerts & chats';
      default:
        return 'Action';
    }
  };

  const row1 = actions.slice(0, 2);
  const row2 = actions.slice(2, 4);

  const renderTile = (action: DashboardQuickActionItem) => {
    const subtitle = action.subtitle || getDefaultSubtitle(action.type);
    const hasBadge = !!action.badge;

    return (
      <TouchableOpacity
        key={action.id}
        style={styles.tile}
        activeOpacity={0.72}
        onPress={() => onActionPress?.(action)}
      >
        <View style={[styles.iconBox, getIconBoxStyle(action.type)]}>
          {renderIcon(action.type)}
          {hasBadge && (
            <View style={styles.badgePill}>
              <AppText style={styles.badgePillText}>{action.badge}</AppText>
            </View>
          )}
        </View>

        <View style={styles.tileTextCol}>
          <AppText style={styles.tileTitle} numberOfLines={1}>
            {action.title}
          </AppText>
          <AppText style={styles.tileSubtitle} numberOfLines={1}>
            {subtitle}
          </AppText>
        </View>

        <ChevronRight size={13} color="#CBD5E1" strokeWidth={2.2} />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.headerRow}>
        <View style={styles.titleGroup}>
          <AppText style={styles.sectionHeader}>Quick Actions</AppText>
        </View>
        {/* <View style={styles.countBadge}>
          <AppText style={styles.countBadgeText}>{actions.length} Shortcuts</AppText>
        </View> */}
      </View>

      {/* 2x2 Bento Unified Card */}
      <View style={styles.cardContainer}>
        {/* Row 1 */}
        <View style={styles.tilesRow}>
          {row1[0] && renderTile(row1[0])}
          {/* {row1.length > 1 && <View style={styles.verticalDivider} />} */}
        </View>
        {row2.length > 0 && <View style={styles.horizontalDivider} />}
        {row1[1] && renderTile(row1[1])}

        {/* Horizontal Divider */}
        {row2.length > 0 && <View style={styles.horizontalDivider} />}

        {/* Row 2 */}
        {row2.length > 0 && (
          <View style={styles.tilesRow}>
            {row2[0] && renderTile(row2[0])}
            {row2.length > 1 && <View style={styles.verticalDivider} />}
            {row2[1] && renderTile(row2[1])}
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  sectionHeader: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  countBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  countBadgeText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#64748B',
  },
  cardContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.xl,
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.xs,
    borderWidth: 0.5,
    borderColor: '#E2E8F0',
    overflow: 'hidden',
    ...Shadow.card,
  },
  tilesRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tile: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 11,
  },
  verticalDivider: {
    width: 1,
    height: 44,
    backgroundColor: '#F1F5F9',
  },
  horizontalDivider: {
    height: 1,
    width: '100%',
    backgroundColor: '#F1F5F9',
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    marginRight: 9,
    position: 'relative',
  },
  iconBoxGreen: {
    backgroundColor: '#DCFCE7',
    borderColor: '#BBF7D0',
  },
  iconBoxBlue: {
    backgroundColor: '#DBEAFE',
    borderColor: '#BFDBFE',
  },
  iconBoxOrange: {
    backgroundColor: '#FFEDD5',
    borderColor: '#FED7AA',
  },
  iconBoxPurple: {
    backgroundColor: '#EDE9FE',
    borderColor: '#DDD6FE',
  },
  badgePill: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#DC2626',
    borderRadius: Radius.full,
    minWidth: 14,
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
  },
  badgePillText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.extraBold,
    color: '#FFFFFF',
    lineHeight: 10,
  },
  tileTextCol: {
    flex: 1,
    justifyContent: 'center',
    marginRight: 4,
  },
  tileTitle: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    marginBottom: 1,
    letterSpacing: -0.2,
  },
  tileSubtitle: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.medium,
    color: '#64748B',
  },
});

export default QuickActions;
