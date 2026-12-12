import React, { useState, useRef } from 'react';
import * as ImagePicker from 'react-native-image-picker';
import { pick, types, isErrorWithCode, errorCodes } from '@react-native-documents/picker';
import { View, StyleSheet, ScrollView, TouchableOpacity, Modal, Animated, Image, Linking, PermissionsAndroid, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Circle } from 'react-native-svg';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList, UploadFile } from '../../types';
import { Colors, Spacing, Radius, Shadow, Fonts, FontSizes } from '../../theme';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/store';
import { addMockDocumentAction } from '../../store/actions/mockSurveyor';
import { showToast } from '../../store/actions/toast';
import { formatUploadedDate } from '../../services/fileViewerService';
import { Header } from '../../components/common/Header';
import { SafeView } from '../../components/common/SafeView';
import { AppText, AppTextInput, ConfirmationModal } from '../../components/common';

type Props = NativeStackScreenProps<RootStackParamList, 'CaptureMediaMock'>;

// Vector Icons identical to CaptureMediaScreen
const CameraIcon = ({ color = '#FFFFFF', size = 20 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <Circle cx="12" cy="13" r="4" />
  </Svg>
);

const PlusIcon = ({ color = '#FFFFFF', size = 14 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M12 5v14M5 12h14" />
  </Svg>
);

const CloseIcon = ({ color = '#6B7280', size = 12 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M18 6L6 18M6 6l12 12" />
  </Svg>
);

const PlayIcon = ({ color = '#FFFFFF', size = 16 }: { color?: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <Path d="M5 3l14 9-14 9V3z" fill={color} />
  </Svg>
);

interface UploadProgressModalProps {
  visible: boolean;
  progress: number;
  uploadStatus: string;
  onCancel: () => void;
}

function UploadProgressModal({
  visible,
  progress,
  uploadStatus,
  onCancel,
}: UploadProgressModalProps) {
  const progressAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (visible) {
      Animated.timing(progressAnim, {
        toValue: progress / 100,
        duration: 300,
        useNativeDriver: false,
      }).start();
    }
  }, [progress, visible]);

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalCard}>
          <View style={styles.modalHeader}>
            <View>
              <AppText style={styles.modalTitle}>{uploadStatus}</AppText>
              <AppText style={styles.modalSubtitle}>{progress}% completed</AppText>
            </View>
            <TouchableOpacity onPress={onCancel} style={styles.cancelBtn} activeOpacity={0.7}>
              <CloseIcon color="#FF4D4D" size={14} />
            </TouchableOpacity>
          </View>
          <View style={styles.progressTrack}>
            <Animated.View
              style={[
                styles.progressBar,
                {
                  width: progressAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '100%'],
                  }),
                },
              ]}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

export default function CaptureMediaMockScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const grNo = route.params?.grNo || 'GR-2025-0814-992';

  const dispatch = useDispatch<AppDispatch>();
  const documents = useSelector((state: RootState) => state.mockSurveyor.documents);
  const [cameraChoiceVisible, setCameraChoiceVisible] = useState(false);

  // Initial files loaded from mock store for Survey #101
  const survey101Docs = documents
    .filter((d) => d.surveyId === 101)
    .map((d) => ({
      uri: d.uri,
      name: d.name,
      type: d.type === 'video' ? 'video/mp4' : d.type === 'pdf' ? 'application/pdf' : 'image/jpeg',
      documentId: d.documentId,
      date: d.uploadedDateTime,
      status: d.status,
    }));

  const [uploadedFiles, setUploadedFiles] = useState<
    (UploadFile & { documentId?: number; date?: string; status?: string })[]
  >(survey101Docs);

  const [remark, setRemark] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('Uploading...');
  const [submitting, setSubmitting] = useState(false);
  const [activePreviewFile, setActivePreviewFile] = useState<UploadFile | null>(null);

  // Sync state if documents store updates
  React.useEffect(() => {
    const current = documents
      .filter((d) => d.surveyId === 101)
      .map((d) => ({
        uri: d.uri,
        name: d.name,
        type: d.type === 'video' ? 'video/mp4' : d.type === 'pdf' ? 'application/pdf' : 'image/jpeg',
        documentId: d.documentId,
        date: d.uploadedDateTime,
        status: d.status,
      }));
    setUploadedFiles(current);
  }, [documents]);

  // Upload simulation that adds to both local state and useMockSurveyorStore
  const uploadFileImmediately = async (file: UploadFile) => {
    setUploading(true);
    setUploadProgress(0);
    setUploadStatus(`Uploading ${file.name}...`);

    setTimeout(() => {
      setUploadProgress(40);
      setUploadStatus('Saving file...');
    }, 300);

    setTimeout(() => {
      setUploadProgress(80);
      setUploadStatus('Linking document to JIR...');
    }, 600);

    setTimeout(() => {
      setUploadProgress(100);

      // Determine mock document type
      const lowerName = file.name.toLowerCase();
      let docType: 'image' | 'pdf' | 'video' | 'excel' = 'image';
      if (lowerName.endsWith('.pdf')) docType = 'pdf';
      else if (lowerName.endsWith('.mp4') || lowerName.endsWith('.mov')) docType = 'video';
      else if (lowerName.endsWith('.xls') || lowerName.endsWith('.xlsx')) docType = 'excel';

      // 1. Add to shared mockSurveyorStore so it shows up at SurveyorDetailMockScreen
      const newDoc = dispatch(
        addMockDocumentAction({
          surveyId: 101,
          name: file.name,
          type: docType,
          size: '2.1 MB',
          uri: file.uri,
          uploadedDateTime: new Date().toISOString(),
          status: 'Approved',
        })
      ).payload;

      // 2. Add to local state
      const newLocalFile = {
        uri: file.uri,
        name: file.name,
        type: file.type,
        documentId: newDoc.documentId,
        date: newDoc.uploadedDateTime,
        status: 'Approved',
      };
      setUploadedFiles((prev) => [newLocalFile, ...prev]);

      setUploading(false);
      showToast(`"${file.name}" uploaded successfully!`);
    }, 900);
  };

  const handleSelectDocument = async () => {
    try {
      const res = await pick({
        type: [types.allFiles],
        allowMultiSelection: true,
      });

      for (const file of res) {
        const uploadFile: UploadFile = {
          uri: file.uri,
          name: file.name || `doc_${Date.now()}`,
          type: file.type || 'application/octet-stream',
        };
        await uploadFileImmediately(uploadFile);
      }
    } catch (err: any) {
      if (!(isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED)) {
        // Fallback demo mock file
        const timestamp = Date.now().toString().slice(-4);
        const sampleFile: UploadFile = {
          uri: 'mock://insurance_policy_verified.pdf',
          name: `Policy_Cover_Note_${timestamp}.pdf`,
          type: 'application/pdf',
        };
        await uploadFileImmediately(sampleFile);
      }
    }
  };

  const launchCameraWithMode = async (mode: 'photo' | 'video') => {
    try {
      const isVideo = mode === 'video';
      const options: ImagePicker.CameraOptions = {
        mediaType: isVideo ? 'video' : 'photo',
        quality: 0.8,
        saveToPhotos: false,
      };

      const result = await ImagePicker.launchCamera(options);

      if (result.didCancel) return;

      if (result.assets && result.assets.length > 0) {
        for (const asset of result.assets) {
          const isVideoAsset =
            mode === 'video' ||
            (asset.type && asset.type.startsWith('video/')) ||
            (asset.fileName && /\.(mp4|mov|avi|3gp|mkv)$/i.test(asset.fileName)) ||
            (asset.uri && /\.(mp4|mov|avi|3gp|mkv)$/i.test(asset.uri));
          const defaultName = isVideoAsset
            ? `capture_${Date.now()}.mp4`
            : `capture_${Date.now()}.jpg`;
          const defaultType = isVideoAsset ? 'video/mp4' : 'image/jpeg';

          const uploadFile: UploadFile = {
            uri: asset.uri || 'https://images.unsplash.com/photo-1590362891991-f776e747a588?w=800',
            name: asset.fileName || defaultName,
            type: asset.type || defaultType,
          };
          await uploadFileImmediately(uploadFile);
        }
      }
    } catch {
      // Fallback demo image
      const timestamp = Date.now().toString().slice(-4);
      const isVid = mode === 'video';
      const mockSample: UploadFile = {
        uri: isVid
          ? 'https://www.w3schools.com/html/mov_bbb.mp4'
          : 'https://images.unsplash.com/photo-1619642751034-765dfdf7c58e?w=800',
        name: isVid ? `Site_Video_Walkthrough_${timestamp}.mp4` : `Front_Damage_Shot_${timestamp}.jpg`,
        type: isVid ? 'video/mp4' : 'image/jpeg',
      };
      await uploadFileImmediately(mockSample);
    }
  };

  const handleCameraCapture = async () => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.CAMERA,
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        ]);
        const cameraGranted = granted[PermissionsAndroid.PERMISSIONS.CAMERA] === PermissionsAndroid.RESULTS.GRANTED;

        if (!cameraGranted) {
          // If denied on emulator, simulate sample photo directly
          const timestamp = Date.now().toString().slice(-4);
          const sampleFile: UploadFile = {
            uri: 'https://images.unsplash.com/photo-1590362891991-f776e747a588?w=800',
            name: `Field_Damage_Photo_${timestamp}.jpg`,
            type: 'image/jpeg',
          };
          await uploadFileImmediately(sampleFile);
          return;
        }
      }

      setCameraChoiceVisible(true);
    } catch (err) {
      console.error('Camera error:', err);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);

    setTimeout(() => {
      setSubmitting(false);
      showToast(
        'Success',
        'Report submitted successfully! The newly attached files are linked to the claim survey.',
        'success'
      );
      navigation.navigate('SurveyorDetailMock', { grNo });
    }, 700);
  };

  return (
    <SafeView hideTop style={styles.safeArea}>
      {/* Header */}
      <Header
        statusBarHidden
        title={`GR No. ${grNo}`}
        onBack={() => navigation.goBack()}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Upload Document Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <AppText style={styles.sectionTitle}>Upload Document</AppText>
            <TouchableOpacity
              style={styles.cameraIconBtn}
              onPress={handleCameraCapture}
              activeOpacity={0.8}
            >
              <CameraIcon color={Colors.white} size={20} />
            </TouchableOpacity>
          </View>

          <View style={styles.filePickerRow}>
            <TouchableOpacity
              style={styles.filePickerInput}
              onPress={handleSelectDocument}
              activeOpacity={0.7}
            >
              <AppText style={styles.filePickerPlaceholder}>Browse Files</AppText>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.selectBtn}
              onPress={handleSelectDocument}
              activeOpacity={0.8}
            >
              <PlusIcon color={Colors.white} size={12} />
              <AppText style={styles.selectBtnText}>Select</AppText>
            </TouchableOpacity>
          </View>

          {uploadedFiles.length > 0 && (
            <View style={styles.tableContainer}>
              <View style={styles.tableHeader}>
                <AppText style={[styles.headerCell, { flex: 3 }]}>Document Name</AppText>
                <AppText style={[styles.headerCell, { flex: 2, textAlign: 'center' }]}>Uploaded Date</AppText>
                <AppText style={[styles.headerCell, { flex: 1.5, textAlign: 'right' }]}>Document Status</AppText>
              </View>
              {uploadedFiles.map((file, index) => {
                const isPdf = file.name.toLowerCase().endsWith('.pdf');
                const isVideo = file.name.toLowerCase().endsWith('.mp4') || file.name.toLowerCase().endsWith('.mov');
                const isImage =
                  file.name.toLowerCase().endsWith('.png') ||
                  file.name.toLowerCase().endsWith('.jpg') ||
                  file.name.toLowerCase().endsWith('.jpeg') ||
                  file.name.toLowerCase().endsWith('.webp') ||
                  file.name.toLowerCase().endsWith('.gif');
                const isExcel = file.name.toLowerCase().endsWith('.xls') || file.name.toLowerCase().endsWith('.xlsx');

                const statusName = file.status || 'Approved';
                const isApproved = statusName.toLowerCase() === 'approved';
                const statusColor = isApproved ? '#10B981' : '#F59E0B';
                const statusBg = isApproved ? '#ECFDF5' : '#FEF3C7';

                return (
                  <TouchableOpacity
                    key={`${file.documentId || index}-${index}`}
                    style={styles.tableRow}
                    onPress={() => setActivePreviewFile(file)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.rowCell, { flex: 3, flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
                      <View style={styles.miniThumbnail}>
                        {isImage ? (
                          file.uri.startsWith('mock://') ? (
                            <View style={[styles.miniThumbnailImg, { backgroundColor: '#D1D5DB' }]} />
                          ) : (
                            <Image source={{ uri: file.uri }} style={styles.miniThumbnailImg} />
                          )
                        ) : isPdf ? (
                          <View style={[styles.miniThumbnailImg, { backgroundColor: '#FEE2E2', justifyContent: 'center', alignItems: 'center' }]}>
                            <AppText style={{ color: '#EF4444', fontSize: FontSizes.s9, fontFamily: Fonts.bold }}>PDF</AppText>
                          </View>
                        ) : isVideo ? (
                          <View style={[styles.miniThumbnailImg, { backgroundColor: '#E5E7EB', justifyContent: 'center', alignItems: 'center' }]}>
                            <AppText style={{ color: '#4B5563', fontSize: FontSizes.s9, fontFamily: Fonts.bold }}>VID</AppText>
                          </View>
                        ) : isExcel ? (
                          <View style={[styles.miniThumbnailImg, { backgroundColor: '#D1FAE5', justifyContent: 'center', alignItems: 'center' }]}>
                            <AppText style={{ color: '#10B981', fontSize: FontSizes.s9, fontFamily: Fonts.bold }}>XLS</AppText>
                          </View>
                        ) : (
                          <View style={[styles.miniThumbnailImg, { backgroundColor: '#E0F2FE', justifyContent: 'center', alignItems: 'center' }]}>
                            <AppText style={{ color: '#0284C7', fontSize: FontSizes.s9, fontFamily: Fonts.bold }}>DOC</AppText>
                          </View>
                        )}
                      </View>
                      <AppText style={styles.fileNameText} numberOfLines={2}>
                        {file.name}
                      </AppText>
                    </View>

                    <View style={[styles.rowCell, { flex: 2, justifyContent: 'center', alignItems: 'center' }]}>
                      <AppText style={styles.dateText}>{formatUploadedDate(file.date)}</AppText>
                    </View>

                    <View style={[styles.rowCell, { flex: 1.5, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center' }]}>
                      <View style={[styles.statusBadge, { backgroundColor: statusBg, borderColor: statusColor }]}>
                        <AppText style={[styles.statusText, { color: statusColor }]}>{statusName}</AppText>
                      </View>
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        {/* Remark */}
        <View style={styles.section}>
          <AppText style={styles.sectionTitle}>Remark</AppText>
          <AppTextInput
            style={styles.remarkInput}
            placeholder="Write Remarks"
            placeholderTextColor="#9CA3AF"
            multiline
            numberOfLines={5}
            value={remark}
            onChangeText={setRemark}
            textAlignVertical="top"
          />
        </View>
      </ScrollView>

      {/* Submit Button */}
      <View
        style={[
          styles.bottomContainer,
          { paddingBottom: insets.bottom > 0 ? insets.bottom + 8 : 16 },
        ]}
      >
        <TouchableOpacity
          style={[styles.submitButton, submitting && { opacity: 0.6 }]}
          onPress={handleSubmit}
          activeOpacity={0.85}
          disabled={submitting}
        >
          <AppText style={styles.submitButtonText}>
            {submitting ? 'loading...' : 'Complete Survey'}
          </AppText>
        </TouchableOpacity>
      </View>

      {/* Upload Progress Modal */}
      <UploadProgressModal
        visible={uploading}
        progress={uploadProgress}
        uploadStatus={uploadStatus}
        onCancel={() => setUploading(false)}
      />

      {/* In-App Preview Modal */}
      <Modal
        visible={activePreviewFile !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setActivePreviewFile(null)}
      >
        <View style={styles.previewOverlay}>
          <View style={styles.previewContainer}>
            <View style={styles.previewHeader}>
              <AppText style={styles.previewTitle} numberOfLines={1}>
                {activePreviewFile?.name || 'File Preview'}
              </AppText>
              <TouchableOpacity
                onPress={() => setActivePreviewFile(null)}
                style={styles.previewCloseBtn}
                activeOpacity={0.7}
              >
                <CloseIcon color="#374151" size={16} />
              </TouchableOpacity>
            </View>

            <View style={styles.previewBody}>
              {activePreviewFile ? (() => {
                const name = activePreviewFile.name.toLowerCase();
                const isPdf = name.endsWith('.pdf');
                const isImage =
                  name.endsWith('.png') ||
                  name.endsWith('.jpg') ||
                  name.endsWith('.jpeg') ||
                  name.endsWith('.webp') ||
                  name.endsWith('.gif');

                if (isPdf) {
                  return (
                    <View style={styles.pdfPreviewContainer}>
                      <Svg width={80} height={80} viewBox="0 0 24 24" fill="none">
                        <Path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#EF4444" />
                        <Path d="M15 2v5h5z" fill="#FCA5A5" />
                      </Svg>
                      <AppText style={styles.pdfPreviewText}>PDF Document</AppText>
                      <AppText style={styles.pdfPreviewSub}>{activePreviewFile.name}</AppText>
                      <TouchableOpacity
                        style={styles.openExternalBtn}
                        onPress={() => {
                          if (activePreviewFile.uri && !activePreviewFile.uri.startsWith('mock://')) {
                            Linking.openURL(activePreviewFile.uri).catch(() => {});
                          } else {
                            showToast('Mock Document', 'This is a sample mock PDF document.', 'info');
                          }
                        }}
                      >
                        <AppText style={styles.openExternalText}>Open in System Viewer</AppText>
                      </TouchableOpacity>
                    </View>
                  );
                } else if (isImage) {
                  return activePreviewFile.uri.startsWith('mock://') ? (
                    <View style={[styles.previewImg, { backgroundColor: '#D1D5DB', justifyContent: 'center', alignItems: 'center' }]}>
                      <AppText style={{ color: '#4B5563' }}>Mock File Preview</AppText>
                    </View>
                  ) : (
                    <Image
                      source={{ uri: activePreviewFile.uri }}
                      style={styles.previewImg}
                      resizeMode="contain"
                    />
                  );
                } else {
                  const ext = name.split('.').pop()?.toUpperCase() || 'DOC';
                  return (
                    <View style={styles.pdfPreviewContainer}>
                      <Svg width={80} height={80} viewBox="0 0 24 24" fill="none">
                        <Path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#0284C7" />
                        <Path d="M15 2v5h5z" fill="#7DD3FC" />
                      </Svg>
                      <AppText style={[styles.pdfPreviewText, { color: '#0284C7' }]}>{ext} Document</AppText>
                      <AppText style={styles.pdfPreviewSub}>{activePreviewFile.name}</AppText>
                      <TouchableOpacity
                        style={[styles.openExternalBtn, { backgroundColor: '#0284C7' }]}
                        onPress={() => {
                          if (activePreviewFile.uri && !activePreviewFile.uri.startsWith('mock://')) {
                            Linking.openURL(activePreviewFile.uri).catch(() => {});
                          } else {
                            showToast('Mock Document', `This is a sample mock ${ext} file.`, 'info');
                          }
                        }}
                      >
                        <AppText style={styles.openExternalText}>Open in System Viewer</AppText>
                      </TouchableOpacity>
                    </View>
                  );
                }
              })() : null}
            </View>
          </View>
        </View>
      </Modal>

      <ConfirmationModal
        visible={cameraChoiceVisible}
        title="Capture Media"
        message="Would you like to take a photo or record a video?"
        confirmText="Take Photo"
        secondaryActionText="Record Video"
        cancelText="Cancel"
        onConfirm={() => {
          setCameraChoiceVisible(false);
          launchCameraWithMode('photo');
        }}
        onSecondaryActionPress={() => {
          setCameraChoiceVisible(false);
          launchCameraWithMode('video');
        }}
        onClose={() => setCameraChoiceVisible(false)}
      />
    </SafeView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#EEF2F6' },
  scroll: { flex: 1 },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 100,
    gap: 12,
  },
  section: {
    backgroundColor: Colors.white,
    borderRadius: 10,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#1F2937',
    marginBottom: 4,
  },
  cameraIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#0059DF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  filePickerRow: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  filePickerInput: {
    flex: 1,
    height: 44,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 5,
    paddingHorizontal: 12,
    justifyContent: 'center',
    backgroundColor: Colors.white,
  },
  filePickerPlaceholder: {
    fontSize: FontSizes.md,
    color: '#9CA3AF',
  },
  selectBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0059DF',
    paddingHorizontal: 16,
    height: 44,
    borderRadius: 5,
    gap: 6,
  },
  selectBtnText: { color: Colors.white, fontSize: FontSizes.md, fontFamily: Fonts.semiBold },
  remarkInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 5,
    padding: Spacing.md,
    height: 110,
    fontSize: FontSizes.md,
    color: '#1F2937',
    backgroundColor: Colors.white,
    marginTop: 8,
  },
  bottomContainer: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: 24,
    paddingTop: 12,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  submitButton: {
    backgroundColor: '#10B981',
    height: 48,
    borderRadius: 5,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  submitButtonText: {
    color: Colors.white,
    fontSize: FontSizes.sm,
    fontFamily: Fonts.semiBold,
  },
  // Table
  tableContainer: {
    marginTop: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
    overflow: 'hidden',
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#F3F4F6',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  headerCell: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: '#374151',
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    paddingVertical: 12,
    paddingHorizontal: 12,
    alignItems: 'center',
    backgroundColor: Colors.white,
  },
  rowCell: {
    justifyContent: 'center',
  },
  miniThumbnail: {
    width: 32,
    height: 32,
    borderRadius: 4,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  miniThumbnailImg: {
    width: '100%',
    height: '100%',
  },
  fileNameText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: '#1F2937',
    flex: 1,
  },
  dateText: {
    fontSize: FontSizes.s9,
    color: '#4B5563',
    textAlign: 'center',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    borderWidth: 1,
  },
  statusText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },
  // Upload Progress Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlayDark,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  modalCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    width: '100%',
    ...Shadow.button,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#1F2937',
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: FontSizes.sm,
    color: '#4B5563',
  },
  cancelBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#FF4D4D',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressTrack: {
    height: 8,
    backgroundColor: Colors.background,
    borderRadius: Radius.full,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#0059DF',
    borderRadius: Radius.full,
  },
  // In-App Preview Modal Styles
  previewOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  previewContainer: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    width: '100%',
    maxHeight: '90%',
    overflow: 'hidden',
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  previewTitle: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#1F2937',
    flex: 1,
    marginRight: 12,
  },
  previewCloseBtn: {
    padding: 6,
    borderRadius: 16,
    backgroundColor: '#F3F4F6',
  },
  previewBody: {
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 280,
  },
  previewImg: {
    width: '100%',
    height: 380,
    borderRadius: 8,
  },
  pdfPreviewContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  pdfPreviewText: {
    fontSize: FontSizes.lg,
    fontFamily: Fonts.bold,
    color: '#1F2937',
    marginTop: 16,
  },
  pdfPreviewSub: {
    fontSize: FontSizes.sm,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 12,
  },
  openExternalBtn: {
    marginTop: 24,
    backgroundColor: '#0059DF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
  },
  openExternalText: {
    color: Colors.white,
    fontSize: FontSizes.md,
    fontFamily: Fonts.semiBold,
  },
});
