import {
  makePhoneCall,
  sendSMS,
  openMapLocation,
  startNavigation,
} from '../../utils';
import {
  BottomActionDock,
  ClaimPinnedTopBar,
  ClaimHeroCollapsibleBody,
  StatusSelectionModal,
  OptionsMenuModal,
} from './components';
import {
  OverviewSection,
  SurveySection,
  JourneySection,
} from './sections';
import {
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { styles } from './styles';
import { Colors } from '../../theme';
import { VisitStatus } from '../../types/schedule';
import { goBack, navigate } from '../../navigation';
import { showToast } from '../../store/actions/toast';
import { TabView, Route } from 'react-native-tab-view';
import { useDispatch, useSelector } from 'react-redux';
import MeetingModal from '../../components/MeetingModal';
import { AppDispatch, RootState } from '../../store/store';
import { SafeView } from '../../components/common/SafeView';
import { SCHEDULE_MOCK_VISITS } from '../Schedule/mockData';
import { viewFileInApp } from '../../services/fileViewerService';
import { PermissionModal, TabBar } from '../../components/common';
import { openLocationSettings } from '../../utils/locationHelper';
import { AssignmentStatus, RootStackParamList } from '../../types';
import { generateVideoSdkToken } from '../../services/videoSdkService';
import { updateVisitStatusAction } from '../../store/actions/schedule';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useJourneyActions } from '../Surveyor/components/useJourneyActions';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { VehicleSelectionModal } from '../Surveyor/components/VehicleSelectionModal';
import type { MockMeetingItem, MockSurveyItem } from '../Surveyor/components/SurveyorDetailsMockSection';

type Props =
  | NativeStackScreenProps<RootStackParamList, 'ScheduleVisitDetail'>
  | NativeStackScreenProps<RootStackParamList, 'VisitDetail'>;

const MOCK_SURVEYS: MockSurveyItem[] = [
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
    notes: 'Garage dismantling verification completed.',
  },
];

const MOCK_MEETINGS: MockMeetingItem[] = [
  {
    meetingId: 'MTG-8041',
    meetingTitle: 'Live Desk Inspection & Verification',
    scheduleDate: 'Today',
    slotStartTime: '11:30 AM',
    slotEndTime: '12:15 PM',
    createdByName: 'Branch Claims Desk',
    meetingStatus: 1,
    meetingLink: 'vsdk_crawford_live_992',
  },
];

export const VisitDetailScreen = ({ navigation, route }: Props) => {
  const scrollY = useSharedValue(0);
  const layout = useWindowDimensions();
  const visitId = route.params?.visitId;
  const dispatch = useDispatch<AppDispatch>();
  const [tabBarHeight, setTabBarHeight] = useState(64);
  const [collapsibleHeight, setCollapsibleHeight] = useState(120);
  const visits = useSelector((state: RootState) => state.schedule.visits);

  // Match by id or claimId, or fallback to mock visits
  const foundVisit = visits.find(
    (v) => v.id === visitId || v.claimId === visitId
  );
  const fallbackTemplate =
    SCHEDULE_MOCK_VISITS.find(
      (v) => v.id === visitId || v.claimId === visitId
    ) || SCHEDULE_MOCK_VISITS[0];

  const baseVisit = foundVisit || {
    ...fallbackTemplate,
    id: visitId || fallbackTemplate.id,
    claimId: visitId || fallbackTemplate.claimId,
  };

  const visit = {
    ...baseVisit,
    lossType:
      baseVisit.lossType ||
      fallbackTemplate.lossType ||
      SCHEDULE_MOCK_VISITS[0].lossType,
    description:
      baseVisit.description ||
      fallbackTemplate.description ||
      SCHEDULE_MOCK_VISITS[0].description,
    insuredEmail:
      baseVisit.insuredEmail ||
      fallbackTemplate.insuredEmail ||
      SCHEDULE_MOCK_VISITS[0].insuredEmail,
    contactName:
      baseVisit.contactName ||
      fallbackTemplate.contactName ||
      SCHEDULE_MOCK_VISITS[0].contactName,
    contactPhone:
      baseVisit.contactPhone ||
      fallbackTemplate.contactPhone ||
      SCHEDULE_MOCK_VISITS[0].contactPhone,
  };

  const grNo = visit.claimId || visit.id;
  const {
    journeys,
    activeJourney,
    locating: journeyLocating,
    vehicleMode,
    setVehicleMode,
    vehicleModalVisible,
    setVehicleModalVisible,
    permissionModalVisible,
    setPermissionModalVisible,
    handleOpenVehicleModal,
    handleStartJourney,
    handleStopJourney,
  } = useJourneyActions(grNo);
  const journeyCount = journeys.length;
  const mockDocuments = useSelector((s: RootState) => s.mockSurveyor.documents);

  const [activeTab, setActiveTab] = useState(0);
  const [currentStatus, setCurrentStatus] = useState<VisitStatus>(
    visit.status || 'on_time'
  );
  const [surveyStatus, setSurveyStatus] = useState<AssignmentStatus>(
    visit.status === 'completed' ? 'completed' : 'accepted'
  );
  const [selectedSurveyId, setSelectedSurveyId] = useState<number>(101);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [optionsModalVisible, setOptionsModalVisible] = useState(false);

  useEffect(() => {
    if (visit.status === 'completed') {
      setSurveyStatus('completed');
      setCurrentStatus('completed');
    }
  }, [visit.status]);

  // VideoSDK Meeting state
  const [meetingLoading, setMeetingLoading] = useState(false);
  const [pendingMeeting, setPendingMeeting] = useState<MockMeetingItem | null>(null);
  const [videoMeetingModalVisible, setVideoMeetingModalVisible] =
    useState(false);
  const [videoSdkData, setVideoSdkData] = useState<{
    token: string;
    meetingId: string;
    participantId: string;
    name: string;
    claimId?: number | string;
    claimGrNo?: string;
  } | null>(null);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (surveyStatus === 'in_progress') {
      timerRef.current = setInterval(() => {
        setElapsedSeconds((sec) => sec + 1);
      }, 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [surveyStatus]);

  const currentDocs = mockDocuments.filter(
    (doc) => doc.surveyId === selectedSurveyId
  );

  const handleCall = (phoneNumber?: string) => {
    makePhoneCall(phoneNumber || visit.insuredPhone);
  };

  const handleSendSMS = (phoneNumber?: string) => {
    sendSMS(phoneNumber || visit.insuredPhone);
  };

  const handleOpenMap = () => {
    openMapLocation(visit.lossLocation, visit.insuredName);
  };

  const handleStartNavigation = () => {
    startNavigation(visit.lossLocation, visit.insuredName || 'Survey Site');
  };

  const handleSelectStatus = (newStatus: VisitStatus) => {
    setCurrentStatus(newStatus);
    if (newStatus === 'completed') {
      setSurveyStatus('completed');
    }
    dispatch(updateVisitStatusAction(visit.id, newStatus));
    setStatusModalVisible(false);
    showToast(
      `Visit status updated to ${newStatus.replace('_', ' ').toUpperCase()}`
    );
  };

  const handleStartInspection = () => {
    setSurveyStatus('in_progress');
    setActiveTab(1);
    showToast('Inspection started! Timer is now live.');
  };

  const handleUploadReport = () => {
    navigation.navigate('CaptureMediaMock', { grNo, visitId: visit.id });
  };

  const handleComplete = () => {
    navigation.navigate('CaptureMediaMock', { grNo, visitId: visit.id });
  };

  const startVideoMeeting = (meeting: MockMeetingItem) => {
    try {
      setMeetingLoading(true);
      const roomId = meeting.meetingLink || 'vsdk_crawford_live_992';
      const cleanToken = generateVideoSdkToken(undefined, undefined, roomId);
      setVideoSdkData({
        token: cleanToken,
        meetingId: roomId,
        participantId: 'surveyor_mobile_user',
        name: 'Surveyor (Mobile)',
        claimId: visit.claimId,
        claimGrNo: grNo,
      });
      setVideoMeetingModalVisible(true);
    } catch (e: any) {
      showToast(
        'Error',
        e?.message || 'Failed to initialize VideoSDK session.',
        'error'
      );
    } finally {
      setMeetingLoading(false);
    }
  };

  const handleJoinMeeting = (meeting: MockMeetingItem) => {
    setPendingMeeting(meeting);
  };

  const routes = useMemo<Route[]>(
    () => [
      { key: 'overview', title: 'Overview' },
      { key: 'survey', title: 'Survey' },
      { key: 'journey', title: 'Journey' },
    ],
    []
  );

  const handleTabScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      const y = event.contentOffset.y;
      scrollY.value = y > 0 ? y : 0;
    },
  });

  const handleTabChange = useCallback(
    (index: number) => {
      setActiveTab(index);
      scrollY.value = withTiming(0, { duration: 220 });
    },
    [scrollY]
  );

  const stickyTabBarAnimatedStyle = useAnimatedStyle(() => {
    if (collapsibleHeight <= 0) {
      return {};
    }
    return {
      transform: [
        {
          translateY: interpolate(
            scrollY.value,
            [0, collapsibleHeight],
            [0, -collapsibleHeight],
            Extrapolation.CLAMP
          ),
        },
      ],
    };
  }, [collapsibleHeight]);

  const topInsetOffset = collapsibleHeight + tabBarHeight;

  const renderScene = useCallback(
    ({ route: tabRoute }: { route: Route }) => {
      switch (tabRoute.key) {
        case 'overview':
          return (
            <OverviewSection
              visit={visit}
              onCall={handleCall}
              onSendSMS={handleSendSMS}
              onOpenMap={handleOpenMap}
              currentStatus={currentStatus}
              onScroll={handleTabScroll as any}
              topInsetOffset={topInsetOffset + 5}
              onStartNavigation={handleStartNavigation}
            />
          );
        case 'survey':
          return (
            <SurveySection
              surveys={MOCK_SURVEYS}
              documents={currentDocs}
              meetings={MOCK_MEETINGS}
              surveyStatus={surveyStatus}
              elapsedSeconds={elapsedSeconds}
              meetingLoading={meetingLoading}
              onScroll={handleTabScroll as any}
              onJoinMeeting={handleJoinMeeting}
              topInsetOffset={topInsetOffset + 5}
              selectedSurveyId={selectedSurveyId}
              onPreviewFile={(doc) => {
                void viewFileInApp(doc.uri, doc.name);
              }}
              onSelectSurvey={(id) => {
                setSelectedSurveyId(id);
                showToast(`Switched to Survey #${id}`);
              }}
            />
          );
        case 'journey':
          return (
            <JourneySection
              grNo={grNo}
              onScroll={handleTabScroll as any}
              topInsetOffset={topInsetOffset + 5}
            />
          );
        default:
          return null;
      }
    },
    [
      visit,
      currentStatus,
      surveyStatus,
      elapsedSeconds,
      currentDocs,
      selectedSurveyId,
      meetingLoading,
      grNo,
      topInsetOffset,
      handleTabScroll,
    ]
  );

  return (
    <SafeView hideTop style={styles.container}>
      {/* Pinned Navy Top Bar */}
      <ClaimPinnedTopBar
        onBack={() => goBack()}
        onOpenOptions={() => setOptionsModalVisible(true)}
      />

      {/* Body with Collapsible Hero + Sticky TabBar + Swipeable Scenes */}
      <View style={styles.tabViewBody}>
        <TabView
          swipeEnabled={true}
          renderScene={renderScene}
          renderTabBar={() => null}
          onIndexChange={handleTabChange}
          initialLayout={{ width: layout.width }}
          navigationState={{ index: activeTab, routes }}
        />

        <ClaimHeroCollapsibleBody
          visit={visit}
          scrollY={scrollY}
          currentStatus={currentStatus}
          collapsibleHeight={collapsibleHeight}
          onMeasureHeight={setCollapsibleHeight}
          onOpenStatusModal={() => setStatusModalVisible(true)}
        />

        <Animated.View
          onLayout={(e) => {
            const h = e.nativeEvent.layout.height;
            if (h > 0 && Math.abs(h - tabBarHeight) > 1) {
              setTabBarHeight(h);
            }
          }}
          style={[
            styles.stickyTabBarOverlay,
            { top: collapsibleHeight },
            stickyTabBarAnimatedStyle,
          ]}
        >
          <TabBar
            activeIndex={activeTab}
            onTabChange={handleTabChange}
            trackStyle={styles.tabBarTrack}
            containerStyle={styles.tabBarContainer}
            activeTabStyle={styles.tabBarActivePill}
            tabs={[
              {
                key: 'overview',
                title: 'Overview',
                activeBgColor: Colors.white,
                activeTextColor: Colors.primary,
                inactiveTextColor: '#475569',
              },
              {
                key: 'survey',
                title: 'Survey',
                activeBgColor: Colors.white,
                activeTextColor: Colors.primary,
                inactiveTextColor: '#475569',
                count: currentDocs.length > 0 ? currentDocs.length : undefined,
              },
              {
                key: 'journey',
                title: 'Journey',
                activeBgColor: Colors.white,
                activeTextColor: Colors.primary,
                inactiveTextColor: '#475569',
                count: journeyCount > 0 ? journeyCount : undefined,
              },
            ]}
          />
        </Animated.View>
      </View>

      {/* Persistent State-Aware Bottom Action Dock */}
      <BottomActionDock
        surveyStatus={surveyStatus}
        isJourneyTab={activeTab === 2}
        elapsedSeconds={elapsedSeconds}
        journeyLoading={journeyLocating}
        onStopJourney={handleStopJourney}
        onUploadReport={handleUploadReport}
        onStartSurvey={handleStartInspection}
        onStartJourney={handleOpenVehicleModal}
        hasActiveJourney={Boolean(activeJourney)}
        onProposeDate={() => navigate('Availability')}
        onComplete={handleComplete}
        onReopen={() => {
          setSurveyStatus('in_progress');
          setCurrentStatus('on_time');
          setActiveTab(1);
        }}
      />

      {/* Journey Vehicle Selection & Location Permission Modals */}
      <VehicleSelectionModal
        vehicleMode={vehicleMode}
        locating={journeyLocating}
        onSelectMode={setVehicleMode}
        visible={vehicleModalVisible}
        onConfirm={handleStartJourney}
        onClose={() => setVehicleModalVisible(false)}
      />

      <PermissionModal
        type="location"
        visible={permissionModalVisible}
        onClose={() => setPermissionModalVisible(false)}
        onPrimaryPress={() => {
          setPermissionModalVisible(false);
          void openLocationSettings();
        }}
      />

      {pendingMeeting ? (
        <PermissionModal
          type="call"
          onCheck={(granted) => {
            const target = pendingMeeting;
            setPendingMeeting(null);
            if (granted) {
              startVideoMeeting(target);
            }
          }}
          onClose={() => setPendingMeeting(null)}
        />
      ) : null}

      {/* Status Selection Modal */}
      <StatusSelectionModal
        visible={statusModalVisible}
        currentStatus={currentStatus}
        onSelectStatus={handleSelectStatus}
        onClose={() => setStatusModalVisible(false)}
      />

      {/* Options Menu Modal */}
      <OptionsMenuModal
        onCallInsured={handleCall}
        visible={optionsModalVisible}
        onClose={() => setOptionsModalVisible(false)}
        onMarkCompleted={() => handleSelectStatus('completed')}
        onProposeDate={() => navigation.navigate('Availability')}
        onLogExpense={() => {
          navigation.navigate('LogExpense', {
            claimId: visit.claimId,
            visitId: visit.id,
          });
        }}
      />

      {/* VideoSDK Meeting Modal */}
      {videoSdkData && (
        <MeetingModal
          name={videoSdkData.name}
          token={videoSdkData.token}
          claimId={videoSdkData.claimId}
          visible={videoMeetingModalVisible}
          meetingId={videoSdkData.meetingId}
          claimGrNo={videoSdkData.claimGrNo}
          participantId={videoSdkData.participantId}
          onClose={() => setVideoMeetingModalVisible(false)}
        />
      )}
    </SafeView>
  );
};

export default VisitDetailScreen;
