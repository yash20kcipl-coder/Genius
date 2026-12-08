import React from 'react';
import { View, TouchableOpacity, Modal } from 'react-native';
import { X, Check } from 'lucide-react-native';
import { VisitStatus } from '../../../types/schedule';
import { getStatusDotColor } from '../../Schedule/styles';
import { styles } from '../styles';
import { AppText } from '../../../components/common';

export interface StatusOption {
  status: VisitStatus;
  label: string;
  description: string;
}

export const STATUS_OPTIONS: StatusOption[] = [
  {
    status: 'on_time',
    label: 'On Time',
    description: 'Survey is proceeding according to schedule',
  },
  {
    status: 'at_risk',
    label: 'At Risk',
    description: 'Potential delay or approaching SLA limit',
  },
  {
    status: 'completed',
    label: 'Completed',
    description: 'On-site survey and inspection finalized',
  },
];

interface Props {
  visible: boolean;
  currentStatus: VisitStatus;
  onClose: () => void;
  onSelectStatus: (newStatus: VisitStatus) => void;
}

export const StatusSelectionModal: React.FC<Props> = ({
  visible,
  currentStatus,
  onClose,
  onSelectStatus,
}) => {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.modalOverlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <View
          style={styles.modalContent}
          onStartShouldSetResponder={() => true}
        >
          {/* Header */}
          <View style={styles.modalHeader}>
            <View>
              <AppText style={styles.modalTitle}>Update Visit Status</AppText>
              <AppText style={styles.modalSubtitle}>
                Sync real-time progress with dispatch admin
              </AppText>
            </View>
            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <X size={16} color="#64748B" strokeWidth={2.4} />
            </TouchableOpacity>
          </View>

          {/* Options List */}
          <View style={styles.statusOptionsList}>
            {STATUS_OPTIONS.map((opt) => {
              const isSelected = currentStatus === opt.status;
              const dotColor = getStatusDotColor(opt.status);

              return (
                <TouchableOpacity
                  key={opt.status}
                  style={[
                    styles.statusOptionItem,
                    isSelected && styles.statusOptionItemSelected,
                  ]}
                  onPress={() => onSelectStatus(opt.status)}
                  activeOpacity={0.7}
                >
                  <View style={styles.statusOptionLeft}>
                    <View style={[styles.statusOptionDot, { backgroundColor: dotColor }]} />
                    <View>
                      <AppText style={styles.statusOptionLabel}>{opt.label}</AppText>
                      <AppText style={styles.statusOptionDesc}>{opt.description}</AppText>
                    </View>
                  </View>

                  {isSelected && (
                    <View style={styles.checkCircle}>
                      <Check size={12} color="#FFFFFF" strokeWidth={3} />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};
