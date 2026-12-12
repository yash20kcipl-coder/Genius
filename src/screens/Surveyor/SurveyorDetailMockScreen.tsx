import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Image, Platform, Linking, Modal, PermissionsAndroid, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { showToast } from '../../store/actions/toast';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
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
  Mail,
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
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
} from 'lucide-react-native';

import { RootStackParamList, AssignmentStatus } from '../../types';
import { Colors, Radius, Spacing, Shadow, getAccentBorder, Fonts, FontSizes } from '../../theme';
import { Header } from '../../components/common/Header';
import { SafeView } from '../../components/common/SafeView';
import { ScrollView } from '../../components/common/ScrollView';
import RejectReasonModal from '../../components/common/RejectReasonModal';
import MeetingModal from '../../components/MeetingModal';
import {
  makePhoneCall,
  sendSMS,
  sendEmail,
  openMapLocation,
  startNavigation,
  formatTimer,
} from '../../utils';
import { generateVideoSdkToken } from '../../services/videoSdkService';
import { AppText, TabBar, ConfirmationModal } from '../../components/common';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/store';
import { JourneySection } from './components/JourneySection';
import { SurveyorDetailsMockSection } from './components/SurveyorDetailsMockSection';

type Props = NativeStackScreenProps<RootStackParamList, any>;

// ─────────────────────────────────────────────────────────────────────────────
// Streamlined Mock Data — Fully Aligned with Production SurveyorDetail Model
// ─────────────────────────────────────────────────────────────────────────────

interface MockSurvey {
  surveyId: number;
  title: string;
  status: 'pending' | 'in_progress' | 'completed';
  assignedDate: string;
  isCurrent: boolean;
  notes: string;
}

interface MockDocument {
  documentId: number;
  surveyId: number;
  name: string;
  type: 'image' | 'pdf' | 'video' | 'excel';
  size: string;
  uri: string;
  uploadedDateTime: string;
  status: 'Approved' | 'Pending Review';
}

const MOCK_ASSIGNMENT_BASE = {
  id: 'MOCK-CLAIM-10492',
  grNo: 'GR-2025-0814-992',
  claimId: 10492,
  surveyId: 101,
  type: 'Motor Vehicle Collision & Structural Undercarriage Damage',
  description:
    'Front bumper collision with severe impact to radiator housing and structural subframe. Vehicle hydroplaned during monsoon precipitation and collided with median barrier on Western Express Highway.',
  date: 'Mon, 20 Oct 2026',
  insuredName: 'Rajesh Kumar Sharma',
  insuredPhone: '+91 98201 44521',
  insuredEmail: 'rajesh.sharma@example.com',
  insuredAddress: 'Flat 402, Sea Green Heights, Worli Sea Face, Mumbai 400018',
  incidentAddress: 'Pillar 42, Western Express Highway, Near Bandra Flyover, Mumbai 400050',
  incidentDate: 'Mon, 20 Oct 2026 | 09:15 AM',
  contactName: 'Anil Verma (Authorized Workshop Manager)',
  contactPhone: '+91 97110 88231',
  startDateTime: 'Mon, 20 Oct 2026 | 11:30 AM',
  completedDateTime: 'Mon, 20 Oct 2026 | 01:15 PM',
  surveyCount: 3,
};

const MOCK_SURVEYS: MockSurvey[] = [
  {
    surveyId: 101,
    title: 'Spot Inspection & Subframe Check',
    status: 'in_progress',
    assignedDate: '2026-10-20T10:00:00Z',
    isCurrent: true,
    notes: 'Initial damage validation and engine bay inspection.',
  },
  {
    surveyId: 102,
    title: 'Towing & Dismantling Verification',
    status: 'completed',
    assignedDate: '2026-10-18T14:30:00Z',
    isCurrent: false,
    notes: 'Tow recovery validation and radiator dismounting photos.',
  },
  {
    surveyId: 103,
    title: 'Final Re-inspection & Salvage Assessment',
    status: 'pending',
    assignedDate: '2026-10-22T09:00:00Z',
    isCurrent: false,
    notes: 'Post-repair validation and scrap part salvage credit.',
  },
];

const MOCK_DOCUMENTS: MockDocument[] = [
  {
    documentId: 1,
    surveyId: 101,
    name: 'Front_Bumper_Impact_Crush.jpg',
    type: 'image',
    size: '2.4 MB',
    uri: 'https://images.unsplash.com/photo-1605559424843-9e4c228bf1c2?w=800',
    uploadedDateTime: '2026-10-20T11:45:00Z',
    status: 'Approved',
  },
  {
    documentId: 2,
    surveyId: 101,
    name: 'Subframe_Engine_Bay_Scan.mp4',
    type: 'video',
    size: '14.8 MB',
    uri: 'https://www.w3schools.com/html/mov_bbb.mp4',
    uploadedDateTime: '2026-10-20T11:52:00Z',
    status: 'Pending Review',
  },
  {
    documentId: 3,
    surveyId: 101,
    name: 'Crawford_Preliminary_Estimate.pdf',
    type: 'pdf',
    size: '640 KB',
    uri: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    uploadedDateTime: '2026-10-20T12:05:00Z',
    status: 'Approved',
  },
  {
    documentId: 4,
    surveyId: 101,
    name: 'OEM_Replacement_Parts_BOM.xlsx',
    type: 'excel',
    size: '185 KB',
    uri: 'https://example.com/parts.xlsx',
    uploadedDateTime: '2026-10-20T12:15:00Z',
    status: 'Approved',
  },
  {
    documentId: 5,
    surveyId: 101,
    name: 'Chassis_VIN_Punch_Plate.jpg',
    type: 'image',
    size: '1.9 MB',
    uri: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800',
    uploadedDateTime: '2026-10-20T12:20:00Z',
    status: 'Pending Review',
  },
  {
    documentId: 6,
    surveyId: 102,
    name: 'Towing_Service_Bill_And_FIR.pdf',
    type: 'pdf',
    size: '1.1 MB',
    uri: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    uploadedDateTime: '2026-10-18T16:00:00Z',
    status: 'Approved',
  },
  {
    documentId: 7,
    surveyId: 102,
    name: 'Dismantled_Coolant_Radiator.jpg',
    type: 'image',
    size: '3.1 MB',
    uri: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?w=800',
    uploadedDateTime: '2026-10-18T16:20:00Z',
    status: 'Approved',
  },
];

const MOCK_MEETINGS = [
  {
    meetingId: 'vsdk_crawford_live_992',
    meetingTitle: 'Live Virtual Loss Assessment (Desk Video Call)',
    scheduleDate: '2026-10-20',
    slotStartTime: '11:00:00',
    slotEndTime: '18:00:00',
    createdByName: 'Senior Claims Manager (Crawford Desk)',
    meetingStatus: 1, // 1 = Live Window Open
    meetingLink: 'vsdk_crawford_live_992',
  },
  {
    meetingId: 'vsdk_crawford_followup_811',
    meetingTitle: 'Supplementary Estimation Review',
    scheduleDate: '2026-10-21',
    slotStartTime: '15:30:00',
    slotEndTime: '16:00:00',
    createdByName: 'Crawford Technical Head',
    meetingStatus: 0, // Scheduled
    meetingLink: 'vsdk_crawford_followup_811',
  },
];

export default function SurveyorDetailMockScreen({ navigation, route }: Props) {
  const insets = useSafeAreaInsets();
  const routeGrNo = route?.params?.grNo || MOCK_ASSIGNMENT_BASE.grNo;
  const initialStatus: AssignmentStatus = route?.params?.status || 'in_progress';
  const journeyCount = useSelector((s: RootState) => (s.journey.journeysByGr[routeGrNo] ?? []).length);

  // State
  const [activeTab, setActiveTab] = useState<number>(0);
  const [status, setStatus] = useState<AssignmentStatus>(initialStatus);
  const [selectedSurveyId, setSelectedSurveyId] = useState<number>(101);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(2540); // 42m 20s
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Modals
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);
  const [activePreviewFile, setActivePreviewFile] = useState<MockDocument | null>(null);

  // VideoSDK Meeting state
  const [meetingLoading, setMeetingLoading] = useState(false);
  const [videoMeetingModalVisible, setVideoMeetingModalVisible] = useState(false);
  const [videoSdkData, setVideoSdkData] = useState<{
    token: string;
    meetingId: string;
    participantId: string;
    name: string;
    claimId?: number | string;
    claimGrNo?: string;
  } | null>(null);

  // Live Timer
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (status === 'in_progress') {
      timerRef.current = setInterval(() => {
        setElapsedSeconds((sec) => sec + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [status]);

  const mockDocuments = useSelector((s: RootState) => s.mockSurveyor.documents);
  const currentDocs = mockDocuments.filter((doc) => doc.surveyId === selectedSurveyId);
  const isCompleted = status === 'completed';

  // ─────────────────────────────────────────────────────────────────────────
  // Flow Handlers
  // ─────────────────────────────────────────────────────────────────────────

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      showToast('Survey details refreshed');
    }, 600);
  };

  const handleStartSurvey = () => {
    setStatus('in_progress');
    showToast('Survey started! Inspection timer is now live.');
  };

  const handleAcceptRequest = () => {
    setStatus('accepted');
    showToast('Claim assignment accepted. Ready for inspection.');
  };

  const handleRejectSubmit = (reason: string) => {
    setRejectModalVisible(false);
    setStatus('rejected');
    showToast(`Survey rejected: ${reason}`);
  };

  const [completeModalVisible, setCompleteModalVisible] = useState(false);

  const handleComplete = () => {
    setCompleteModalVisible(true);
  };

  const handleUploadReport = () => {
    navigation.navigate('CaptureMediaMock', { grNo: routeGrNo });
  };

  // VideoSDK Permissions & Join Call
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
            'Camera and Microphone permissions are required to join the live inspection call.',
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

  const handleJoinMeeting = async (meeting: any) => {
    const hasPerms = await requestCallPermissions();
    if (!hasPerms) return;

    try {
      setMeetingLoading(true);
      const roomId = meeting.meetingLink || 'vsdk_crawford_live_992';
      const cleanToken = generateVideoSdkToken(undefined, undefined, roomId);

      setVideoSdkData({
        token: cleanToken,
        meetingId: roomId,
        participantId: 'surveyor_mobile_user',
        name: 'Surveyor (Mobile)',
        claimId: MOCK_ASSIGNMENT_BASE.claimId,
        claimGrNo: routeGrNo,
      });
      setVideoMeetingModalVisible(true);
    } catch (e: any) {
      showToast('Error', e?.message || 'Failed to initialize VideoSDK session.', 'error');
    } finally {
      setMeetingLoading(false);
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

  const statusConfig = getStatusBadgeConfig(status);

  return (
    <SafeView hideTop style={styles.container}>

      {/* ── 1. Top Header (Crawford Blue) ────────────────────────────── */}
      <Header
        statusBarHidden
        title={`GR No. ${routeGrNo}`}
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
        activeIndex={activeTab}
        onTabChange={(index) => setActiveTab(index)}
        tabs={[
          { key: 'details', title: 'Details', theme: 'primary' },
          {
            key: 'journey',
            title: 'Journey',
            theme: 'primary',
            count: journeyCount > 0 ? journeyCount : undefined,
          },
        ]}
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
          <JourneySection grNo={routeGrNo} />
        ) : (
          <SurveyorDetailsMockSection
            styles={styles}
            status={status}
            showToast={showToast}
            routeGrNo={routeGrNo}
            surveys={MOCK_SURVEYS}
            meetings={MOCK_MEETINGS}
            formatTimer={formatTimer}
            currentDocs={currentDocs}
            isCompleted={isCompleted}
            statusConfig={statusConfig}
            elapsedSeconds={elapsedSeconds}
            meetingLoading={meetingLoading}
            onJoinMeeting={handleJoinMeeting}
            assignment={MOCK_ASSIGNMENT_BASE}
            selectedSurveyId={selectedSurveyId}
            onSelectSurvey={setSelectedSurveyId}
            onPreviewFile={setActivePreviewFile}
            onOpenStatusModal={() => setStatusModalVisible(true)}
          />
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
              {activePreviewFile?.type === 'image' ? (
                <Image
                  source={{ uri: activePreviewFile.uri }}
                  style={styles.previewImg}
                  resizeMode="contain"
                />
              ) : (
                <View style={styles.pdfPreviewContainer}>
                  {activePreviewFile?.type === 'pdf' ? (
                    <FileText size={64} color="#DC2626" strokeWidth={1.8} />
                  ) : activePreviewFile?.type === 'video' ? (
                    <Film size={64} color="#9333EA" strokeWidth={1.8} />
                  ) : (
                    <FileSpreadsheet size={64} color="#059669" strokeWidth={1.8} />
                  )}

                  <AppText style={styles.previewDocTypeLabel}>
                    {activePreviewFile?.type.toUpperCase()} DOCUMENT
                  </AppText>
                  <AppText style={styles.previewDocNameSub}>{activePreviewFile?.name}</AppText>
                  <AppText style={styles.previewDocMetaSub}>
                    Size: {activePreviewFile?.size} • Status: {activePreviewFile?.status}
                  </AppText>

                  <TouchableOpacity
                    style={styles.openExternalBtn}
                    onPress={() => {
                      if (activePreviewFile?.uri) {
                        Linking.openURL(activePreviewFile.uri).catch(() => {
                          showToast('Viewer', 'Unable to open file in external system viewer.', 'error');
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

      {/* ── 5. Status Selection Modal Sheet ─────────────────────────── */}
      <Modal
        visible={statusModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setStatusModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setStatusModalVisible(false)}
        >
          <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
            <View style={styles.modalHeader}>
              <View>
                <AppText style={styles.modalTitle}>Switch Survey Status</AppText>
                <AppText style={styles.modalSubtitle}>Test & preview each stage of the surveyor workflow</AppText>
              </View>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setStatusModalVisible(false)}
              >
                <X size={16} color="#64748B" strokeWidth={2.2} />
              </TouchableOpacity>
            </View>

            <View style={styles.statusOptionsList}>
              {(['pending', 'accepted', 'in_progress', 'completed', 'rejected'] as AssignmentStatus[]).map((st) => {
                const conf = getStatusBadgeConfig(st);
                const isCurrent = status === st;

                return (
                  <TouchableOpacity
                    key={st}
                    style={[
                      styles.statusOptionItem,
                      { backgroundColor: conf.bg, borderColor: isCurrent ? conf.text : conf.border },
                    ]}
                    onPress={() => {
                      setStatus(st);
                      setStatusModalVisible(false);
                      showToast(`Status switched to ${conf.label}`);
                    }}
                    activeOpacity={0.7}
                  >
                    <View style={styles.statusOptionLeft}>
                      <View style={[styles.statusDotLive, { backgroundColor: conf.dot }]} />
                      <AppText style={[styles.statusOptionText, { color: conf.text }]}>
                        {conf.label}
                      </AppText>
                    </View>
                    {isCurrent && <Check size={16} color={conf.text} strokeWidth={2.5} />}
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* ── 6. Options Menu Modal (Streamlined) ───────────────────────── */}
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
                <AppText style={styles.modalSubtitle}>Actions for GR No. {routeGrNo}</AppText>
              </View>
              <TouchableOpacity
                style={styles.modalCloseBtn}
                onPress={() => setOptionsModalVisible(false)}
              >
                <X size={16} color="#64748B" strokeWidth={2.2} />
              </TouchableOpacity>
            </View>

            <View style={{ gap: 8 }}>
              <TouchableOpacity
                style={styles.menuItemBox}
                onPress={() => {
                  setOptionsModalVisible(false);
                  makePhoneCall(MOCK_ASSIGNMENT_BASE.insuredPhone);
                }}
                activeOpacity={0.7}
              >
                <View style={[styles.menuItemIconBox, { backgroundColor: '#EFF6FF' }]}>
                  <Phone size={16} color="#2563EB" />
                </View>
                <View style={{ flex: 1 }}>
                  <AppText style={styles.menuItemTitle}>Call Insured Customer</AppText>
                  <AppText style={styles.menuItemDesc}>{MOCK_ASSIGNMENT_BASE.insuredName}</AppText>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItemBox}
                onPress={() => {
                  setOptionsModalVisible(false);
                  sendSMS(MOCK_ASSIGNMENT_BASE.insuredPhone);
                }}
                activeOpacity={0.7}
              >
                <View style={[styles.menuItemIconBox, { backgroundColor: '#E0F2FE' }]}>
                  <MessageSquare size={16} color="#0284C7" />
                </View>
                <View style={{ flex: 1 }}>
                  <AppText style={styles.menuItemTitle}>Send SMS to Insured</AppText>
                  <AppText style={styles.menuItemDesc}>{MOCK_ASSIGNMENT_BASE.insuredPhone}</AppText>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItemBox}
                onPress={() => {
                  setOptionsModalVisible(false);
                  startNavigation(
                    { address: MOCK_ASSIGNMENT_BASE.incidentAddress },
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
                  <AppText style={styles.menuItemDesc}>Turn-by-turn directions</AppText>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItemBox}
                onPress={() => {
                  setOptionsModalVisible(false);
                  setStatusModalVisible(true);
                }}
                activeOpacity={0.7}
              >
                <View style={[styles.menuItemIconBox, { backgroundColor: '#FAF5FF' }]}>
                  <SlidersHorizontal size={16} color="#9333EA" />
                </View>
                <View style={{ flex: 1 }}>
                  <AppText style={styles.menuItemTitle}>Change Survey Status</AppText>
                  <AppText style={styles.menuItemDesc}>Test & preview workflow stages</AppText>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* ── 7. Rejection Reason Modal ───────────────────────────────── */}
      <RejectReasonModal
        visible={rejectModalVisible}
        onClose={() => setRejectModalVisible(false)}
        onSubmit={handleRejectSubmit}
        title="Reject Survey Assignment"
        description="Please provide a valid operational reason for rejecting this assignment."
      />

      {/* ── 8. VideoSDK Live Inspection Meeting Modal ───────────────── */}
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

      <ConfirmationModal
        visible={completeModalVisible}
        title="Complete Survey"
        message="Are you sure you want to finalize this inspection? This will lock the on-site survey time."
        confirmText="Finalize Survey"
        secondaryActionText="Upload Media First"
        cancelText="Cancel"
        onConfirm={() => {
          setCompleteModalVisible(false);
          if (timerRef.current) clearInterval(timerRef.current);
          setStatus('completed');
          showToast('Survey marked as completed successfully!');
        }}
        onSecondaryActionPress={() => {
          setCompleteModalVisible(false);
          navigation.navigate('CaptureMediaMock', { grNo: routeGrNo });
        }}
        onClose={() => setCompleteModalVisible(false)}
      />
    </SafeView>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Streamlined Styles matching the premium VisitDetail aesthetic
// ─────────────────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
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
    paddingTop: 0,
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

  // Modal Sheet Style (Status & Options)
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
  statusOptionsList: {
    gap: 8,
  },
  statusOptionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  statusOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusOptionText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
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
