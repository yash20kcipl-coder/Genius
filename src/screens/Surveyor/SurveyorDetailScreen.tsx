
import {
  makePhoneCall,
  sendSMS,
  openMapLocation,
  startNavigation,
  formatTimer,
} from '../../utils';
import {
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  FileSpreadsheet,
  FileText,
  Film,
  Layers,
  MapPin,
  MessageSquare,
  MoreVertical,
  Navigation,
  Phone,
  PlayCircle,
  RefreshCw,
  SlidersHorizontal,
  Upload,
  User,
  Video,
  X,
  ExternalLink,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react-native';
import { getAllClaimJIRDocumentBySurveyIdAction } from '../../store/actions/document';
import {
  getMeetingListByClaimIdMobileAction,
  getMeetingTokenAction,
} from '../../store/actions/meeting';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/store';
import {
  setInProgressAction,
  acceptAssignmentAction,
  rejectAssignmentAction,
  fetchSurveyDetailsAction,
} from '../../store/actions/assignment';
import { getBaseUrl } from '../../config/apiConfig';
import { showToast } from '../../store/actions/toast';
import { Header } from '../../components/common/Header';
import MeetingModal from '../../components/MeetingModal';
import { AppText, TabBar } from '../../components/common';
import React, { useState, useEffect, useRef } from 'react';
import { SafeView } from '../../components/common/SafeView';
import { JourneySection } from './components/JourneySection';
import { ScrollView } from '../../components/common/ScrollView';
import { RootStackParamList, AssignmentStatus } from '../../types';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { generateVideoSdkToken } from '../../services/videoSdkService';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import RejectReasonModal from '../../components/common/RejectReasonModal';
import { checkInternetConnection } from '../../services/offlineSyncService';
import { viewFileInApp, formatUploadedDate } from '../../services/fileViewerService';
import {
  View, StyleSheet, TouchableOpacity, Image, Platform, Linking, Modal, PermissionsAndroid,
  ActivityIndicator
} from 'react-native';
import { Colors, Radius, Spacing, Shadow, getAccentBorder, Fonts, FontSizes } from '../../theme';

type Props = NativeStackScreenProps<RootStackParamList, 'SurveyorDetail'>;

export default function SurveyorDetailScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const { grNo, status: initialStatus } = route.params;
  const [activeTab, setActiveTab] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [status, setStatus] = useState<AssignmentStatus>(initialStatus);
  const journeyCount = useSelector((s: RootState) => (s.journey.journeysByGr[grNo] ?? []).length);

  const dispatch = useDispatch<AppDispatch>();
  const assignments = useSelector((state: RootState) => state.assignment.assignments);

  const assignment = assignments.find((a) => a.grNo === grNo);

  // Modals state
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [activePreviewFile, setActivePreviewFile] = useState<any | null>(null);

  // VideoSDK Meeting state
  const [meetingList, setMeetingList] = useState<any[]>([]);
  const [meetingLoading, setMeetingLoading] = useState(false);
  const [videoMeetingModalVisible, setVideoMeetingModalVisible] = useState(false);
  const [videoSdkData, setVideoSdkData] = useState<{
    token: string;
    meetingId: string;
    participantId: string;
    name: string;
    claimId?: number | string;
    transcriptionWebhookUrl?: string;
    recordingWebhookUrl?: string;
    claimGrNo?: string;
  } | null>(null);

  // Documents & multi-survey state
  const [uploadedDocs, setUploadedDocs] = useState<any[]>([]);
  const [surveyCount, setSurveyCount] = useState<number | null>(null);
  const [selectedSurveyId, setSelectedSurveyId] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const activeSurveyId = selectedSurveyId || assignment?.surveyId;

  // Sync local status with store status
  useEffect(() => {
    if (assignment) {
      setStatus(assignment.status);
    }
  }, [assignment]);

  // Fetch meeting list for claim
  const fetchMeetings = async () => {
    const targetClaimId =
      assignment?.claimId ||
      (assignment?.surveys && assignment.surveys[0] && assignment.surveys[0].claimId) ||
      (assignment?.id ? Number(assignment.id) : null);

    if (targetClaimId && !isNaN(targetClaimId)) {
      try {
        setMeetingLoading(true);
        const res = await dispatch(getMeetingListByClaimIdMobileAction(targetClaimId));
        if (res && res.status && Array.isArray(res.data)) {
          setMeetingList(res.data);
        }
      } catch (err) {
        console.error('Failed to fetch meeting list:', err);
      } finally {
        setMeetingLoading(false);
      }
    }
  };

  useEffect(() => {
    fetchMeetings();
  }, [assignment?.claimId, assignment?.id, assignment?.surveys]);

  // Fetch JIR Documents for target survey
  const fetchJIRDocs = async (targetSurveyId?: number) => {
    const sId = targetSurveyId || activeSurveyId;
    if (sId) {
      if (targetSurveyId) {
        setSelectedSurveyId(targetSurveyId);
      } else if (!selectedSurveyId && assignment?.surveyId) {
        setSelectedSurveyId(assignment.surveyId);
      }

      const cacheKey = `@cached_jir_docs_${sId}`;
      const cacheCountKey = `@cached_survey_count_${sId}`;
      setRefreshing(true);

      // 1. Instantly load cache if available
      try {
        const cached = await AsyncStorage.getItem(cacheKey);
        if (cached) {
          setUploadedDocs(JSON.parse(cached));
        } else {
          setUploadedDocs([]);
        }
        const cachedCount = await AsyncStorage.getItem(cacheCountKey);
        if (cachedCount !== null) {
          setSurveyCount(Number(cachedCount));
        }
      } catch (cacheErr) {
        console.error('Failed to load cached JIR documents:', cacheErr);
      }

      // 2. Return early if offline
      const isOnline = await checkInternetConnection();
      if (!isOnline) {
        setRefreshing(false);
        return;
      }

      try {
        const res = await dispatch(getAllClaimJIRDocumentBySurveyIdAction(sId));
        if (res && res.status) {
          let countVal: number | null = null;
          if (Array.isArray(res.data) && res.data[0]) {
            const firstItem = res.data[0];
            if (typeof firstItem.surveyCount !== 'undefined' && firstItem.surveyCount !== null) {
              countVal = Number(firstItem.surveyCount);
            } else if (typeof res.surveyCount !== 'undefined' && res.surveyCount !== null) {
              countVal = Number(res.surveyCount);
            } else if (Array.isArray(firstItem.document)) {
              countVal = firstItem.document.length;
            }
          } else if (typeof res.surveyCount !== 'undefined' && res.surveyCount !== null) {
            countVal = Number(res.surveyCount);
          }

          if (countVal !== null) {
            setSurveyCount(countVal);
            await AsyncStorage.setItem(cacheCountKey, String(countVal));
          }

          if (Array.isArray(res.data) && res.data[0] && Array.isArray(res.data[0].document)) {
            const validDocs = res.data[0].document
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
                  status: doc.documentStatusName || 'Approved',
                  size: doc.fileSize || doc.documentSize || '1.2 MB',
                };
              });
            setUploadedDocs(validDocs);
            await AsyncStorage.setItem(cacheKey, JSON.stringify(validDocs));
            if (countVal === null) {
              setSurveyCount(validDocs.length);
              await AsyncStorage.setItem(cacheCountKey, String(validDocs.length));
            }
          } else {
            setUploadedDocs([]);
          }
        }
      } catch (err) {
        console.error('Failed to load JIR documents:', err);
      } finally {
        setRefreshing(false);
      }
    }
  };

  const handleRefresh = () => {
    fetchMeetings();
    if (assignment) {
      dispatch(fetchSurveyDetailsAction(assignment.id));
    }
    fetchJIRDocs();
  };

  useEffect(() => {
    if (assignment) {
      dispatch(fetchSurveyDetailsAction(assignment.id));
    }
    fetchJIRDocs();
  }, [grNo, assignment?.surveyId]);

  // Live Timer for in_progress status
  useEffect(() => {
    if (status === 'in_progress') {
      const calculateElapsed = () => {
        if (assignment?.rawStartDateTime) {
          const raw = assignment.rawStartDateTime;
          const isoString = raw.endsWith('Z') ? raw : raw + 'Z';
          const start = new Date(isoString).getTime();
          if (!isNaN(start)) {
            return Math.max(0, Math.floor((Date.now() - start) / 1000));
          }
        }
        return 0;
      };

      setElapsedSeconds(calculateElapsed());

      timerRef.current = setInterval(() => {
        setElapsedSeconds((s) => s + 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status, assignment?.rawStartDateTime]);

  // VideoSDK Permissions & Meeting Token Handler
  const requestCallPermissions = async (): Promise<boolean> => {
    if (Platform.OS === 'android') {
      try {
        const grants = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.CAMERA,
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        ]);
        const camGranted = grants[PermissionsAndroid.PERMISSIONS.CAMERA] === PermissionsAndroid.RESULTS.GRANTED;
        const audioGranted = grants[PermissionsAndroid.PERMISSIONS.RECORD_AUDIO] === PermissionsAndroid.RESULTS.GRANTED;
        if (!camGranted || !audioGranted) {
          showToast(
            'Permissions Required',
            'Camera and Microphone permissions are required to join the live claim inspection call.',
            'error'
          );
          return false;
        }
        return true;
      } catch (e) {
        console.error('Permission request error:', e);
        return false;
      }
    }
    return true;
  };

  const parseLocalDateTime = (dateStr?: string, timeStr?: string): Date => {
    try {
      if (!dateStr) return new Date();
      const cleanDate = dateStr.includes('T') ? dateStr.split('T')[0] : dateStr.split(' ')[0];
      const parts = cleanDate.split('-').map(Number);
      if (parts.length < 3) return new Date();
      const [year, month, day] = parts;

      const time = timeStr || '00:00:00';
      const timeParts = time.split(':').map(Number);
      const [hours, minutes, seconds] = timeParts;

      return new Date(year, month - 1, day, hours || 0, minutes || 0, seconds || 0);
    } catch (e) {
      return new Date();
    }
  };

  const isValidEndDate = (d?: string | null): boolean => {
    if (!d) return false;
    if (typeof d !== 'string') return false;
    const s = d.trim();
    if (s === '' || s === 'null' || s === 'undefined') return false;
    if (s.startsWith('0001-01-01') || s.startsWith('1970-01-01')) return false;
    return true;
  };

  const getMeetingStatusDetails = (meeting: any) => {
    try {
      const now = new Date();
      let startDt: Date;
      let endDt: Date;

      if (meeting.scheduleDate) {
        const startTimeStr = meeting.slotStartTime || '00:00:00';
        const endTimeStr = meeting.slotEndTime || '23:59:59';
        startDt = parseLocalDateTime(meeting.scheduleDate, startTimeStr);
        endDt = parseLocalDateTime(meeting.scheduleDate, endTimeStr);
      } else if (meeting.startDateTime) {
        startDt = parseLocalDateTime(meeting.startDateTime);
        endDt = isValidEndDate(meeting.endDateTime)
          ? parseLocalDateTime(meeting.endDateTime)
          : new Date(startDt.getTime() + 30 * 60 * 1000);
      } else {
        startDt = new Date();
        endDt = new Date(startDt.getTime() + 30 * 60 * 1000);
      }

      if (isNaN(startDt.getTime()) || isNaN(endDt.getTime())) {
        startDt = new Date();
        endDt = new Date(startDt.getTime() + 30 * 60 * 1000);
      }

      const joinWindowStart = new Date(startDt.getTime() - 10 * 60 * 1000);
      const isPastSlot = now > endDt;
      const isEnded = isPastSlot || meeting.meetingStatus === 4;
      const isJoinable = now >= joinWindowStart && now <= endDt && meeting.meetingStatus !== 4;

      let statusText = 'Join Meeting';
      if (meeting.meetingStatus === 4) {
        statusText = 'Meeting Rescheduled';
      } else if (isEnded) {
        statusText = 'Meeting Ended';
      } else if (now < joinWindowStart) {
        const diffMins = Math.ceil((startDt.getTime() - now.getTime()) / (1000 * 60));
        statusText = `Starts in ${diffMins} min${diffMins > 1 ? 's' : ''}`;
      } else if (isJoinable) {
        statusText = 'Join Meeting';
      }

      return {
        isJoinable,
        isEnded,
        statusText,
        formattedSlot: `${meeting.slotStartTime || ''} - ${meeting.slotEndTime || ''}`,
      };
    } catch (e) {
      return {
        isJoinable: false,
        isEnded: true,
        statusText: 'Meeting Ended',
        formattedSlot: `${meeting.slotStartTime || ''} - ${meeting.slotEndTime || ''}`,
      };
    }
  };

  const handleJoinMeeting = async (meeting: any) => {
    const hasPerms = await requestCallPermissions();
    if (!hasPerms) return;

    const tokenUrlParam = meeting.meetingToken || meeting.meetingUrl || meeting.meetingLink;
    if (!tokenUrlParam) {
      showToast('Error', 'Invalid meeting token or URL.', 'error');
      return;
    }

    try {
      setMeetingLoading(true);
      let cleanToken = '';
      let roomId = String(meeting.meetingLink || meeting.meetingId || '').trim();
      let participantId = '';
      let name = 'Surveyor';
      let claimId = meeting.claimId;
      let claimGrNo = '';
      let recordingWebhookUrl = '';
      let transcriptionWebhookUrl = '';

      try {
        const tokenRes = await dispatch(getMeetingTokenAction(tokenUrlParam));
        if (tokenRes && tokenRes.status && tokenRes.data) {
          let dataObj: any = tokenRes.data;
          if (typeof tokenRes.data === 'string') {
            try {
              dataObj = JSON.parse(tokenRes.data);
            } catch (e) {
              dataObj = { token: tokenRes.data };
            }
          }

          const rawToken = dataObj?.token || dataObj?.accessToken || (typeof tokenRes.data === 'string' ? tokenRes.data : '');
          cleanToken = typeof rawToken === 'string' ? rawToken.trim().replace(/^"|"$/g, '') : '';
          roomId = String(dataObj?.videosdk_meeting_id || dataObj?.roomId || dataObj?.meetingId || roomId).trim();
          participantId = dataObj?.participant_id || '';
          name = dataObj?.name || name;
          claimId = dataObj?.claimId || claimId;
          transcriptionWebhookUrl = dataObj?.transcription_webhook_url || '';
          recordingWebhookUrl = dataObj?.recording_webhook_url || dataObj?.recordingWebhookUrl || '';
          claimGrNo = dataObj?.grno || dataObj?.grNo || dataObj?.claimGrNo || '';
        }
      } catch (err) {
        console.warn('Backend getMeetingToken failed, falling back to local VideoSDK token generator:', err);
      }

      if (!cleanToken) {
        cleanToken = generateVideoSdkToken(undefined, undefined, roomId);
      }

      setVideoSdkData({
        token: cleanToken,
        meetingId: roomId,
        participantId: participantId,
        name: name,
        claimId: claimId,
        transcriptionWebhookUrl: transcriptionWebhookUrl,
        recordingWebhookUrl: recordingWebhookUrl,
        claimGrNo: claimGrNo,
      });
      setVideoMeetingModalVisible(true);
    } catch (e: any) {
      showToast('Error', e?.message || 'Failed to join meeting.', 'error');
    } finally {
      setMeetingLoading(false);
    }
  };

  // Status transitions
  const handleStartSurvey = async () => {
    if (assignment) {
      const errorMsg = await dispatch(setInProgressAction(assignment.id));
      if (errorMsg === null) {
        setStatus('in_progress');
        showToast('Survey started');
      } else {
        showToast('Error', errorMsg, 'error');
      }
    }
  };

  const handleComplete = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    navigation.navigate('CaptureMedia', { grNo });
  };

  const handleUploadReport = () => {
    navigation.navigate('CaptureMedia', { grNo });
  };

  const handleAcceptRequest = async () => {
    if ((globalThis as any).userId && assignment) {
      const success = await dispatch(acceptAssignmentAction((globalThis as any).userId, Number(assignment.id)));
      if (success) {
        setStatus('accepted');
        showToast('Assignment accepted');
      }
    }
  };

  const handleRejectSubmit = async (reason: string) => {
    if ((globalThis as any).userId && assignment) {
      setRejectModalVisible(false);
      const success = await dispatch(rejectAssignmentAction((globalThis as any).userId, Number(assignment.id), reason));
      if (success) {
        setStatus('rejected' as any);
        navigation.goBack();
      }
    }
  };

  // Status Badge Configuration
  const getStatusBadgeConfig = (st: AssignmentStatus) => {
    switch (st) {
      case 'in_progress':
        return {
          bg: '#EFF6FF',
          border: '#BFDBFE',
          text: '#2563EB',
          label: 'In Progress',
          dot: '#2563EB',
        };
      case 'accepted':
        return {
          bg: '#F0FDF4',
          border: '#BBF7D0',
          text: '#16A34A',
          label: 'Accepted',
          dot: '#16A34A',
        };
      case 'completed':
        return {
          bg: '#ECFDF5',
          border: '#A7F3D0',
          text: '#059669',
          label: 'Completed',
          dot: '#059669',
        };
      case 'rejected':
        return {
          bg: '#FEF2F2',
          border: '#FECACA',
          text: '#DC2626',
          label: 'Rejected',
          dot: '#DC2626',
        };
      case 'pending':
      default:
        return {
          bg: '#FFFBEB',
          border: '#FDE68A',
          text: '#D97706',
          label: 'Pending Assignment',
          dot: '#D97706',
        };
    }
  };

  // Helper to determine document type
  const getDocType = (doc: any): 'image' | 'pdf' | 'video' | 'excel' => {
    const typeStr = (doc.type || '').toLowerCase();
    const nameStr = (doc.name || '').toLowerCase();
    const uriStr = (doc.uri || '').toLowerCase();
    if (
      typeStr.includes('image') ||
      /\.(jpg|jpeg|png|webp|gif|bmp)$/.test(nameStr) ||
      /\.(jpg|jpeg|png|webp|gif|bmp)$/.test(uriStr)
    ) {
      return 'image';
    }
    if (typeStr.includes('pdf') || nameStr.endsWith('.pdf') || uriStr.endsWith('.pdf')) {
      return 'pdf';
    }
    if (
      typeStr.includes('video') ||
      /\.(mp4|mov|avi|mkv|webm)$/.test(nameStr) ||
      /\.(mp4|mov|avi|mkv|webm)$/.test(uriStr)
    ) {
      return 'video';
    }
    return 'excel';
  };

  if (!assignment) {
    return (
      <SafeView hideTop style={styles.container}>
        <Header
          statusBarHidden
          title={`GR No. ${grNo}`}
          onBack={() => navigation.goBack()}
        />
        <View style={styles.notFoundCenter}>
          <AppText style={styles.notFoundText}>Assignment not found for GR No. {grNo}</AppText>
          <TouchableOpacity
            style={styles.retryBtn}
            onPress={handleRefresh}
            activeOpacity={0.8}
          >
            <RefreshCw size={14} color="#FFFFFF" strokeWidth={2.4} />
            <AppText style={styles.retryBtnText}>Retry Loading</AppText>
          </TouchableOpacity>
        </View>
      </SafeView>
    );
  }

  const statusConfig = getStatusBadgeConfig(status);
  const isCompleted = status === 'completed' || Boolean(assignment.surveyEndDateTime);

  // Multi-survey data mapping from API response
  const displaySurveys =
    assignment.surveys && assignment.surveys.length > 0
      ? assignment.surveys.map((surv: any, index: number) => {
        const sId = surv.surveyId || surv.id || index + 1;
        const isCur = sId === (selectedSurveyId || assignment.surveyId);
        const isDone = surv.status === 2 || Boolean(surv.endDateTime);
        const isInProg = surv.status === 3 || (Boolean(surv.startdateTime) && !surv.endDateTime);
        const survStatus: AssignmentStatus = isDone ? 'completed' : isInProg ? 'in_progress' : 'pending';

        return {
          surveyId: sId,
          title: surv.claimTypeName || surv.surveyTypeName || surv.title || `Survey #${sId}`,
          status: survStatus,
          assignedDate: surv.assignedDate || surv.createdDate || surv.surveyDate || assignment.date || 'Assigned',
          isCurrent: surv.surveyId === assignment.surveyId,
        };
      })
      : [
        {
          surveyId: assignment.surveyId || 101,
          title: assignment.type || 'Primary Claim Survey',
          status: status,
          assignedDate: assignment.date || 'Today',
          isCurrent: true,
        },
      ];

  return (
    <SafeView hideTop style={styles.container}>

      {/* ── 1. Top Header (Crawford Blue) ────────────────────────────── */}
      <Header
        statusBarHidden
        title={`GR No. ${grNo}`}
        onBack={() => navigation.goBack()}
        rightComponent={
          <View style={styles.headerRightActions}>
            <TouchableOpacity
              onPress={handleRefresh}
              style={styles.headerIconButton}
              disabled={refreshing}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              {refreshing ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <RefreshCw size={17} color="#FFFFFF" strokeWidth={2.2} />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setOptionsModalVisible(true)}
              style={styles.headerIconButton}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <MoreVertical size={18} color="#FFFFFF" strokeWidth={2.2} />
            </TouchableOpacity>
          </View>
        }
      />

      {/* ── Top Segmented Tabs (Details / Journey) ─────────────────── */}
      <TabBar
        tabs={[
          { key: 'details', title: 'Details', theme: 'primary' },
          {
            key: 'journey',
            title: 'Journey',
            count: journeyCount > 0 ? journeyCount : undefined,
            theme: 'primary',
          },
        ]}
        activeIndex={activeTab}
        onTabChange={(index) => setActiveTab(index)}
      />

      {/* ── 2. Scrollable Body ───────────────────────────────────────── */}
      <ScrollView
        useThemeBackground={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 110 },
        ]}
      >
        {activeTab === 1 ? (
          <JourneySection grNo={grNo} surveyId={assignment?.surveyId} />
        ) : (
          <>
            {/* A. Hero Overview Card — Aligned with Real GR Details */}
            <View style={[styles.heroCard, getAccentBorder('#1A3C8F')]}>
              <View style={styles.heroCardInner}>
                <View style={styles.heroTopRow}>
                  <View style={styles.claimIdGroup}>
                    <AppText style={styles.claimIdLabel}>CLAIM REFERENCE</AppText>
                    <AppText style={styles.claimIdValue}>{grNo}</AppText>
                  </View>

                  {/* Status Badge */}
                  <TouchableOpacity
                    style={[
                      styles.statusBadgePill,
                      { backgroundColor: statusConfig.bg, borderColor: statusConfig.border },
                    ]}
                    onPress={() => setStatusModalVisible(true)}
                    activeOpacity={0.7}
                  >
                    <View style={[styles.statusDotLive, { backgroundColor: statusConfig.dot }]} />
                    <AppText style={[styles.statusBadgePillText, { color: statusConfig.text }]}>
                      {statusConfig.label}
                    </AppText>
                  </TouchableOpacity>
                </View>

                {/* Incident / Damage Headline & Description */}
                <AppText style={styles.heroDamageHeadline}>{assignment.type || 'Claim Survey Inspection'}</AppText>
                <AppText style={styles.heroDamageDesc}>
                  {assignment.description || 'Survey inspection and loss damage validation assignment.'}
                </AppText>

                {/* Schedule & Metadata Info Strip */}
                <View style={styles.scheduleInfoStrip}>
                  <View style={styles.scheduleItem}>
                    <Calendar size={14} color={Colors.primary} strokeWidth={2.2} />
                    <AppText style={styles.scheduleText}>{assignment.date || 'Scheduled'}</AppText>
                  </View>

                  <View style={styles.scheduleDivider} />

                  <View style={styles.scheduleItem}>
                    <Clock size={14} color={Colors.primary} strokeWidth={2.2} />
                    <AppText style={styles.scheduleText}>
                      {status === 'in_progress'
                        ? formatTimer(elapsedSeconds)
                        : assignment.startDateTime || '00:00:00'}
                    </AppText>
                  </View>

                  <View style={styles.scheduleDivider} />

                  <View style={styles.scheduleItem}>
                    <Layers size={14} color="#059669" strokeWidth={2.2} />
                    <AppText style={[styles.scheduleText, { color: '#065F46' }]}>
                      {displaySurveys.length} {displaySurveys.length === 1 ? 'Survey' : 'Surveys'}
                    </AppText>
                  </View>
                </View>
              </View>
            </View>

            {/* B. Live Timer Card when In Progress */}
            {status === 'in_progress' && (
              <View style={styles.liveTimerCard}>
                <View style={styles.liveTimerPillLeft}>
                  <Clock size={16} color="#2563EB" strokeWidth={2.3} />
                  <AppText style={styles.liveTimerTitle}>Live Inspection Elapsed Time:</AppText>
                </View>
                <AppText style={styles.liveTimerDigits}>{formatTimer(elapsedSeconds)}</AppText>
              </View>
            )}

            {/* Completed Notice Strip */}
            {isCompleted && (
              <View style={styles.completedNoticeStrip}>
                <CheckCircle2 size={16} color="#059669" strokeWidth={2.3} />
                <AppText style={styles.completedNoticeText}>
                  Completed on {assignment.completedDateTime || 'Finalized'}
                </AppText>
              </View>
            )}

            {/* C. Scheduled Virtual Inspection Call (VideoSDK Desk Call) */}
            {meetingList.length > 0 && (
              <View style={styles.sectionCard}>
                <View style={styles.sectionTitleRow}>
                  <View style={[styles.sectionTitleIconBox, { backgroundColor: '#EFF6FF' }]}>
                    <Video size={15} color="#2563EB" strokeWidth={2.3} />
                  </View>
                  <AppText style={styles.sectionTitle}>
                    Scheduled Inspection Calls ({meetingList.length})
                  </AppText>
                </View>

                <View style={{ gap: 10 }}>
                  {meetingList.map((m) => {
                    const { isJoinable, isEnded, statusText, formattedSlot } = getMeetingStatusDetails(m);
                    const scheduleDateStr = m.scheduleDate ? formatUploadedDate(m.scheduleDate) : 'Today';

                    return (
                      <View key={m.meetingId || m.id} style={styles.meetingCardBox}>
                        <View style={styles.meetingHeaderRow}>
                          <AppText style={styles.meetingTitleText}>
                            {m.meetingTitle || 'Virtual Claim Inspection Call'}
                          </AppText>
                          <View
                            style={[
                              styles.meetingStatusTag,
                              isJoinable
                                ? { backgroundColor: '#DCFCE7', borderColor: '#16A34A' }
                                : { backgroundColor: '#F3F4F6', borderColor: '#9CA3AF' },
                            ]}
                          >
                            <AppText
                              style={[
                                styles.meetingStatusTagText,
                                isJoinable ? { color: '#15803D' } : { color: '#4B5563' },
                              ]}
                            >
                              {isJoinable ? '● Live Window' : statusText}
                            </AppText>
                          </View>
                        </View>

                        <View style={styles.meetingInfoList}>
                          <AppText style={styles.meetingInfoRow}>
                            📅 Date: <AppText style={styles.meetingInfoVal}>{scheduleDateStr}</AppText>
                          </AppText>
                          <AppText style={styles.meetingInfoRow}>
                            ⏰ Slot: <AppText style={styles.meetingInfoVal}>{formattedSlot}</AppText>
                          </AppText>
                          <AppText style={styles.meetingInfoRow}>
                            👤 Host: <AppText style={styles.meetingInfoVal}>{m.createdByName || 'Desk Assessor'}</AppText>
                          </AppText>
                        </View>

                        <TouchableOpacity
                          style={[
                            styles.joinMeetingBtn,
                            !isJoinable && styles.disabledJoinBtn,
                          ]}
                          disabled={!isJoinable || meetingLoading}
                          onPress={() => handleJoinMeeting(m)}
                          activeOpacity={0.8}
                        >
                          {meetingLoading ? (
                            <ActivityIndicator color="#FFFFFF" size="small" />
                          ) : (
                            <>
                              <Video size={15} color="#FFFFFF" strokeWidth={2.3} />
                              <AppText style={styles.joinMeetingBtnText}>
                                {isJoinable ? 'Join Live Inspection Call' : statusText}
                              </AppText>
                            </>
                          )}
                        </TouchableOpacity>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}

            {/* D. Insured Customer Details Card */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionTitleRow}>
                <View style={[styles.sectionTitleIconBox, { backgroundColor: '#EFF6FF' }]}>
                  <User size={15} color={Colors.primary} strokeWidth={2.3} />
                </View>
                <AppText style={styles.sectionTitle}>Insured Details</AppText>
              </View>

              <View style={styles.insuredBody}>
                <View style={styles.insuredDetails}>
                  <AppText style={styles.insuredName}>{assignment.insuredName || 'Insured Customer'}</AppText>
                  <AppText style={styles.insuredPhone}>{assignment.insuredPhone || 'No phone provided'}</AppText>
                  {assignment.insuredEmail ? (
                    <AppText style={styles.insuredEmail}>{assignment.insuredEmail}</AppText>
                  ) : null}
                </View>

                {/* Quick 1-Tap Call, SMS Action Buttons */}
                {assignment.insuredPhone ? (
                  <View style={styles.insuredActionsRow}>
                    <TouchableOpacity
                      style={styles.callActionButton}
                      onPress={() => makePhoneCall(assignment.insuredPhone)}
                      activeOpacity={0.8}
                    >
                      <Phone size={13} color="#FFFFFF" strokeWidth={2.4} />
                      <AppText style={styles.callActionButtonText}>Call</AppText>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.smsActionButton}
                      onPress={() => sendSMS(assignment.insuredPhone)}
                      activeOpacity={0.7}
                    >
                      <MessageSquare size={13} color="#0284C7" strokeWidth={2.4} />
                      <AppText style={styles.smsActionButtonText}>SMS</AppText>
                    </TouchableOpacity>
                  </View>
                ) : null}
              </View>

              {/* Insured Registered Address */}
              <View style={styles.insuredAddressRow}>
                <MapPin size={14} color="#64748B" strokeWidth={2.2} />
                <AppText style={styles.insuredAddressText}>
                  {assignment.insuredAddress || assignment.location || 'Location details not specified'}
                </AppText>
              </View>
            </View>

            {/* E. Incident Detail & Site Location Card */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionTitleRow}>
                <View style={[styles.sectionTitleIconBox, { backgroundColor: '#FEF2F2' }]}>
                  <MapPin size={15} color="#DC2626" strokeWidth={2.3} />
                </View>
                <AppText style={styles.sectionTitle}>Incident Detail & Site Location</AppText>
              </View>

              <View style={styles.locationDetailBox}>
                <View style={styles.locationPinCircle}>
                  <MapPin size={16} color="#DC2626" strokeWidth={2.4} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <AppText style={styles.locationAddressText}>
                    {assignment.incidentAddress || assignment.location || 'Incident location pending'}
                  </AppText>
                  <AppText style={styles.locationDateText}>
                    Date: {assignment.incidentDate || assignment.date || 'Pending'}
                  </AppText>
                </View>
              </View>

              {/* Navigation Action Buttons */}
              <View style={styles.mapActionsBar}>
                <TouchableOpacity
                  style={styles.openMapSecondaryBtn}
                  onPress={() =>
                    openMapLocation(
                      assignment.incidentAddress || assignment.location,
                      assignment.insuredName
                    )
                  }
                  activeOpacity={0.7}
                >
                  <Compass size={16} color="#1E293B" strokeWidth={2.2} />
                  <AppText style={styles.openMapSecondaryBtnText}>Open in Maps</AppText>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.navigatePrimaryBtn}
                  onPress={() =>
                    startNavigation(
                      { address: assignment.incidentAddress || assignment.location },
                      'Incident Site'
                    )
                  }
                  activeOpacity={0.8}
                >
                  <Navigation size={16} color="#FFFFFF" strokeWidth={2.4} />
                  <AppText style={styles.navigatePrimaryBtnText}>Get Directions</AppText>
                </TouchableOpacity>
              </View>

              {/* Site Contact Person */}
              {Boolean(assignment.contactName || assignment.contactPhone) && (
                <>
                  <View style={styles.detailDivider} />
                  <AppText style={styles.subSectionTitle}>Site Contact Person</AppText>
                  <View style={styles.contactCardRow}>
                    <View style={styles.contactInfoGroup}>
                      <AppText style={styles.contactName}>{assignment.contactName || 'Workshop Manager'}</AppText>
                      <AppText style={styles.contactPhone}>{assignment.contactPhone || 'No contact phone'}</AppText>
                    </View>

                    {assignment.contactPhone ? (
                      <TouchableOpacity
                        style={styles.contactCallBtn}
                        onPress={() => makePhoneCall(assignment.contactPhone)}
                        activeOpacity={0.8}
                      >
                        <Phone size={13} color="#FFFFFF" strokeWidth={2.3} />
                        <AppText style={styles.contactCallBtnText}>Call</AppText>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </>
              )}
            </View>

            {/* F. All Surveys Hub (Multi-Survey Selector) */}
            <View style={styles.sectionCard}>
              <View style={styles.sectionTitleRow}>
                <View style={[styles.sectionTitleIconBox, { backgroundColor: '#F1F5F9' }]}>
                  <SlidersHorizontal size={15} color="#334155" strokeWidth={2.3} />
                </View>
                <AppText style={styles.sectionTitle}>
                  All Surveys ({displaySurveys.length})
                </AppText>
              </View>

              <AppText style={styles.surveyHelperText}>
                Select a survey to view and manage its uploaded evidence files:
              </AppText>

              <View style={{ gap: 8, marginTop: 8 }}>
                {displaySurveys.map((surv) => {
                  const isSelected = surv.surveyId === (selectedSurveyId || assignment.surveyId);
                  const isSurvCompleted = surv.status === 'completed';
                  const isSurvInProgress = surv.status === 'in_progress';

                  const badgeBg = isSurvCompleted ? '#ECFDF5' : isSurvInProgress ? '#EFF6FF' : '#F3F4F6';
                  const badgeColor = isSurvCompleted ? '#059669' : isSurvInProgress ? '#2563EB' : '#4B5563';
                  const badgeLabel = isSurvCompleted ? 'Completed' : isSurvInProgress ? 'In Progress' : 'Pending';

                  return (
                    <TouchableOpacity
                      key={surv.surveyId}
                      style={[
                        styles.surveyCardItem,
                        isSelected && styles.activeSurveyCardItem,
                      ]}
                      onPress={() => {
                        setSelectedSurveyId(surv.surveyId);
                        fetchJIRDocs(surv.surveyId);
                        showToast(`Switched to Survey #${surv.surveyId}`);
                      }}
                      activeOpacity={0.7}
                    >
                      <View style={styles.surveyTopRow}>
                        <View style={styles.surveyTitleGroup}>
                          <AppText style={styles.surveyCardTitle}>Survey #{surv.surveyId}</AppText>
                          {surv.isCurrent && (
                            <View style={styles.currentSurveyTag}>
                              <AppText style={styles.currentSurveyTagText}>Current</AppText>
                            </View>
                          )}
                          {isSelected && (
                            <View style={styles.viewingSurveyTag}>
                              <AppText style={styles.viewingSurveyTagText}>Viewing</AppText>
                            </View>
                          )}
                        </View>

                        <View style={[styles.surveyStatusPill, { backgroundColor: badgeBg, borderColor: badgeColor }]}>
                          <AppText style={[styles.surveyStatusPillText, { color: badgeColor }]}>{badgeLabel}</AppText>
                        </View>
                      </View>

                      <AppText style={styles.surveySubtitleText}>{surv.title}</AppText>

                      <View style={styles.surveyBottomRow}>
                        <AppText style={styles.surveyAssignedDate}>
                          Assigned: {String(surv.assignedDate).split('T')[0]}
                        </AppText>
                        <AppText style={[styles.surveyActionHint, isSelected && { color: '#0284C7', fontFamily: Fonts.bold }]}>
                          {isSelected ? '✓ Documents displayed' : 'Tap to switch →'}
                        </AppText>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {/* G. Uploaded Documents & Media Evidence Hub */}
            <View style={styles.sectionCard}>
              <View style={styles.docsHeaderRow}>
                <View style={styles.sectionTitleRow}>
                  <View style={[styles.sectionTitleIconBox, { backgroundColor: '#F0FDF4' }]}>
                    <FileText size={15} color="#16A34A" strokeWidth={2.3} />
                  </View>
                  <AppText style={styles.sectionTitle}>
                    Uploaded Documents (Survey #{activeSurveyId || assignment.surveyId || 'JIR'})
                  </AppText>
                </View>

                <View style={styles.docsCountBadge}>
                  <AppText style={styles.docsCountBadgeText}>{uploadedDocs.length} Files</AppText>
                </View>
              </View>

              {uploadedDocs.length === 0 ? (
                <View style={styles.noDocsBox}>
                  <AppText style={styles.noDocsText}>
                    No documents uploaded yet for Survey #{activeSurveyId || assignment.surveyId}.
                  </AppText>
                </View>
              ) : (
                <View style={styles.docListContainer}>
                  {uploadedDocs.map((doc, idx) => {
                    const docType = getDocType(doc);
                    const isImage = docType === 'image';
                    const isPdf = docType === 'pdf';
                    const isVideo = docType === 'video';
                    const isApproved = doc.status === 'Approved';

                    return (
                      <TouchableOpacity
                        key={doc.documentId || idx}
                        style={styles.docItemCard}
                        onPress={() => setActivePreviewFile({ ...doc, computedType: docType })}
                        activeOpacity={0.7}
                      >
                        {/* Thumbnail Box */}
                        <View style={styles.docThumbnailWrapper}>
                          {isImage ? (
                            <Image source={{ uri: doc.uri }} style={styles.docImageThumb} />
                          ) : isPdf ? (
                            <View style={[styles.docTypeBadgeBox, { backgroundColor: '#FEE2E2' }]}>
                              <FileText size={16} color="#DC2626" />
                              <AppText style={[styles.docTypeBadgeText, { color: '#DC2626' }]}>PDF</AppText>
                            </View>
                          ) : isVideo ? (
                            <View style={[styles.docTypeBadgeBox, { backgroundColor: '#F3E8FF' }]}>
                              <Film size={16} color="#9333EA" />
                              <AppText style={[styles.docTypeBadgeText, { color: '#9333EA' }]}>VID</AppText>
                            </View>
                          ) : (
                            <View style={[styles.docTypeBadgeBox, { backgroundColor: '#D1FAE5' }]}>
                              <FileSpreadsheet size={16} color="#059669" />
                              <AppText style={[styles.docTypeBadgeText, { color: '#059669' }]}>XLS</AppText>
                            </View>
                          )}
                        </View>

                        {/* Info */}
                        <View style={styles.docInfoGroup}>
                          <AppText style={styles.docFileName} numberOfLines={1}>
                            {doc.name}
                          </AppText>
                          <View style={styles.docSubMetaRow}>
                            <AppText style={styles.docMetaText}>{doc.size}</AppText>
                            <AppText style={styles.docMetaDivider}>•</AppText>
                            <AppText style={styles.docMetaText}>
                              {doc.date ? String(doc.date).split('T')[0] : 'Uploaded'}
                            </AppText>
                          </View>
                        </View>

                        {/* Status Pill */}
                        <View
                          style={[
                            styles.docStatusPill,
                            isApproved
                              ? { backgroundColor: '#ECFDF5', borderColor: '#10B981' }
                              : { backgroundColor: '#FEF3C7', borderColor: '#F59E0B' },
                          ]}
                        >
                          <AppText
                            style={[
                              styles.docStatusText,
                              { color: isApproved ? '#059669' : '#D97706' },
                            ]}
                          >
                            {doc.status}
                          </AppText>
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}
            </View>
          </>
        )}
      </ScrollView>

      {/* ── 3. Sticky Bottom Action Dock (Matching Production Surveyor Flow) ─ */}
      <View
        style={[
          styles.bottomDock,
          { paddingBottom: insets.bottom > 0 ? insets.bottom + 8 : 16 },
        ]}
      >
        {status === 'pending' && (
          <View style={styles.dockButtonRow}>
            <TouchableOpacity
              style={styles.rejectOutlineDockBtn}
              onPress={() => setRejectModalVisible(true)}
              activeOpacity={0.7}
            >
              <X size={16} color="#DC2626" strokeWidth={2.4} />
              <AppText style={styles.rejectOutlineDockBtnText}>Reject Request</AppText>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.acceptPrimaryDockBtn}
              onPress={handleAcceptRequest}
              activeOpacity={0.8}
            >
              <Check size={16} color="#FFFFFF" strokeWidth={2.5} />
              <AppText style={styles.acceptPrimaryDockBtnText}>Accept Request</AppText>
            </TouchableOpacity>
          </View>
        )}

        {status === 'accepted' && (
          <TouchableOpacity
            style={styles.startSurveyPrimaryDockBtn}
            onPress={handleStartSurvey}
            activeOpacity={0.8}
          >
            <PlayCircle size={18} color="#FFFFFF" strokeWidth={2.3} />
            <AppText style={styles.startSurveyPrimaryDockBtnText}>Start Survey</AppText>
            <ArrowRight size={16} color="#FFFFFF" strokeWidth={2.4} />
          </TouchableOpacity>
        )}

        {status === 'in_progress' && (
          <View style={styles.dockButtonRow}>
            <TouchableOpacity
              style={styles.completeSurveyDockBtn}
              onPress={handleComplete}
              activeOpacity={0.8}
            >
              <View style={styles.completeLeftRow}>
                <View style={styles.completeCheckIconBox}>
                  <Check size={13} color="#FFFFFF" strokeWidth={2.8} />
                </View>
                <AppText style={styles.completeSurveyDockBtnText}>Complete</AppText>
              </View>
              <AppText style={styles.completeTimerDigits}>{formatTimer(elapsedSeconds)}</AppText>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.uploadReportDockBtn}
              onPress={handleUploadReport}
              activeOpacity={0.8}
            >
              <Upload size={16} color="#FFFFFF" strokeWidth={2.3} />
              <AppText style={styles.uploadReportDockBtnText}>Upload Report</AppText>
            </TouchableOpacity>
          </View>
        )}

        {status === 'completed' && (
          <View style={styles.completedDockBar}>
            <View style={styles.completedDockLeft}>
              <CheckCircle2 size={18} color="#059669" strokeWidth={2.4} />
              <AppText style={styles.completedDockTitle}>Survey Finalized</AppText>
            </View>

            <TouchableOpacity
              style={styles.addPhotosDockBtn}
              onPress={handleUploadReport}
              activeOpacity={0.7}
            >
              <Upload size={14} color="#0284C7" strokeWidth={2.3} />
              <AppText style={styles.addPhotosDockBtnText}>Upload Additional Media</AppText>
            </TouchableOpacity>
          </View>
        )}

        {status === 'rejected' && (
          <View style={styles.rejectedDockBar}>
            <AlertTriangle size={18} color="#DC2626" strokeWidth={2.3} />
            <AppText style={styles.rejectedDockText}>Survey Rejected</AppText>
            <TouchableOpacity
              style={styles.reopenSurveyBtn}
              onPress={() => setStatus('pending')}
              activeOpacity={0.7}
            >
              <RotateCcw size={14} color="#DC2626" />
              <AppText style={styles.reopenSurveyBtnText}>Re-open</AppText>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* ── 4. In-App File Preview Modal ─────────────────────────────── */}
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
                {activePreviewFile?.name || 'Document Preview'}
              </AppText>
              <TouchableOpacity
                onPress={() => setActivePreviewFile(null)}
                style={styles.previewCloseBtn}
                activeOpacity={0.7}
              >
                <X size={18} color="#374151" strokeWidth={2.2} />
              </TouchableOpacity>
            </View>

            <View style={styles.previewBody}>
              {activePreviewFile?.computedType === 'image' ? (
                <Image
                  source={{ uri: activePreviewFile.uri }}
                  style={styles.previewImg}
                  resizeMode="contain"
                />
              ) : (
                <View style={styles.pdfPreviewContainer}>
                  {activePreviewFile?.computedType === 'pdf' ? (
                    <FileText size={64} color="#DC2626" strokeWidth={1.8} />
                  ) : activePreviewFile?.computedType === 'video' ? (
                    <Film size={64} color="#9333EA" strokeWidth={1.8} />
                  ) : (
                    <FileSpreadsheet size={64} color="#059669" strokeWidth={1.8} />
                  )}

                  <AppText style={styles.previewDocTypeLabel}>
                    {String(activePreviewFile?.computedType || 'file').toUpperCase()} DOCUMENT
                  </AppText>
                  <AppText style={styles.previewDocNameSub}>{activePreviewFile?.name}</AppText>
                  <AppText style={styles.previewDocMetaSub}>
                    Size: {activePreviewFile?.size} • Status: {activePreviewFile?.status}
                  </AppText>

                  <TouchableOpacity
                    style={styles.openExternalBtn}
                    onPress={() => {
                      if (activePreviewFile?.uri) {
                        viewFileInApp(activePreviewFile.uri, activePreviewFile.name || 'document').catch(() => {
                          Linking.openURL(activePreviewFile.uri).catch(() => {
                            showToast('Viewer', 'Unable to open file in external system viewer.', 'error');
                          });
                        });
                      }
                    }}
                    activeOpacity={0.8}
                  >
                    <ExternalLink size={16} color="#FFFFFF" strokeWidth={2.3} />
                    <AppText style={styles.openExternalText}>Open in System Viewer</AppText>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </View>
      </Modal>

      {/* ── 5. Quick Options Menu Modal ───────────────────────────────── */}
      <Modal
        visible={optionsModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setOptionsModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setOptionsModalVisible(false)}
        >
          <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
            <View style={styles.modalHeader}>
              <View>
                <AppText style={styles.modalTitle}>Survey Quick Options</AppText>
                <AppText style={styles.modalSubtitle}>Actions for GR No. {grNo}</AppText>
              </View>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setOptionsModalVisible(false)}
              >
                <X size={16} color="#64748B" strokeWidth={2.2} />
              </TouchableOpacity>
            </View>

            <View style={{ gap: 8 }}>
              {assignment.insuredPhone ? (
                <TouchableOpacity
                  style={styles.menuItemBox}
                  onPress={() => {
                    setOptionsModalVisible(false);
                    makePhoneCall(assignment.insuredPhone);
                  }}
                  activeOpacity={0.7}
                >
                  <View style={[styles.menuItemIconBox, { backgroundColor: '#EFF6FF' }]}>
                    <Phone size={16} color="#2563EB" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <AppText style={styles.menuItemTitle}>Call Insured Customer</AppText>
                    <AppText style={styles.menuItemDesc}>{assignment.insuredName || assignment.insuredPhone}</AppText>
                  </View>
                </TouchableOpacity>
              ) : null}

              {assignment.insuredPhone ? (
                <TouchableOpacity
                  style={styles.menuItemBox}
                  onPress={() => {
                    setOptionsModalVisible(false);
                    sendSMS(assignment.insuredPhone);
                  }}
                  activeOpacity={0.7}
                >
                  <View style={[styles.menuItemIconBox, { backgroundColor: '#E0F2FE' }]}>
                    <MessageSquare size={16} color="#0284C7" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <AppText style={styles.menuItemTitle}>Send SMS to Insured</AppText>
                    <AppText style={styles.menuItemDesc}>{assignment.insuredPhone}</AppText>
                  </View>
                </TouchableOpacity>
              ) : null}

              <TouchableOpacity
                style={styles.menuItemBox}
                onPress={() => {
                  setOptionsModalVisible(false);
                  startNavigation(
                    { address: assignment.incidentAddress || assignment.location },
                    'Incident Site'
                  );
                }}
                activeOpacity={0.7}
              >
                <View style={[styles.menuItemIconBox, { backgroundColor: '#F0FDF4' }]}>
                  <Navigation size={16} color="#16A34A" />
                </View>
                <View style={{ flex: 1 }}>
                  <AppText style={styles.menuItemTitle}>Navigate to Site</AppText>
                  <AppText style={styles.menuItemDesc}>Turn-by-turn directions to inspection site</AppText>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItemBox}
                onPress={() => {
                  setOptionsModalVisible(false);
                  navigation.navigate('LogExpense', {
                    claimId: assignment.grNo || String(assignment.claimId),
                  });
                }}
                activeOpacity={0.7}
              >
                <View style={[styles.menuItemIconBox, { backgroundColor: '#FAF5FF' }]}>
                  <FileText size={16} color="#9333EA" />
                </View>
                <View style={{ flex: 1 }}>
                  <AppText style={styles.menuItemTitle}>Log Expense for Claim</AppText>
                  <AppText style={styles.menuItemDesc}>Fuel, toll, food and travel expenses</AppText>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* ── 6. Rejection Reason Modal ───────────────────────────────── */}
      <RejectReasonModal
        visible={rejectModalVisible}
        onClose={() => setRejectModalVisible(false)}
        onSubmit={handleRejectSubmit}
        title="Reject Survey Assignment"
        description="Please provide a valid operational reason for rejecting this assignment."
      />

      {/* ── 7. VideoSDK Live Inspection Meeting Modal ───────────────── */}
      {videoSdkData && (
        <MeetingModal
          visible={videoMeetingModalVisible}
          onClose={() => setVideoMeetingModalVisible(false)}
          token={videoSdkData.token}
          meetingId={videoSdkData.meetingId}
          participantId={videoSdkData.participantId}
          name={videoSdkData.name}
          claimId={videoSdkData.claimId}
          claimGrNo={videoSdkData.claimGrNo}
        />
      )}
    </SafeView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  notFoundCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  notFoundText: {
    fontSize: FontSizes.md,
    color: '#64748B',
    textAlign: 'center',
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: Radius.md,
    ...Shadow.button,
  },
  retryBtnText: {
    color: '#FFFFFF',
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerIconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingTop: 12,
    gap: 12,
  },

  // Hero Card
  heroCard: {
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: Colors.white,
    ...Shadow.card,
  },
  heroCardInner: {
    padding: 16,
    paddingLeft: 20,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  claimIdGroup: {
    gap: 2,
  },
  claimIdLabel: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#94A3B8',
    letterSpacing: 0.8,
  },
  claimIdValue: {
    fontSize: FontSizes.lg,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
    letterSpacing: -0.3,
  },
  statusBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  statusBadgePillText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
  },
  heroDamageHeadline: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#1E293B',
    marginBottom: 4,
    lineHeight: 20,
  },
  heroDamageDesc: {
    fontSize: FontSizes.sm,
    color: '#64748B',
    lineHeight: 18,
    marginBottom: 14,
  },
  scheduleInfoStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  scheduleItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  scheduleText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: '#334155',
  },
  scheduleDivider: {
    width: 1,
    height: 14,
    backgroundColor: '#CBD5E1',
  },

  // Common Section Card
  sectionCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    ...Shadow.card,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitleIconBox: {
    width: 26,
    height: 26,
    borderRadius: 7,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },

  // Status & Timer Strip
  statusDotLive: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  liveTimerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EFF6FF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  liveTimerPillLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  liveTimerTitle: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.semiBold,
    color: '#1E40AF',
  },
  liveTimerDigits: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.extraBold,
    color: '#1D4ED8',
    letterSpacing: 0.5,
  },
  completedNoticeStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  completedNoticeText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.semiBold,
    color: '#065F46',
  },

  // Scheduled Meetings Card
  meetingCardBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  meetingHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  meetingTitleText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#1E293B',
    flex: 1,
    marginRight: 8,
  },
  meetingStatusTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  meetingStatusTagText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },
  meetingInfoList: {
    gap: 4,
    marginTop: 8,
  },
  meetingInfoRow: {
    fontSize: FontSizes.xs,
    color: '#64748B',
  },
  meetingInfoVal: {
    color: '#1E293B',
    fontFamily: Fonts.semiBold,
  },
  joinMeetingBtn: {
    marginTop: 10,
    backgroundColor: Colors.primary,
    borderRadius: 10,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    ...Shadow.button,
  },
  disabledJoinBtn: {
    backgroundColor: '#94A3B8',
    elevation: 0,
    shadowOpacity: 0,
  },
  joinMeetingBtnText: {
    color: '#FFFFFF',
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
  },

  // Insured Customer
  insuredBody: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  insuredDetails: {
    flex: 1,
    gap: 3,
  },
  insuredName: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#1E293B',
  },
  insuredPhone: {
    fontSize: FontSizes.sm,
    color: '#64748B',
    fontFamily: Fonts.medium,
  },
  insuredEmail: {
    fontSize: FontSizes.xs,
    color: '#0284C7',
    fontFamily: Fonts.medium,
  },
  insuredActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  callActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#16A34A',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radius.full,
    ...Shadow.button,
  },
  callActionButtonText: {
    color: '#FFFFFF',
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
  },
  smsActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E0F2FE',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.full,
    borderWidth: 1,
    borderColor: '#BAE6FD',
  },
  smsActionButtonText: {
    color: '#0284C7',
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
  },
  insuredAddressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  insuredAddressText: {
    fontSize: FontSizes.xs,
    color: '#475569',
    flex: 1,
    lineHeight: 17,
  },

  // Incident & Location
  locationDetailBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    backgroundColor: '#F8FAFC',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  locationPinCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  locationAddressText: {
    fontSize: FontSizes.sm,
    color: '#1E293B',
    fontFamily: Fonts.semiBold,
    lineHeight: 18,
  },
  locationDateText: {
    fontSize: FontSizes.s9,
    color: '#64748B',
    marginTop: 2,
  },
  mapActionsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
  },
  openMapSecondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  openMapSecondaryBtnText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#1E293B',
  },
  navigatePrimaryBtn: {
    flex: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingVertical: 10,
    borderRadius: 10,
    ...Shadow.button,
  },
  navigatePrimaryBtnText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
  },
  detailDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 12,
  },
  subSectionTitle: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#334155',
    marginBottom: 8,
  },
  contactCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  contactInfoGroup: {
    flex: 1,
    gap: 2,
  },
  contactName: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#1E293B',
  },
  contactPhone: {
    fontSize: FontSizes.xs,
    color: '#64748B',
  },
  contactCallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.full,
  },
  contactCallBtnText: {
    color: '#FFFFFF',
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },

  // All Surveys Hub
  surveyHelperText: {
    fontSize: FontSizes.xs,
    color: '#64748B',
    marginBottom: 4,
  },
  surveyCardItem: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  activeSurveyCardItem: {
    backgroundColor: '#F0F9FF',
    borderColor: '#0284C7',
  },
  surveyTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  surveyTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  surveyCardTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  currentSurveyTag: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  currentSurveyTagText: {
    color: '#FFFFFF',
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },
  viewingSurveyTag: {
    backgroundColor: '#0284C7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  viewingSurveyTagText: {
    color: '#FFFFFF',
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },
  surveyStatusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  surveyStatusPillText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },
  surveySubtitleText: {
    fontSize: FontSizes.xs,
    color: '#475569',
    marginTop: 4,
    lineHeight: 16,
  },
  surveyBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.05)',
  },
  surveyAssignedDate: {
    fontSize: FontSizes.s9,
    color: '#64748B',
  },
  surveyActionHint: {
    fontSize: FontSizes.s9,
    color: '#0059DF',
    fontFamily: Fonts.semiBold,
  },

  // Uploaded Documents Hub
  docsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  docsCountBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  docsCountBadgeText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#475569',
  },
  noDocsBox: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noDocsText: {
    fontSize: FontSizes.sm,
    color: '#94A3B8',
    textAlign: 'center',
  },
  docListContainer: {
    gap: 8,
    marginTop: 6,
  },
  docItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 10,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  docThumbnailWrapper: {
    width: 40,
    height: 40,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  docImageThumb: {
    width: '100%',
    height: '100%',
  },
  docTypeBadgeBox: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  docTypeBadgeText: {
    fontSize: FontSizes.s8,
    fontFamily: Fonts.extraBold,
  },
  docInfoGroup: {
    flex: 1,
    gap: 2,
  },
  docFileName: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.semiBold,
    color: '#0F172A',
  },
  docSubMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  docMetaText: {
    fontSize: FontSizes.s9,
    color: '#64748B',
  },
  docMetaDivider: {
    fontSize: FontSizes.s9,
    color: '#94A3B8',
  },
  docStatusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
    borderWidth: 1,
  },
  docStatusText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },

  // Sticky Bottom Dock
  bottomDock: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingHorizontal: Spacing.lg,
    paddingTop: 12,
    ...Shadow.card,
  },
  dockButtonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  acceptPrimaryDockBtn: {
    flex: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#16A34A',
    paddingVertical: 14,
    borderRadius: 12,
    ...Shadow.button,
  },
  acceptPrimaryDockBtnText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
  },
  rejectOutlineDockBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: 14,
    borderRadius: 12,
  },
  rejectOutlineDockBtnText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#DC2626',
  },
  startSurveyPrimaryDockBtn: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FF4A55',
    paddingVertical: 14,
    borderRadius: 12,
    ...Shadow.button,
  },
  startSurveyPrimaryDockBtnText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
  },
  completeSurveyDockBtn: {
    flex: 1.2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#10B981',
    paddingHorizontal: 16,
    paddingVertical: 13,
    borderRadius: 12,
    ...Shadow.button,
  },
  completeLeftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  completeCheckIconBox: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  completeSurveyDockBtnText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
  },
  completeTimerDigits: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
  },
  uploadReportDockBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.primary,
    paddingVertical: 13,
    borderRadius: 12,
    ...Shadow.button,
  },
  uploadReportDockBtnText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
  },
  completedDockBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  completedDockLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  completedDockTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#065F46',
  },
  addPhotosDockBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.full,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  addPhotosDockBtnText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: '#0284C7',
  },
  rejectedDockBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  rejectedDockText: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#DC2626',
  },
  reopenSurveyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: Radius.full,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  reopenSurveyBtnText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: '#DC2626',
  },

  // In-App File Preview Modal
  previewOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.82)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  previewContainer: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    width: '100%',
    maxHeight: '88%',
    overflow: 'hidden',
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  previewTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    flex: 1,
    marginRight: 10,
  },
  previewCloseBtn: {
    padding: 6,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
  },
  previewBody: {
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 280,
  },
  previewImg: {
    width: '100%',
    height: 360,
    borderRadius: 10,
  },
  pdfPreviewContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  previewDocTypeLabel: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
    marginTop: 16,
  },
  previewDocNameSub: {
    fontSize: FontSizes.sm,
    color: '#475569',
    textAlign: 'center',
    marginTop: 6,
  },
  previewDocMetaSub: {
    fontSize: FontSizes.xs,
    color: '#94A3B8',
    textAlign: 'center',
    marginTop: 4,
  },
  openExternalBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 20,
    backgroundColor: Colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
    ...Shadow.button,
  },
  openExternalText: {
    color: '#FFFFFF',
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
  },

  // Modal Sheet Style (Options)
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: Spacing.xl,
    paddingBottom: Platform.select({ ios: 40, android: 24 }),
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: FontSizes.base,
    fontFamily: Fonts.extraBold,
    color: '#0F172A',
  },
  modalSubtitle: {
    fontSize: FontSizes.xs,
    color: '#64748B',
    marginTop: 2,
  },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuItemBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  menuItemIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuItemTitle: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#1E293B',
  },
  menuItemDesc: {
    fontSize: FontSizes.s9,
    color: '#64748B',
    marginTop: 1,
  },
});
