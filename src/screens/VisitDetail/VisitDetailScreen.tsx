import {
  ClaimPinnedTopBar,
  VisitDetailSkeleton,
  ClaimHeroCollapsibleBody,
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
import { goBack } from '../../navigation';
import { useInspectionTimer } from '../../hooks';
import { TabBar } from '../../components/common';
import { showToast } from '../../store/actions/toast';
import { TabView, Route } from 'react-native-tab-view';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../store/store';
import { SafeView } from '../../components/common/SafeView';
import { AssignmentStatus, RootStackParamList } from '../../types';
import { LOBType, VisitItem, VisitStatus } from '../../types/schedule';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  acceptAssignmentAction,
  fetchSurveyDetailsAction,
  rejectAssignmentAction,
  setInProgressAction,
} from '../../store/actions/assignment';
import RejectReasonModal from '../../components/common/RejectReasonModal';

type Props =
  | NativeStackScreenProps<RootStackParamList, 'ScheduleVisitDetail'>
  | NativeStackScreenProps<RootStackParamList, 'VisitDetail'>;

export const VisitDetailScreen = ({ navigation, route }: Props) => {
  const visitDetail = route.params;
  const scrollY = useSharedValue(0);
  const routes = useMemo<Route[]>(
    () => [
      { key: 'overview', title: 'Overview' },
      { key: 'survey', title: 'Survey' },
      { key: 'journey', title: 'Journey' },
    ],
    []
  );
  const layout = useWindowDimensions();
  const dispatch = useDispatch<AppDispatch>();
  const [activeTab, setActiveTab] = useState(0);
  const [tabBarHeight, setTabBarHeight] = useState(64);
  const visitId = visitDetail?.id ?? visitDetail?.visitId;
  const [collapsibleHeight, setCollapsibleHeight] = useState(120);
  const liveAssignment = useSelector((state: RootState) => state.assignment.assignments.find((a) => a.id === visitId));

  const source = { ...visitDetail, ...liveAssignment }

  const visit: VisitItem = useMemo(
    () => ({
      distance: '',
      coSurveyors: [],
      insuranceCompany: '',
      adminInstructions: '',
      id: source?.id || '',
      time: source?.date || '',
      grNo: source?.grNo || '',
      lossType: source?.type || '',
      date: source?.rawSurveyDate || '',
      activeStatus: source?.status,
      lob: (source?.type || '') as LOBType,
      claimId: String(source?.claimId ?? ''),
      lossLocation: {
        address: source?.location || '',
        city: '',
        state: '',
        latitude: 0,
        longitude: 0,
      },
      activeSurveyId: source?.surveyId,
      description: source?.description || '',
      insuredName: source?.insuredName || '',
      contactName: source?.contactName || '',
      insuredPhone: source?.insuredPhone || '',
      insuredEmail: source?.insuredEmail || '',
      contactPhone: source?.contactPhone || '',
      rawStartDateTime: source?.rawStartDateTime,
      insuredAddress: source?.insuredAddress || '',
      status: source?.status === 'completed' ? 'completed' : 'on_time',
      isCompleted: source?.status === 'completed' || Boolean(source?.surveyEndDateTime),
      resolvedStatus: source?.status === 'completed' || Boolean(source?.surveyEndDateTime) ? 'completed' : source?.status
    }), [source]);

  const rawSurveys = liveAssignment?.surveys ?? visitDetail?.surveys;

  const [detailsLoading, setDetailsLoading] = useState(Boolean(visit.id));
  const [rejectModalVisible, setRejectModalVisible] = useState(false);
  const [requestActionLoading, setRequestActionLoading] = useState(false);
  const [currentStatus, setCurrentStatus] = useState<VisitStatus>(visit.status || 'on_time');
  const [surveyStatus, setSurveyStatus] = useState<AssignmentStatus>(visit.resolvedStatus || 'accepted');
  const { elapsedSeconds, stopTimer } = useInspectionTimer(surveyStatus, visit?.rawStartDateTime);
  const [selectedSurveyId, setSelectedSurveyId] = useState<number>(visit?.activeSurveyId ?? (Array.isArray(rawSurveys) && rawSurveys.length > 0 ? Number(rawSurveys[rawSurveys.length - 1].surveyId) : 0));

  useEffect(() => {
    if (visit?.resolvedStatus) {
      setSurveyStatus(visit.resolvedStatus);
      setCurrentStatus(visit.resolvedStatus === 'completed' ? 'completed' : 'on_time');
    }
  }, [visit]);

  useEffect(() => {
    if (visit?.activeSurveyId) {
      setSelectedSurveyId(visit?.activeSurveyId);
    } else if (Array.isArray(rawSurveys) && rawSurveys.length > 0) {
      setSelectedSurveyId(Number(rawSurveys[rawSurveys.length - 1].surveyId));
    }
  }, [visit?.activeSurveyId, rawSurveys]);

  useEffect(() => {
    let active = true;
    if (!visit.id) {
      setDetailsLoading(false);
      return;
    }

    setDetailsLoading(true);
    Promise.resolve(dispatch(fetchSurveyDetailsAction(visit.id))).finally(() => {
      if (active) {
        setDetailsLoading(false);
      }
    });

    return () => { active = false };
  }, [visit.id, dispatch]);

  const handleStartInspection = async () => {
    await dispatch(
      setInProgressAction(
        visit.id,
        selectedSurveyId || visit.activeSurveyId,
        setActiveTab,
        setSurveyStatus
      )
    );
  };

  const handleUploadReport = () => {
    navigation.navigate('CaptureMedia', { grNo: visit.grNo, visitId: visit.id });
  }

  const handleComplete = useCallback(() => {
    stopTimer();
    navigation.navigate('CaptureMedia', { grNo: visit.grNo, visitId: visit.id });
  }, [navigation, stopTimer, visit.grNo, visit.id]);

  const handleAcceptRequest = useCallback(async () => {
    const userId = (globalThis as any).userId;
    const requestId = Number(liveAssignment?.id || visit.id);
    if (!userId || !requestId) return;

    setRequestActionLoading(true);
    try {
      const success = await dispatch(acceptAssignmentAction(userId, requestId));
      if (success) {
        setSurveyStatus('accepted');
        showToast('Assignment accepted');
      }
    } finally {
      setRequestActionLoading(false);
    }
  }, [dispatch, liveAssignment?.id, visit.id]);

  const handleRejectSubmit = useCallback(
    async (reason: string) => {
      const userId = (globalThis as any).userId;
      const requestId = Number(liveAssignment?.id || visit.id);
      if (!userId || !requestId) return;

      setRejectModalVisible(false);
      setRequestActionLoading(true);
      try {
        const success = await dispatch(
          rejectAssignmentAction(userId, requestId, reason)
        );
        if (success) {
          setSurveyStatus('rejected');
          goBack();
        }
      } finally {
        setRequestActionLoading(false);
      }
    },
    [dispatch, liveAssignment?.id, visit.id]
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
              currentStatus={currentStatus}
              surveyStatus={surveyStatus}
              elapsedSeconds={elapsedSeconds}
              actionLoading={requestActionLoading}
              onAccept={handleAcceptRequest}
              onReject={() => setRejectModalVisible(true)}
              onStartSurvey={handleStartInspection}
              onComplete={handleComplete}
              onUploadReport={handleUploadReport}
              onScroll={handleTabScroll as any}
              topInsetOffset={topInsetOffset + 15}
            />
          );
        case 'survey':
          return (
            <SurveySection
              claimGrNo={visit.grNo}
              rawSurveys={rawSurveys}
              surveyStatus={surveyStatus}
              onComplete={handleComplete}
              onAccept={handleAcceptRequest}
              elapsedSeconds={elapsedSeconds}
              onScroll={handleTabScroll as any}
              onUploadReport={handleUploadReport}
              topInsetOffset={topInsetOffset + 15}
              selectedSurveyId={selectedSurveyId}
              onStartSurvey={handleStartInspection}
              activeSurveyId={visit?.activeSurveyId}
              actionLoading={requestActionLoading}
              onReject={() => setRejectModalVisible(true)}
              claimId={visitDetail?.claimId ?? visit.claimId}
              onSelectSurvey={(id) => {
                setSelectedSurveyId(id);
                showToast(`Switched to Survey #${id}`);
              }}
            />
          );
        case 'journey':
          return (
            <JourneySection
              visitId={visit.id || ''}
              onScroll={handleTabScroll as any}
              topInsetOffset={topInsetOffset + 15}
              surveyId={selectedSurveyId || visit?.activeSurveyId}
              isClaimActive={surveyStatus !== 'completed' && surveyStatus !== 'rejected'}
            />
          );
        default:
          return null;
      }
    },
    [
      visit,
      visitDetail?.claimId,
      currentStatus,
      surveyStatus,
      elapsedSeconds,
      rawSurveys,
      selectedSurveyId,
      topInsetOffset,
      handleTabScroll,
      requestActionLoading,
      handleAcceptRequest,
      handleStartInspection,
      handleComplete,
      handleUploadReport,
    ]
  );

  return (
    <SafeView hideTop style={styles.container}>
      {/* Pinned Navy Top Bar */}
      <ClaimPinnedTopBar onBack={() => goBack()} />

      {/* Body with Collapsible Hero + Sticky TabBar + Swipeable Scenes */}
      {detailsLoading ? (
        <VisitDetailSkeleton />
      ) : (
        <>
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
              surveyStatus={surveyStatus}
              collapsibleHeight={collapsibleHeight}
              onMeasureHeight={setCollapsibleHeight}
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
                  },
                  {
                    key: 'journey',
                    title: 'Journey',
                    activeBgColor: Colors.white,
                    activeTextColor: Colors.primary,
                    inactiveTextColor: '#475569',
                  },
                ]}
              />
            </Animated.View>
          </View>
        </>
      )}

      <RejectReasonModal
        visible={rejectModalVisible}
        onClose={() => setRejectModalVisible(false)}
        onSubmit={handleRejectSubmit}
      />
    </SafeView>
  );
};

export default VisitDetailScreen;
