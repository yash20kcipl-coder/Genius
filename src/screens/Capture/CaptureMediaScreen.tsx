import React, { useState, useRef, useEffect } from 'react';
import * as ImagePicker from 'react-native-image-picker';
import { pick, types, isErrorWithCode, errorCodes } from '@react-native-documents/picker';
import { View, StyleSheet, ScrollView, TouchableOpacity, Modal, Animated, Image, Linking, PermissionsAndroid, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path, Circle } from 'react-native-svg';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList, UploadFile } from '../../types';
import { Colors, Typography, Spacing, Radius, Shadow, Fonts, FontSizes } from '../../theme';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/store';
import { endSurveyActionThunk } from '../../store/actions/assignment';
import { showToast } from '../../store/actions/toast';
import { getBaseUrl } from '../../config/apiConfig';
import {
  saveDocumentAction,
  saveJIRMobileAction,
  getAllClaimJIRDocumentBySurveyIdAction,
} from '../../store/actions/document';
import { viewFileInApp, formatUploadedDate } from '../../services/fileViewerService';
import { enqueueOfflineUpload, processOfflineQueue, getOfflineQueue, checkInternetConnection, saveFilePermanently } from '../../services/offlineSyncService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Header } from '../../components/common/Header';
import { SafeView } from '../../components/common/SafeView';
import { AppText, AppTextInput, ConfirmationModal } from '../../components/common';

type Props = NativeStackScreenProps<RootStackParamList, 'CaptureMedia'>;

// Inline SVGs for vector icons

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
  visible, progress, uploadStatus, onCancel,
}: UploadProgressModalProps) {
  const progressAnim = useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    if (visible) {
      Animated.timing(progressAnim, {
        toValue: progress / 100,
        duration: 400,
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
              <AppText style={styles.modalSubtitle}>
                {progress}% completed
              </AppText>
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

// Generic file preview thumbnail
function FileThumbnail({
  file,
  onRemove,
  onPress,
}: {
  file: UploadFile;
  onRemove: () => void;
  onPress?: (file: UploadFile) => void;
}) {
  const isPdf = file.name.toLowerCase().endsWith('.pdf');
  const isVideo = file.name.toLowerCase().endsWith('.mp4') || file.name.toLowerCase().endsWith('.mov');

  // Supported image formats
  const isImage = file.name.toLowerCase().endsWith('.png') ||
    file.name.toLowerCase().endsWith('.jpg') ||
    file.name.toLowerCase().endsWith('.jpeg') ||
    file.name.toLowerCase().endsWith('.webp') ||
    file.name.toLowerCase().endsWith('.gif');

  const handlePress = () => {
    if (onPress) {
      onPress(file);
    }
  };

  const getExtension = () => {
    const parts = file.name.split('.');
    return parts.length > 1 ? parts[parts.length - 1].toUpperCase() : 'DOC';
  };

  return (
    <View style={styles.thumbnail}>
      <TouchableOpacity
        style={styles.thumbnailInner}
        onPress={handlePress}
        activeOpacity={0.85}
      >
        {isPdf ? (
          <View style={styles.pdfBadgeContainer}>
            <Svg width={32} height={32} viewBox="0 0 24 24" fill="none">
              <Path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#EF4444" />
              <Path d="M15 2v5h5z" fill="#FCA5A5" />
            </Svg>
            <AppText style={styles.pdfLabelText}>PDF</AppText>
          </View>
        ) : isVideo ? (
          <View style={styles.videoContainer}>
            {file.uri.startsWith('mock://') ? (
              <View style={[styles.thumbnailImg, { backgroundColor: '#374151' }]} />
            ) : (
              <Image source={{ uri: file.uri }} style={styles.thumbnailImg} />
            )}
            <View style={styles.videoPlayOverlay}>
              <PlayIcon color="#FFFFFF" size={12} />
            </View>
          </View>
        ) : isImage ? (
          file.uri.startsWith('mock://') ? (
            <View style={[styles.thumbnailImg, { backgroundColor: '#D1D5DB' }]} />
          ) : (
            <Image source={{ uri: file.uri }} style={styles.thumbnailImg} />
          )
        ) : (
          // Generic document view (e.g. .xlsx, .docx, .txt)
          <View style={[styles.pdfBadgeContainer, { backgroundColor: '#E0F2FE' }]}>
            <Svg width={32} height={32} viewBox="0 0 24 24" fill="none">
              <Path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" fill="#0284C7" />
              <Path d="M15 2v5h5z" fill="#7DD3FC" />
            </Svg>
            <AppText style={[styles.pdfLabelText, { color: '#0369A1' }]}>{getExtension()}</AppText>
          </View>
        )}
        <TouchableOpacity style={styles.removeBtn} onPress={onRemove} activeOpacity={0.7}>
          <CloseIcon color="#9CA3AF" size={8} />
        </TouchableOpacity>
      </TouchableOpacity>
      <AppText style={styles.thumbnailLabel} numberOfLines={1}>
        {file.name}
      </AppText>
    </View>
  );
}

// Upload section card
function UploadSection({
  title,
  files,
  onSelect,
  onRemove,
  placeholder,
  hasCameraButton,
}: {
  title: string;
  files: UploadFile[];
  onSelect: () => void;
  onRemove: (index: number) => void;
  placeholder: string;
  hasCameraButton?: boolean;
}) {
  return (
    <View style={styles.section}>
      {hasCameraButton ? (
        // Camera-style header (for photos/videos quick capture)
        <View style={styles.sectionHeaderRow}>
          <AppText style={styles.sectionTitle}>{title}</AppText>
          <TouchableOpacity
            style={styles.cameraIconBtn}
            onPress={onSelect}
            activeOpacity={0.8}
          >
            <CameraIcon color={Colors.white} size={20} />
          </TouchableOpacity>
        </View>
      ) : (
        // File picker style
        <>
          <AppText style={styles.sectionTitle}>{title}</AppText>
          <View style={styles.filePickerRow}>
            <TouchableOpacity
              style={styles.filePickerInput}
              onPress={onSelect}
              activeOpacity={0.7}
            >
              <AppText style={styles.filePickerPlaceholder}>{placeholder}</AppText>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.selectBtn}
              onPress={onSelect}
              activeOpacity={0.8}
            >
              <PlusIcon color={Colors.white} size={12} />
              <AppText style={styles.selectBtnText}>Select</AppText>
            </TouchableOpacity>
          </View>
        </>
      )}

      {files.length > 0 && (
        <View style={styles.thumbnailRow}>
          {files.map((file, index) => (
            <FileThumbnail
              key={index}
              file={file}
              onRemove={() => onRemove(index)}
            />
          ))}
        </View>
      )}
    </View>
  );
}

export default function CaptureMediaScreen({ navigation, route }: Props) {
  const { grNo } = route.params;
  const insets = useSafeAreaInsets();
  const dispatch = useDispatch<AppDispatch>();
  const assignments = useSelector((state: RootState) => state.assignment.assignments);
  const assignment = assignments.find((a) => a.grNo === grNo);

  const [uploadedFiles, setUploadedFiles] = useState<(UploadFile & { documentId?: number; date?: string; status?: string })[]>([]);
  const [remark, setRemark] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('Uploading...');
  const [cameraChoiceVisible, setCameraChoiceVisible] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activePreviewFile, setActivePreviewFile] = useState<UploadFile | null>(null);

  const fetchExistingDocs = async () => {
    if (assignment?.surveyId) {
      const cacheKey = `@cached_jir_docs_${assignment.surveyId}`;
      let serverDocs: any[] = [];

      // 1. Instantly load cache if available
      try {
        const cached = await AsyncStorage.getItem(cacheKey);
        if (cached) {
          serverDocs = JSON.parse(cached);
          setUploadedFiles(serverDocs);
        }
      } catch (cacheErr) {
        console.error('Failed to load cached JIR documents:', cacheErr);
      }

      // 2. Fetch live data if online
      const isOnline = await checkInternetConnection();
      if (isOnline) {
        try {
          const res = await dispatch(getAllClaimJIRDocumentBySurveyIdAction(assignment.surveyId));
          if (res && res.status && Array.isArray(res.data) && res.data[0] && Array.isArray(res.data[0].document)) {
            serverDocs = res.data[0].document
              .filter((doc: any) => {
                const path = doc.documentPath || doc.filePath || '';
                const name = doc.documentName || doc.fileName || '';
                return (
                  path.trim() !== '' &&
                  path !== 'https://geniusclaims.s3.ap-southeast-2.amazonaws.com/' &&
                  name.trim() !== '' &&
                  !path.includes('mock://') &&
                  !path.includes('dummy')
                );
              })
              .map((doc: any) => {
                const rawPath = doc.documentPath || doc.filePath || '';
                const fullUri = rawPath.startsWith('http')
                  ? rawPath
                  : `${getBaseUrl()}${rawPath.startsWith('/') ? rawPath.slice(1) : rawPath}`;

                return {
                  uri: fullUri,
                  name: doc.documentName || doc.fileName || 'document',
                  type: doc.documentType || doc.fileType || 'application/octet-stream',
                  documentId: doc.documentId || doc.id || 0,
                  date: doc.uploadedDateTime,
                  status: doc.documentStatusName,
                };
              });
            setUploadedFiles(serverDocs);
            await AsyncStorage.setItem(cacheKey, JSON.stringify(serverDocs));
          }
        } catch (err) {
          console.error('Failed to fetch existing JIR documents from server:', err);
        }
      }

      // 3. Fetch offline pending uploads for this specific surveyId (should always run)
      try {
        const offlineQueue = await getOfflineQueue();
        const offlineDocs = offlineQueue
          .filter((item) => item.surveyId === assignment.surveyId)
          .map((item) => ({
            uri: item.file.uri,
            name: item.file.name,
            type: item.file.type,
            documentId: 0,
            date: new Date(Number(item.id.split('_')[0])).toISOString(),
            status: 'Pending Offline Sync',
          }));

        setUploadedFiles([...serverDocs, ...offlineDocs]);
      } catch (err) {
        console.error('Failed to load offline pending documents:', err);
        setUploadedFiles(serverDocs);
      }
    }
  };

  // Fetch already-uploaded JIR documents on mount and start background sync check
  useEffect(() => {
    fetchExistingDocs();

    // Periodic check to refresh files list every 10 seconds (in case background sync uploaded them)
    const interval = setInterval(() => {
      fetchExistingDocs();
    }, 10000);

    return () => clearInterval(interval);
  }, [assignment?.surveyId]);

  // Upload a file immediately on selection: SaveDocument → SaveJIRMobile
  const uploadFileImmediately = async (file: UploadFile) => {
    if (!assignment) return;

    const currentUserId = (globalThis as any).userId || 0;

    // Convert content:// URIs to local permanent file:// URIs so Release APK Android fetch/FormData can read it reliably
    let readyUri = file.uri;
    if (file.uri.startsWith('content://')) {
      try {
        readyUri = await saveFilePermanently(file.uri, file.name);
      } catch (copyErr) {
        console.error('Failed to persist content URI locally:', copyErr);
      }
    }

    // Check connection first before showing spinner or calling API
    const isOnline = await checkInternetConnection();
    if (!isOnline) {
      try {
        await enqueueOfflineUpload({
          surveyId: assignment.surveyId || 0,
          claimSurveyorInvestigatorId: Number(assignment.id),
          userId: currentUserId,
          file: {
            uri: readyUri,
            name: file.name,
            type: file.type,
          },
        });
        await fetchExistingDocs();
        showToast(
          'Saved Offline',
          `You are offline. "${file.name}" has been saved locally and will automatically upload when network connection is restored.`,
          'info'
        );
      } catch (queueErr) {
        showToast('Upload Failed', `Could not store "${file.name}" offline.`, 'error');
        console.error('Offline queuing failed:', queueErr);
      }
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    setUploadStatus(`Uploading ${file.name}...`);

    try {
      // Step 1: Upload via SaveDocument
      setUploadProgress(30);
      const docRes = await dispatch(
        saveDocumentAction({
          documentId: 0,
          moduleType: 25,
          documentFile: {
            uri: readyUri,
            name: file.name,
            type: file.type,
          },
          userId: currentUserId,
        })
      );

      setUploadProgress(70);
      setUploadStatus('Linking document...');

      // Step 2: Get documentId from response and call SaveJIRMobile
      const documentId = docRes?.data?.documentId || docRes?.data?.id || docRes?.data || 0;
      if (documentId) {
        await dispatch(
          saveJIRMobileAction({
            claimSurveyorInvestigatorId: Number(assignment.id),
            documentId: typeof documentId === 'number' ? documentId : Number(documentId),
            surveyId: assignment.surveyId || 0,
          })
        );
      }

      setUploadProgress(100);

      // Re-fetch files to sync with server status and date
      await fetchExistingDocs();

      setUploading(false);
    } catch (err: any) {
      setUploading(false);
      console.log('Upload failed, attempting to queue file offline...', err);
      try {
        await enqueueOfflineUpload({
          surveyId: assignment.surveyId || 0,
          claimSurveyorInvestigatorId: Number(assignment.id),
          userId: currentUserId,
          file: {
            uri: readyUri,
            name: file.name,
            type: file.type,
          },
        });
        await fetchExistingDocs();
        processOfflineQueue().then(() => fetchExistingDocs());
      } catch (queueErr) {
        showToast('Upload Failed', `Could not upload or store "${file.name}" offline.`, 'error');
        console.error('Offline queuing failed:', queueErr);
      }
    }
  };

  const handleSelectDocument = async () => {
    try {
      const result = await pick({
        type: [types.allFiles],
        allowMultiSelection: true,
      });

      for (const file of result) {
        if (file.size && file.size > 10 * 1024 * 1024) {
          showToast(
            'File Too Large',
            `"${file.name || 'Selected file'}" exceeds the 10 MB limit (current: ${(file.size / (1024 * 1024)).toFixed(2)} MB). Please select a smaller file.`,
            'error'
          );
          continue;
        }
        const uploadFile: UploadFile = {
          uri: file.uri,
          name: file.name || `document_${Date.now()}`,
          type: file.type || 'application/octet-stream',
        };
        await uploadFileImmediately(uploadFile);
      }
    } catch (err) {
      if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
        // User cancelled the picker
      } else {
        showToast('Error', 'Failed to pick file', 'error');
        console.error('File picking error:', err);
      }
    }
  };

  const launchCameraWithMode = async (mode: 'photo' | 'video') => {
    try {
      const result = await ImagePicker.launchCamera({
        mediaType: mode,
        videoQuality: 'high',
        quality: 0.8,
      });
      if (result.didCancel || !result.assets) return;

      for (const asset of result.assets) {
        const isVideoAsset = mode === 'video' ||
          (asset.type && asset.type.startsWith('video/')) ||
          (asset.fileName && /\.(mp4|mov|avi|3gp|mkv)$/i.test(asset.fileName)) ||
          (asset.uri && /\.(mp4|mov|avi|3gp|mkv)$/i.test(asset.uri));
        const defaultName = isVideoAsset ? `capture_${Date.now()}.mp4` : `capture_${Date.now()}.jpg`;
        const defaultType = isVideoAsset ? 'video/mp4' : 'image/jpeg';

        const uploadFile: UploadFile = {
          uri: asset.uri || '',
          name: asset.fileName || defaultName,
          type: asset.type || defaultType,
        };
        await uploadFileImmediately(uploadFile);
      }
    } catch (err) {
      showToast('Error', `Failed to launch camera in ${mode} mode`, 'error');
      console.error('Launch camera error:', err);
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
        const audioGranted = granted[PermissionsAndroid.PERMISSIONS.RECORD_AUDIO] === PermissionsAndroid.RESULTS.GRANTED;

        if (!cameraGranted) {
          showToast('Permission Denied', 'Camera permission is required to capture photos.', 'error');
          return;
        }
      }

      setCameraChoiceVisible(true);
    } catch (err) {
      showToast('Error', 'Failed to capture media', 'error');
      console.error('Camera error:', err);
    }
  };

  const handleRemoveFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async () => {
    if (!assignment) {
      showToast('Error', 'Assignment not found.', 'error');
      return;
    }

    setSubmitting(true);

    try {
      // End the survey if not already completed
      if (assignment.status !== 'completed') {
        const errorMsg = await dispatch(endSurveyActionThunk(assignment.id, remark));
        if (errorMsg !== null) {
          setSubmitting(false);
          showToast('Error', `Failed to end survey: ${errorMsg}`, 'error');
          return;
        }
      }

      setSubmitting(false);
      showToast('Success', 'Report submitted successfully!', 'success');
      navigation.popToTop();
    } catch (err: any) {
      setSubmitting(false);
      showToast('Error', err?.message || 'Failed to submit report. Please try again.', 'error');
      console.error('Submit error:', err);
    }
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
                const isImage = file.name.toLowerCase().endsWith('.png') ||
                  file.name.toLowerCase().endsWith('.jpg') ||
                  file.name.toLowerCase().endsWith('.jpeg') ||
                  file.name.toLowerCase().endsWith('.webp') ||
                  file.name.toLowerCase().endsWith('.gif');
                const isExcel = file.name.toLowerCase().endsWith('.xls') || file.name.toLowerCase().endsWith('.xlsx');

                const statusName = file.status || 'Pending';
                const isApproved = statusName.toLowerCase() === 'approved';
                const statusColor = isApproved ? '#10B981' : '#F59E0B';
                const statusBg = isApproved ? '#ECFDF5' : '#FEF3C7';

                return (
                  <TouchableOpacity
                    key={`${file.documentId || index}-${index}`}
                    style={styles.tableRow}
                    onPress={() => {
                      if (assignment?.status !== 'completed') {
                        viewFileInApp(file.uri, file.name);
                      }
                    }}
                    activeOpacity={assignment?.status === 'completed' ? 1 : 0.7}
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
                      <AppText style={styles.fileNameText} numberOfLines={2}>{file.name}</AppText>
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
                const isImage = name.endsWith('.png') || name.endsWith('.jpg') || name.endsWith('.jpeg') || name.endsWith('.webp') || name.endsWith('.gif');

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
                          if (activePreviewFile.uri) {
                            Linking.openURL(activePreviewFile.uri).catch(err =>
                              console.error('Failed to open external link', err)
                            );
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
                  // Generic document preview (e.g. .xlsx, .docx)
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
                          if (activePreviewFile.uri) {
                            Linking.openURL(activePreviewFile.uri).catch(err =>
                              console.error('Failed to open external link', err)
                            );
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
  thumbnailRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 12,
  },
  thumbnail: {
    width: 68,
    alignItems: 'center',
  },
  thumbnailInner: {
    width: 64,
    height: 64,
    borderRadius: 5,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'visible',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    position: 'relative',
  },
  pdfBadgeContainer: {
    width: '100%',
    height: '100%',
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
    position: 'relative',
  },
  pdfLabelText: {
    position: 'absolute',
    color: '#FFFFFF',
    fontSize: FontSizes.s8,
    fontFamily: Fonts.extraBold,
    bottom: 8,
  },
  videoContainer: {
    width: '100%',
    height: '100%',
    borderRadius: 5,
    overflow: 'hidden',
    position: 'relative',
  },
  videoPlayOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  thumbnailImg: {
    width: '100%',
    height: '100%',
    borderRadius: 5,
  },
  removeBtn: {
    position: 'absolute',
    top: -6,
    right: -6,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    zIndex: 10,
  },
  thumbnailLabel: {
    fontSize: FontSizes.s9,
    color: '#4B5563',
    marginTop: 4,
    textAlign: 'center',
  },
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
  // Modal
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
});
