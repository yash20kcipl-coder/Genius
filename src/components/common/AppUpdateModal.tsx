import {
  Modal,
  View,
  Image,
  TouchableOpacity,
  Linking,
  StyleSheet,
} from 'react-native';
import React from 'react';
import AppText from './AppText';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { Colors, Fonts, FontSizes } from '../../theme';

export interface AppUpdateModalProps {
  buttonText?: string;
}

export const AppUpdateModal: React.FC<AppUpdateModalProps> = ({
  buttonText = 'Update App',
}) => {
  const { updateState } = useSelector((state: RootState) => state.auth);

  return (
    <Modal visible={updateState?.status === false} transparent>
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <View style={styles.imageWrapper}>
            <Image
              source={require('../../assets/image/rocket.png')}
              style={styles.rocketImage}
              resizeMode="contain"
            />
          </View>
          <AppText style={styles.modalTitle}>{updateState?.title || 'App Update Required!'}</AppText>
          <AppText style={styles.modalDescription}>{updateState?.message || "We have added new features and fix some bugs to make your experience seamless."}</AppText>
          <TouchableOpacity
            style={styles.updateButton}
            activeOpacity={0.85}
            onPress={() => {
              Linking.openURL(updateState?.data).catch((err) =>
                console.error('Failed to open update URL:', err)
              );
            }}
          >
            <AppText style={styles.updateButtonText}>{buttonText}</AppText>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(240, 244, 255, 0.92)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    width: '100%',
    maxWidth: 320,
    paddingHorizontal: 24,
    paddingBottom: 32,
    paddingTop: 80,
    alignItems: 'center',
    position: 'relative',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
  },
  imageWrapper: {
    position: 'absolute',
    top: -70,
    width: 170,
    height: 170,
    justifyContent: 'center',
    alignItems: 'center',
  },
  rocketImage: {
    width: '100%',
    height: '100%',
    transform: [
      { rotate: '30deg' },
      { scaleX: -1 },
    ],
  },
  modalTitle: {
    fontSize: FontSizes.xl,
    fontFamily: Fonts.extraBold,
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 8,
  },
  modalDescription: {
    fontSize: FontSizes.sm,
    color: '#4B5563',
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 24,
    paddingHorizontal: 8,
  },
  updateButton: {
    backgroundColor: Colors.primary,
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 40,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 8,
    width: '90%',
  },
  updateButtonText: {
    color: '#FFFFFF',
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
  },
});

export default AppUpdateModal;
