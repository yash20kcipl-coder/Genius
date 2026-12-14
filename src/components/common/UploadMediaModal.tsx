import { AppText } from './AppText';
import { AppModal } from './AppModal';
import React, { useState } from 'react';
import { UploadFile } from '../../types';
import { PermissionModal } from './Permissions';
import { showToast } from '../../store/actions/toast';
import * as ImagePicker from 'react-native-image-picker';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { AppPermissionType } from './Permissions/permissionsConfig';
import { Colors, Fonts, FontSizes, Radius, Spacing } from '../../theme';
import { Camera, ChevronRight, FileText, Video } from 'lucide-react-native';
import { errorCodes, isErrorWithCode, pick, types } from '@react-native-documents/picker';

export interface UploadMediaModalProps {
  title?: string;
  visible: boolean;
  subtitle?: string;
  onClose: () => void;
  onTakePhoto?: () => void;
  onRecordVideo?: () => void;
  onUploadDocument?: () => void;
  onFilesSelected?: (files: UploadFile[]) => void | Promise<void>;
}

interface MediaOptionItem {
  key: string;
  title: string;
  iconBg: string;
  iconBorder: string;
  description: string;
  onPress?: () => void;
  icon: React.ReactNode;
  permissionType?: AppPermissionType;
}

/**
 * Bottom-aligned action sheet modal for uploading documents, taking a photo, or recording a video.
 */
export const UploadMediaModal: React.FC<UploadMediaModalProps> = ({
  visible,
  onClose,
  title = 'Upload Media & Documents',
  subtitle = 'Choose how you want to attach files to this survey',
  onFilesSelected,
  onUploadDocument,
  onTakePhoto,
  onRecordVideo,
}) => {
  const [pendingAction, setPendingAction] = useState<{
    type: AppPermissionType;
    action: () => void;
  } | null>(null);

  const handlePickDocuments = async () => {
    try {
      const res = await pick({
        type: [types.allFiles],
        allowMultiSelection: true,
      });

      const files: UploadFile[] = res.map((file) => ({
        uri: file.uri,
        name: file.name || `doc_${Date.now()}`,
        type: file.type || 'application/octet-stream',
      }));

      if (files.length > 0) {
        await onFilesSelected?.(files);
      }
    } catch (err: any) {
      if (!(isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED)) {
        showToast('Error', 'Unable to pick document. Please try again.', 'error');
      }
    }
  };

  const handleLaunchCamera = async (mode: 'photo' | 'video') => {
    try {
      const isVideo = mode === 'video';
      const options: ImagePicker.CameraOptions = {
        quality: 0.8,
        saveToPhotos: false,
        mediaType: isVideo ? 'video' : 'photo',
      };

      const result = await ImagePicker.launchCamera(options);

      if (result.didCancel) {
        return;
      }

      if (result.assets && result.assets.length > 0) {
        const files: UploadFile[] = [];
        for (const asset of result.assets) {
          if (!asset.uri) {
            continue;
          }
          console.log('Asset:', JSON.stringify(asset));
          const defaultType = isVideo ? 'video/mp4' : 'image/jpeg';
          const defaultName = isVideo ? `capture_${Date.now()}.mp4` : `capture_${Date.now()}.jpg`;

          files.push({
            uri: asset.uri,
            name: asset.fileName || defaultName,
            type: asset.type || defaultType,
          });
        }

        if (files.length > 0) {
          await onFilesSelected?.(files);
        }
      }
    } catch {
      showToast('Camera Error', 'Unable to capture media. Please try again.', 'error');
    }
  };

  const resolvedUploadDocument = onUploadDocument ?? (onFilesSelected ? handlePickDocuments : undefined);
  const resolvedTakePhoto = onTakePhoto ?? (onFilesSelected ? () => handleLaunchCamera('photo') : undefined);
  const resolvedRecordVideo = onRecordVideo ?? (onFilesSelected ? () => handleLaunchCamera('video') : undefined);

  const allOptions: MediaOptionItem[] = [
    {
      key: 'document',
      title: 'Upload Documents',
      description: 'Browse PDF, Excel, Word, or image files',
      icon: <FileText size={20} color={Colors.primary} strokeWidth={2.2} />,
      iconBg: '#EFF6FF',
      iconBorder: '#DBEAFE',
      onPress: resolvedUploadDocument,
    },
    {
      key: 'photo',
      title: 'Take Photo',
      description: 'Capture a photo directly with camera',
      icon: <Camera size={20} color="#16A34A" strokeWidth={2.2} />,
      iconBg: '#ECFDF5',
      iconBorder: '#D1FAE5',
      permissionType: 'camera',
      onPress: resolvedTakePhoto,
    },
    {
      key: 'video',
      title: 'Record Video',
      description: 'Record a video clip for inspection',
      icon: <Video size={20} color="#EA580C" strokeWidth={2.2} />,
      iconBg: '#FFF7ED',
      iconBorder: '#FFEDD5',
      permissionType: 'call',
      onPress: resolvedRecordVideo,
    },
  ];
  const options = allOptions.filter((item) => Boolean(item.onPress));

  const handleSelect = (item: MediaOptionItem) => {
    if (!item.onPress) {
      onClose();
      return;
    }
    if (item.permissionType) {
      setPendingAction({ type: item.permissionType, action: item.onPress });
      return;
    }
    onClose();
    item.onPress();
  };

  return (
    <AppModal
      type="bottom"
      title={title}
      visible={visible}
      onClose={onClose}
    // subtitle={subtitle}
    >
      <View style={styles.list}>
        {options.map((item) => (
          <TouchableOpacity
            key={item.key}
            activeOpacity={0.75}
            style={styles.optionCard}
            onPress={() => handleSelect(item)}
          >
            <View
              style={[
                styles.iconBadge,
                { backgroundColor: item.iconBg, borderColor: item.iconBorder },
              ]}
            >
              {item.icon}
            </View>

            <View style={styles.textWrap}>
              <AppText style={styles.optionTitle}>{item.title}</AppText>
              <AppText style={styles.optionDesc}>{item.description}</AppText>
            </View>

            <View style={styles.chevronWrap}>
              <ChevronRight size={18} color="#94A3B8" strokeWidth={2.2} />
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {pendingAction ? (
        <PermissionModal
          type={pendingAction.type}
          onCheck={(granted) => {
            const action = pendingAction.action;
            setPendingAction(null);
            onClose();
            if (granted) {
              action();
            }
          }}
          onClose={() => {
            setPendingAction(null);
            onClose();
          }}
        />
      ) : null}
    </AppModal>
  );
};

const styles = StyleSheet.create({
  list: {
    gap: Spacing.sm,
  },
  optionCard: {
    gap: Spacing.md,
    borderWidth: 0.5,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.lg,
    borderColor: Colors.border,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.surfaceSecondary,
  },
  iconBadge: {
    width: 44,
    height: 44,
    borderWidth: .5,
    alignItems: 'center',
    borderRadius: Radius.lg,
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
  },
  optionTitle: {
    color: Colors.text,
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
  },
  optionDesc: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.regular,
    color: Colors.textSecondary,
  },
  chevronWrap: {
    width: 28,
    height: 28,
    borderRadius: Radius.full,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtn: {
    marginTop: Spacing.md,
    paddingVertical: 13,
    borderRadius: Radius.md,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.semiBold,
    color: '#475569',
  },
});

export default UploadMediaModal;
