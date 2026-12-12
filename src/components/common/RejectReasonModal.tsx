import React, { useState } from 'react';
import { View, StyleSheet, Modal, TouchableOpacity, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard, Alert } from 'react-native';
import { Colors, Radius, Spacing, Fonts, FontSizes } from '../../theme';
import { AppText } from './AppText';
import { AppTextInput } from './AppTextInput';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => void;
  title?: string;
  description?: string;
}

export default function RejectReasonModal({
  visible,
  onClose,
  onSubmit,
  title = 'Reject Survey',
  description = 'Please enter a reason for rejecting this survey request.',
}: Props) {
  const [reason, setReason] = useState('');
  const isValid = reason.trim().length >= 3;

  const handleSubmit = () => {
    if (!isValid) return;
    onSubmit(reason.trim());
    setReason('');
  };

  const handleClose = () => {
    setReason('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleClose}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.overlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 20}
            style={styles.container}
          >
            <View style={styles.content}>
              <AppText style={styles.title}>{title}</AppText>
              <AppText style={styles.description}>{description}</AppText>

              <AppTextInput
                style={styles.input}
                placeholder="Enter rejection reason..."
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={3}
                value={reason}
                onChangeText={setReason}
              />

              {reason.trim().length > 0 && !isValid && (
                <AppText style={styles.errorText}>
                  Reason must be at least 3 characters (current: {reason.trim().length})
                </AppText>
              )}

              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={handleClose}
                  activeOpacity={0.7}
                >
                  <AppText style={styles.cancelText}>Cancel</AppText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.submitButton,
                    !isValid && styles.submitDisabled,
                  ]}
                  onPress={handleSubmit}
                  disabled={!isValid}
                  activeOpacity={0.7}
                >
                  <AppText style={styles.submitText}>Submit</AppText>
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  container: {
    width: '100%',
    maxWidth: 360,
  },
  content: {
    backgroundColor: '#FFFFFF',
    borderRadius: Radius.lg || 12,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  title: {
    fontSize: FontSizes.lg,
    fontFamily: Fonts.bold,
    color: '#1F2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  description: {
    fontSize: FontSizes.md,
    color: '#4B5563',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: Radius.md || 8,
    padding: 12,
    fontSize: FontSizes.md,
    color: '#1F2937',
    height: 80,
    textAlignVertical: 'top',
    marginBottom: 20,
    backgroundColor: '#F9FAFB',
  },
  errorText: {
    color: '#EF4444',
    fontSize: FontSizes.xs,
    marginTop: -16,
    marginBottom: 16,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  cancelButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    justifyContent: 'center',
  },
  cancelText: {
    color: '#4B5563',
    fontFamily: Fonts.semiBold,
    fontSize: FontSizes.md,
  },
  submitButton: {
    backgroundColor: '#EF4444',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 6,
    justifyContent: 'center',
  },
  submitDisabled: {
    backgroundColor: '#FCA5A5',
  },
  submitText: {
    color: '#FFFFFF',
    fontFamily: Fonts.semiBold,
    fontSize: FontSizes.md,
  },
});
