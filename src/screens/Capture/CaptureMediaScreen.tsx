import dayjs from 'dayjs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/store';
import React, { useMemo, useState, useRef, useEffect, useCallback } from 'react';
import { showToast } from '../../store/actions/toast';
import { Header } from '../../components/common/Header';
import { SafeView } from '../../components/common/SafeView';
import { RootStackParamList, UploadFile } from '../../types';
import { TravelVehicleMode, VEHICLE_MODE_LABELS } from '../../utils';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { updateVisitStatusAction } from '../../store/actions/schedule';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { endSurveyActionThunk } from '../../store/actions/assignment';
import {
  saveDocumentAction,
  saveJIRMobileAction,
  getAllClaimJIRDocumentBySurveyIdAction,
} from '../../store/actions/document';
import {
  enqueueOfflineUpload,
  processOfflineQueue,
  getOfflineQueue,
  checkInternetConnection,
  saveFilePermanently,
} from '../../services/offlineSyncService';
import { getBaseUrl, EXTERNAL_URLS } from '../../config/apiConfig';
import { Colors, Spacing, Radius, Shadow, Fonts, FontSizes } from '../../theme';
import { View, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import { CheckCircle2, UploadCloud } from 'lucide-react-native';
import { AppModal, AppText, AppTextInput, BottomDock, Button, DocumentItemCard, ScrollView, SectionCard, UploadMediaModal } from '../../components/common';

const DEFAULT_PETROL_PRICE = '100';

const TRAVEL_MODE_TO_ID: Record<TravelVehicleMode, number> = {
  driving: 1,
  two_wheeler: 2,
  bus: 3,
  train: 4,
  walking: 5,
};

type Props = NativeStackScreenProps<RootStackParamList, 'CaptureMedia'>;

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

export default function CaptureMediaScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const grNo = route.params?.grNo ?? '';
  const visitId = route.params?.visitId;
  const dispatch = useDispatch<AppDispatch>();
  const assignment = useSelector((state: RootState) =>
    state.assignment.assignments.find((a) =>
      visitId ? a.id === visitId : Boolean(grNo) && a.grNo === grNo
    )
  );
  const surveyId = assignment?.surveyId || 0;
  const investigatorId = Number(assignment?.id || visitId || 0);
  const journeys = useSelector(
    (state: RootState) => (grNo ? state.journey.journeysByGr[grNo] ?? [] : [])
  );
  const [cameraChoiceVisible, setCameraChoiceVisible] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<(UploadFile & { documentId?: number; date?: string; status?: string })[]>([]);

  const journeyDefaults = useMemo(() => {
    const totalDistanceKm = journeys.reduce(
      (sum, j) => sum + (Number(j.distanceKm) || 0),
      0
    );

    const totalMinutes = journeys.reduce((sum, j) => {
      if (!j.startTime || !j.endTime) {
        return sum;
      }
      const diff = dayjs(j.endTime).diff(dayjs(j.startTime), 'minute');
      return sum + (diff > 0 ? diff : 0);
    }, 0);

    const startTimestamps = journeys
      .map((j) => dayjs(j.startTime))
      .filter((d) => d.isValid());
    const endTimestamps = journeys
      .map((j) => dayjs(j.endTime || j.startTime))
      .filter((d) => d.isValid());

    let computedNights = 0;
    if (startTimestamps.length > 0 && endTimestamps.length > 0) {
      const minStart = startTimestamps.reduce((a, b) => (b.isBefore(a) ? b : a));
      const maxEnd = endTimestamps.reduce((a, b) => (b.isAfter(a) ? b : a));
      computedNights = Math.max(
        0,
        maxEnd.startOf('day').diff(minStart.startOf('day'), 'day')
      );
    }

    // START_JOURNEY prepends new journeys, so the oldest/first saved journey is at the end
    const firstJourney = journeys[journeys.length - 1];
    const firstVehicleMode = firstJourney?.vehicleMode ?? null;

    return {
      hotelNights: String(computedNights),
      journeyHours:
        totalMinutes > 0 ? (totalMinutes / 60).toFixed(1).replace(/\.0$/, '') : '0',
      distanceKm:
        totalDistanceKm > 0 ? totalDistanceKm.toFixed(1).replace(/\.0$/, '') : '0',
      vehicleMode: firstVehicleMode,
    };
  }, [journeys]);

  const [petrolPrice, setPetrolPrice] = useState(DEFAULT_PETROL_PRICE);
  const [hotelNights, setHotelNights] = useState(journeyDefaults.hotelNights);
  const [journeyHours, setJourneyHours] = useState(journeyDefaults.journeyHours);
  const [distanceKm, setDistanceKm] = useState(journeyDefaults.distanceKm);
  const vehicleMode = journeyDefaults.vehicleMode;

  const [remark, setRemark] = useState('');
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState('Uploading...');

  const fetchExistingDocs = useCallback(async () => {
    if (!surveyId) return;

    const cacheKey = `@cached_jir_docs_${surveyId}`;
    let serverDocs: (UploadFile & { documentId?: number; date?: string; status?: string })[] = [];

    try {
      const cached = await AsyncStorage.getItem(cacheKey);
      if (cached) {
        serverDocs = JSON.parse(cached);
        setUploadedFiles(serverDocs);
      }
    } catch (cacheErr) {
      console.error('Failed to load cached JIR documents:', cacheErr);
    }

    const isOnline = await checkInternetConnection();
    if (isOnline) {
      try {
        const res = await dispatch(getAllClaimJIRDocumentBySurveyIdAction(surveyId));
        if (
          res &&
          res.status &&
          Array.isArray(res.data) &&
          res.data[0] &&
          Array.isArray(res.data[0].document)
        ) {
          serverDocs = res.data[0].document
            .filter((doc: any) => {
              const path = doc.documentPath || doc.filePath || '';
              const name = doc.documentName || doc.fileName || '';
              return (
                path.trim() !== '' &&
                path !== EXTERNAL_URLS.S3_BASE_URL &&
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

    try {
      const offlineQueue = await getOfflineQueue();
      const offlineDocs = offlineQueue
        .filter((item) => item.surveyId === surveyId)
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
  }, [dispatch, surveyId]);

  useEffect(() => {
    fetchExistingDocs();
    const interval = setInterval(() => {
      fetchExistingDocs();
    }, 10000);
    return () => clearInterval(interval);
  }, [fetchExistingDocs]);

  const uploadFileImmediately = async (file: UploadFile) => {
    const currentUserId = (globalThis as any).userId || 0;

    let readyUri = file.uri;
    if (file.uri.startsWith('content://')) {
      try {
        readyUri = await saveFilePermanently(file.uri, file.name);
      } catch (copyErr) {
        console.error('Failed to persist content URI locally:', copyErr);
      }
    }

    const isOnline = await checkInternetConnection();
    if (!isOnline) {
      try {
        await enqueueOfflineUpload({
          surveyId,
          claimSurveyorInvestigatorId: investigatorId,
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
          `"${file.name}" saved locally and will upload when online.`,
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

      const documentId = docRes?.data?.documentId || docRes?.data?.id || docRes?.data || 0;
      if (documentId) {
        await dispatch(
          saveJIRMobileAction({
            claimSurveyorInvestigatorId: investigatorId,
            documentId: typeof documentId === 'number' ? documentId : Number(documentId),
            surveyId,
          })
        );
      }

      setUploadProgress(100);
      await fetchExistingDocs();
      setUploading(false);
      showToast('Uploaded', `"${file.name}" uploaded successfully!`, 'success');
    } catch (err) {
      setUploading(false);
      try {
        await enqueueOfflineUpload({
          surveyId,
          claimSurveyorInvestigatorId: investigatorId,
          userId: currentUserId,
          file: {
            uri: readyUri,
            name: file.name,
            type: file.type,
          },
        });
        await fetchExistingDocs();
        void processOfflineQueue().then(() => fetchExistingDocs());
        showToast(
          'Queued Offline',
          `"${file.name}" queued for automatic upload.`,
          'info'
        );
      } catch (queueErr) {
        showToast('Upload Failed', `Could not upload "${file.name}".`, 'error');
        console.error('Upload and offline queuing failed:', err, queueErr);
      }
    }
  };

  const handleCameraCapture = () => {
    setCameraChoiceVisible(true);
  };

  const handleSubmit = async () => {
    setSubmitting(true);

    const travelSummaryPayload = {
      petrolPrice: Number(petrolPrice) || 0,
      hotelNights: Number(hotelNights) || 0,
      journeyHours: Number(journeyHours) || 0,
      distanceKm: Number(distanceKm) || 0,
      vehicleType: vehicleMode ? TRAVEL_MODE_TO_ID[vehicleMode] : 0,
    };

    try {
      const targetId = assignment?.id || visitId;
      if (targetId && assignment?.status !== 'completed') {
        const errorMsg = await dispatch(endSurveyActionThunk(targetId, remark));
        if (errorMsg !== null) {
          setSubmitting(false);
          showToast('Error', `Failed to end survey: ${errorMsg}`, 'error');
          return;
        }
      }

      if (visitId) {
        dispatch(updateVisitStatusAction(visitId, 'completed'));
      }

      setSubmitting(false);
      showToast(
        'Success',
        `Report submitted successfully! (${travelSummaryPayload.distanceKm} km · ${travelSummaryPayload.journeyHours} hrs)`,
        'success'
      );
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
                  uri={file.uri}
                  name={file.name}
                  date={file.date}
                  status={file.status || 'Approved'}
                  key={`${file.documentId || index}-${index}`}
                />
              ))}
            </View>
          )}
        </View>

        {/* Travel & Expense Details */}
        <SectionCard>
          <AppText style={styles.sectionTitle}>Travel & expense details</AppText>

          <View style={styles.travelGrid}>
            <View style={styles.travelField}>
              <AppText style={styles.travelLabel}>Petrol price</AppText>
              <View style={styles.travelInputBox}>
                <AppText style={styles.inputAdornment}>₹</AppText>
                <AppTextInput
                  value={petrolPrice}
                  onChangeText={setPetrolPrice}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor="#94A3B8"
                  style={styles.travelInputInner}
                />
              </View>
            </View>

            <View style={styles.travelField}>
              <AppText style={styles.travelLabel}>Hotel nights</AppText>
              <View style={styles.travelInputBox}>
                <AppTextInput
                  value={hotelNights}
                  onChangeText={setHotelNights}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor="#94A3B8"
                  style={styles.travelInputInner}
                />
              </View>
            </View>

            <View style={styles.travelField}>
              <AppText style={styles.travelLabel}>Journey hours</AppText>
              <View style={styles.travelInputBox}>
                <AppTextInput
                  value={journeyHours}
                  onChangeText={setJourneyHours}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor="#94A3B8"
                  style={styles.travelInputInner}
                />
                <AppText style={styles.inputSuffix}>hrs</AppText>
              </View>
            </View>

            <View style={styles.travelField}>
              <AppText style={styles.travelLabel}>Distance</AppText>
              <View style={styles.travelInputBox}>
                <AppTextInput
                  value={distanceKm}
                  onChangeText={setDistanceKm}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor="#94A3B8"
                  style={styles.travelInputInner}
                />
                <AppText style={styles.inputSuffix}>km</AppText>
              </View>
            </View>
          </View>

          <View style={styles.vehicleGroup}>
            <AppText style={styles.travelLabel}>Vehicle type</AppText>
            <View style={styles.travelInputBox}>
              <AppText style={styles.travelInputValue}>
                {vehicleMode ? VEHICLE_MODE_LABELS[vehicleMode] : '—'}
              </AppText>
            </View>
          </View>
        </SectionCard>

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
  travelGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 14,
  },
  travelField: {
    width: '48%',
    gap: 6,
  },
  travelLabel: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.medium,
    color: '#475569',
  },
  travelInputBox: {
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    backgroundColor: '#F8FAFF',
    paddingHorizontal: 14,
    gap: 6,
  },
  travelInputInner: {
    flex: 1,
    paddingVertical: 0,
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  inputAdornment: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.semiBold,
    color: '#64748B',
  },
  inputSuffix: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.medium,
    color: '#94A3B8',
  },
  vehicleGroup: {
    gap: 6,
  },
  travelInputValue: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
});
