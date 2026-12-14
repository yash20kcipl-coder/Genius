import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../store/store';
import React, { useState, useRef } from 'react';
import { showToast } from '../../store/actions/toast';
import { Header } from '../../components/common/Header';
import { SafeView } from '../../components/common/SafeView';
import { RootStackParamList, UploadFile } from '../../types';
import { getFileCategory } from '../../utils';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { updateVisitStatusAction } from '../../store/actions/schedule';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { addMockDocumentAction } from '../../store/actions/mockSurveyor';
import { Colors, Spacing, Radius, Shadow, Fonts, FontSizes } from '../../theme';
import { View, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { CheckCircle2, UploadCloud } from 'lucide-react-native';
import { AppModal, AppText, AppTextInput, BottomDock, Button, DocumentItemCard, ScrollView, UploadMediaModal } from '../../components/common';

type Props = NativeStackScreenProps<RootStackParamList, 'CaptureMediaMock'>;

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
    <AppModal
      type="center"
      visible={visible}
      onClose={onCancel}
      title={uploadStatus}
      subtitle={`${progress}% completed`}
    >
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
    </AppModal>
  );
}

export default function CaptureMediaMockScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const grNo = route.params?.grNo ?? '';
  const visitId = route.params?.visitId;
  const dispatch = useDispatch<AppDispatch>();
  const [cameraChoiceVisible, setCameraChoiceVisible] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<(UploadFile & { documentId?: number; date?: string; status?: string })[]>([]);

  const [remark, setRemark] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('Uploading...');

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
      const category = getFileCategory(file.name);
      const docType: 'image' | 'pdf' | 'video' | 'excel' = category === 'doc' ? 'pdf' : category;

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

  const handleCameraCapture = () => {
    setCameraChoiceVisible(true);
  };

  const handleSubmit = async () => {
    setSubmitting(true);

    setTimeout(() => {
      setSubmitting(false);
      if (visitId) {
        dispatch(updateVisitStatusAction(visitId, 'completed'));
      }
      showToast(
        'Success',
        'Report submitted successfully! The newly attached files are linked to the claim survey.',
        'success'
      );
      if (visitId) {
        navigation.popToTop();
      } else {
        navigation.navigate('SurveyorDetailMock', { grNo });
      }
    }, 700);
  };

  return (
    <SafeView hideTop style={styles.safeArea}>
      {/* Header */}
      <Header
        statusBarHidden
        onBack={() => navigation.goBack()}
        title={grNo ? `GR No. ${grNo}` : 'Upload Media'}
      />

      <ScrollView
        isKeyboardAware
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 100 },
        ]}
      >
        {/* Upload Media & Documents Card */}
        <View style={styles.section}>
          <View style={styles.sectionHeaderRow}>
            <View style={styles.sectionTitleGroup}>
              <AppText style={styles.sectionTitle}>Attachments & Media</AppText>
              <View style={styles.countPill}>
                <AppText style={styles.countPillText}>{uploadedFiles.length}</AppText>
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={styles.dropzoneCard}
            onPress={handleCameraCapture}
            activeOpacity={0.75}
          >
            <View style={styles.dropzoneIconWrap}>
              <UploadCloud size={22} color={Colors.primary} strokeWidth={2} />
            </View>
            <AppText style={styles.dropzoneTitle}>
              Upload Documents, Photo, or Video
            </AppText>
            <AppText style={styles.dropzoneSubtitle}>
              Tap to choose PDF, Office docs, camera photo, or video clip
            </AppText>
          </TouchableOpacity>

          {uploadedFiles.length > 0 && (
            <View style={styles.filesList}>
              {uploadedFiles.map((file, index) => (
                <DocumentItemCard
                  key={`${file.documentId || index}-${index}`}
                  name={file.name}
                  uri={file.uri}
                  date={file.date}
                  status={file.status || 'Approved'}
                />
              ))}
            </View>
          )}
        </View>

        {/* Remark */}
        <View style={styles.section}>
          <View style={styles.remarkHeader}>
            <AppText style={styles.sectionTitle}>Survey Remarks</AppText>
            <AppText style={styles.optionalTag}>Optional</AppText>
          </View>
          <AppTextInput
            multiline
            value={remark}
            numberOfLines={5}
            textAlignVertical="top"
            onChangeText={setRemark}
            style={styles.remarkInput}
            placeholderTextColor="#94A3B8"
            placeholder="Add inspection notes or observations..."
          />
        </View>
      </ScrollView>

      {/* Submit Button */}
      <BottomDock>
        <Button
          size="md"
          loading={submitting}
          onPress={handleSubmit}
          style={styles.submitButton}
          textStyle={styles.submitButtonText}
          title={submitting ? 'Submitting...' : 'Complete Survey'}
          icon={<CheckCircle2 size={18} color={Colors.white} strokeWidth={2.3} />}
        />
      </BottomDock>

      {/* Upload Progress Modal */}
      <UploadProgressModal
        progress={uploadProgress}
        uploadStatus={uploadStatus}
        onCancel={() => setUploading(false)}
        visible={uploading && !cameraChoiceVisible}
      />

      <UploadMediaModal
        visible={cameraChoiceVisible}
        onClose={() => setCameraChoiceVisible(false)}
        onFilesSelected={async (files) => {
          for (const file of files) {
            await uploadFileImmediately(file);
          }
        }}
      />
    </SafeView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F4F7FB' },
  scroll: { flex: 1 },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: 100,
    gap: 14,
  },
  section: {
    borderWidth: 1,
    gap: Spacing.md,
    padding: Spacing.lg,
    borderRadius: Radius.xl,
    borderColor: '#E2E8F0',
    backgroundColor: Colors.white,
    ...Shadow.card,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitleGroup: {
    gap: 8,
    marginBottom: 2,
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  countPill: {
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: Radius.full,
    backgroundColor: '#E8EFFC',
  },
  countPillText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
  addMediaBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.full,
  },
  addMediaBtnText: {
    color: Colors.white,
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
  },
  dropzoneCard: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    borderRadius: Radius.lg,
    backgroundColor: '#F8FAFF',
    paddingVertical: 20,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  dropzoneIconWrap: {
    width: 44,
    height: 44,
    borderRadius: Radius.full,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  dropzoneTitle: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    textAlign: 'center',
  },
  dropzoneSubtitle: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.regular,
    color: '#64748B',
    textAlign: 'center',
  },
  remarkHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionalTag: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.medium,
    color: '#64748B',
  },
  remarkInput: {
    minHeight: 110,
    borderWidth: .5,
    color: '#0F172A',
    padding: Spacing.md,
    fontSize: FontSizes.sm,
    borderRadius: Radius.lg,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFF',
  },
  submitButton: {
    flex: 1,
    marginBottom: 0,
    marginHorizontal: 0,
    borderRadius: Radius.md,
    backgroundColor: "#059669",
  },
  submitButtonText: {
    color: Colors.white,
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
  },
  filesList: {
    gap: Spacing.sm,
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
});
