import React from 'react';
import { View, TouchableOpacity, Modal } from 'react-native';
import dayjs from 'dayjs';
import { X } from 'lucide-react-native';
import { styles } from '../styles';
import { AppText } from '../../../components/common';

interface Props {
  visible: boolean;
  selectedDate: string;
  onClose: () => void;
  onSelectDate: (targetDate: string) => void;
}

export const DatePickerModal: React.FC<Props> = ({
  visible,
  selectedDate,
  onClose,
  onSelectDate,
}) => {
  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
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
          <View style={styles.modalHeader}>
            <View>
              <AppText style={styles.modalTitle}>Select Target Date</AppText>
              <AppText style={styles.modalSubtitle}>
                Choose a date from the upcoming window
              </AppText>
            </View>
            <TouchableOpacity
              style={styles.modalCloseBtn}
              onPress={onClose}
            >
              <X size={18} color="#64748B" strokeWidth={2.3} />
            </TouchableOpacity>
          </View>

          <View style={styles.dateChoicesGrid}>
            {[1, 2, 3, 4, 5, 7, 10, 14].map((offset) => {
              const target = dayjs().add(offset, 'day').format('YYYY-MM-DD');
              const isSelected = selectedDate === target;

              return (
                <TouchableOpacity
                  key={offset}
                  style={[
                    styles.modalDateItem,
                    isSelected && styles.modalDateItemSelected,
                  ]}
                  onPress={() => onSelectDate(target)}
                  activeOpacity={0.7}
                >
                  <AppText
                    style={[
                      styles.modalDateItemDay,
                      isSelected && styles.modalDateItemTextSelected,
                    ]}
                  >
                    {dayjs(target).format('ddd')}
                  </AppText>
                  <AppText
                    style={[
                      styles.modalDateItemDate,
                      isSelected && styles.modalDateItemTextSelected,
                    ]}
                  >
                    {dayjs(target).format('D MMM')}
                  </AppText>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
};
