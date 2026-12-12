import React from 'react';
import { View, TouchableOpacity, Modal, StyleSheet, Platform } from 'react-native';
import {
  CalendarClock,
  Check,
  Phone,
  Receipt,
  X,
  ChevronRight,
  Sliders,
} from 'lucide-react-native';
import { Colors, Radius, Shadow, Fonts, FontSizes } from '../../../theme';
import { AppText } from '../../../components/common';

interface Props {
  visible: boolean;
  onClose: () => void;
  onProposeDate: () => void;
  onMarkCompleted: () => void;
  onCallInsured: () => void;
  onLogExpense: () => void;
}

export const OptionsMenuModal: React.FC<Props> = ({
  visible,
  onClose,
  onProposeDate,
  onMarkCompleted,
  onCallInsured,
  onLogExpense,
}) => {
  const ACTION_ITEMS = [
    {
      id: 'propose_date',
      title: 'Propose New Date',
      description: 'Reschedule or request alternate inspection window',
      icon: CalendarClock,
      iconColor: '#2563EB',
      iconBg: '#EFF6FF',
      borderColor: '#DBEAFE',
      onPress: () => {
        onClose();
        onProposeDate();
      },
    },
    {
      id: 'mark_completed',
      title: 'Mark as Completed',
      description: 'Finalize survey and lock on-site inspection status',
      icon: Check,
      iconColor: '#16A34A',
      iconBg: '#DCFCE7',
      borderColor: '#BBF7D0',
      onPress: () => {
        onClose();
        onMarkCompleted();
      },
    },
    {
      id: 'call_insured',
      title: 'Call Insured Customer',
      description: 'Direct phone call with primary contact',
      icon: Phone,
      iconColor: '#0284C7',
      iconBg: '#E0F2FE',
      borderColor: '#BAE6FD',
      onPress: () => {
        onClose();
        onCallInsured();
      },
    },
    {
      id: 'log_expense',
      title: 'Log Expense for Visit',
      description: 'Record travel mileage, tolls, fuel, or parking',
      icon: Receipt,
      iconColor: '#EA580C',
      iconBg: '#FFEDD5',
      borderColor: '#FED7AA',
      onPress: () => {
        onClose();
        onLogExpense();
      },
    },
  ];

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View style={styles.sheetContainer} onStartShouldSetResponder={() => true}>
          {/* Drag Handle Indicator */}
          <View style={styles.dragHandle} />

          {/* Sheet Header */}
          <View style={styles.headerRow}>
            <View style={styles.headerTitleGroup}>
              <View style={styles.headerIconBadge}>
                <Sliders size={18} color={Colors.primary} strokeWidth={2.3} />
              </View>
              <View>
                <AppText style={styles.headerTitle}>Appointment Actions</AppText>
                <AppText style={styles.headerSubtitle}>
                  Quick workflow shortcuts for this visit
                </AppText>
              </View>
            </View>

            <TouchableOpacity
              style={styles.closeBtn}
              onPress={onClose}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <X size={16} color="#64748B" strokeWidth={2.4} />
            </TouchableOpacity>
          </View>

          {/* Action Cards List */}
          <View style={styles.actionList}>
            {ACTION_ITEMS.map((item) => {
              const IconComponent = item.icon;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={styles.actionCard}
                  onPress={item.onPress}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.iconBox,
                      {
                        backgroundColor: item.iconBg,
                        borderColor: item.borderColor,
                      },
                    ]}
                  >
                    <IconComponent
                      size={20}
                      color={item.iconColor}
                      strokeWidth={2.3}
                    />
                  </View>

                  <View style={styles.actionTextGroup}>
                    <AppText style={styles.actionTitle}>{item.title}</AppText>
                    <AppText style={styles.actionDesc}>{item.description}</AppText>
                  </View>

                  <ChevronRight size={18} color="#94A3B8" strokeWidth={2.2} />
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Bottom Dismiss Button */}
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={onClose}
            activeOpacity={0.7}
          >
            <AppText style={styles.cancelButtonText}>Dismiss</AppText>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: Platform.select({ ios: 38, android: 24 }),
    ...Shadow.card,
  },
  dragHandle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  headerTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  headerIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#DBEAFE',
  },
  headerTitle: {
    fontSize: FontSizes.base,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
    letterSpacing: -0.2,
  },
  headerSubtitle: {
    fontSize: FontSizes.xs,
    color: '#64748B',
    marginTop: 1,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionList: {
    gap: 10,
    marginBottom: 16,
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTextGroup: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  actionTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  actionDesc: {
    fontSize: FontSizes.xs,
    color: '#64748B',
    marginTop: 2,
    lineHeight: 16,
  },
  cancelButton: {
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cancelButtonText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#475569',
  },
});
