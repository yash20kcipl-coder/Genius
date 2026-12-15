import { styles } from '../styles';
import { useDispatch, useSelector } from 'react-redux';
import Animated from 'react-native-reanimated';
import { AppDispatch, RootState } from '../../../store/store';
import { AssignmentStatus } from '../../../types';
import { showToast } from '../../../store/actions/toast';
import React, { useEffect, useMemo, useState } from 'react';
import MeetingModal from '../../../components/MeetingModal';
import { PermissionModal } from '../../../components/common';
import { BottomActionDock, VisitSurveyTab } from '../components';
import { viewFileInApp } from '../../../services/fileViewerService';
import { generateVideoSdkToken } from '../../../services/videoSdkService';
import { NativeScrollEvent, NativeSyntheticEvent, View } from 'react-native';
import { getAllClaimJIRDocumentBySurveyIdAction } from '../../../store/actions/document';
import { getMeetingListByClaimIdMobileAction, getMeetingTokenAction, } from '../../../store/actions/meeting';
import type { MockDocumentItem, MockMeetingItem, MockSurveyItem, } from '../../Surveyor/components/SurveyorDetailsMockSection';

type MeetingRecord = MockMeetingItem & {
  meetingToken?: string;
  meetingUrl?: string;
  claimId?: number | string;
};

const EMPTY_DOCS: MockDocumentItem[] = [];

interface Props {
  claimId?: number | string;
  claimGrNo?: string;
  surveyStatus: AssignmentStatus;
  elapsedSeconds: number;
  rawSurveys?: any[];
  activeSurveyId?: number;
  selectedSurveyId: number;
  topInsetOffset?: number;
  actionLoading?: boolean;
  onAccept?: () => void;
  onReject?: () => void;
  onSelectSurvey: (surveyId: number) => void;
  onStartSurvey: () => void;
  onComplete: () => void;
  onUploadReport: () => void;
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
}

export const SurveySection: React.FC<Props> = ({
  claimId,
  claimGrNo,
  surveyStatus,
  elapsedSeconds,
  rawSurveys,
  activeSurveyId,
  selectedSurveyId,
  topInsetOffset = 0,
  actionLoading,
  onAccept,
  onReject,
  onSelectSurvey,
  onStartSurvey,
  onComplete,
  onUploadReport,
  onScroll,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const [meetingLoading, setMeetingLoading] = useState(false);
  const [meetings, setMeetings] = useState<MeetingRecord[]>([]);
  const [videoMeetingModalVisible, setVideoMeetingModalVisible] = useState(false);
  const [pendingMeeting, setPendingMeeting] = useState<MeetingRecord | null>(null);
  const documents = useSelector((s: RootState) => s.assignment.surveyDocuments?.[selectedSurveyId] ?? EMPTY_DOCS);
  const [videoSdkData, setVideoSdkData] = useState<{
    token: string;
    meetingId: string;
    participantId: string;
    name: string;
    claimId?: number | string;
    claimGrNo?: string;
    transcriptionWebhookUrl?: string;
    recordingWebhookUrl?: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    const targetClaimId = Number(claimId);
    if (!targetClaimId || Number.isNaN(targetClaimId)) {
      setMeetings([]);
      return;
    }

    Promise.resolve(dispatch(getMeetingListByClaimIdMobileAction(targetClaimId)))
      .then((res) => {
        if (!active) return;
        if (res && res.status && Array.isArray(res.data)) {
          setMeetings(res.data);
        } else {
          setMeetings([]);
        }
      })
      .catch(() => {
        if (active) setMeetings([]);
      });

    return () => {
      active = false;
    };
  }, [claimId, dispatch]);

  useEffect(() => {
    if (!selectedSurveyId) return;
    Promise.resolve(dispatch(getAllClaimJIRDocumentBySurveyIdAction(selectedSurveyId))).catch(() => { });
  }, [selectedSurveyId, dispatch]);

  const surveys: MockSurveyItem[] = useMemo(() => {
    if (!Array.isArray(rawSurveys)) {
      return [];
    }
    return rawSurveys.map((s: any) => ({
      surveyId: Number(s.surveyId),
      title: s.remark || `Survey #${s.surveyCount ?? s.surveyId}`,
      status:
        s.status === 2 || s.endDateTime
          ? 'completed'
          : s.status === 3
            ? 'in_progress'
            : 'pending',
      assignedDate: s.assignedDate || s.surveyDate || s.startdateTime || '',
      isCurrent: s.surveyId === activeSurveyId,
      notes: s.remark || undefined,
    }));
  }, [rawSurveys, activeSurveyId]);

  const startVideoMeeting = async (meeting: MeetingRecord) => {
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
      let resolvedClaimId = meeting.claimId ?? claimId;
      let resolvedGrNo = claimGrNo || '';
      let recordingWebhookUrl = '';
      let transcriptionWebhookUrl = '';

      try {
        const tokenRes = await dispatch(getMeetingTokenAction(tokenUrlParam));
        if (tokenRes && tokenRes.status && tokenRes.data) {
          let dataObj: any = tokenRes.data;
          if (typeof tokenRes.data === 'string') {
            try {
              dataObj = JSON.parse(tokenRes.data);
            } catch {
              dataObj = { token: tokenRes.data };
            }
          }
          const rawToken =
            dataObj?.token ||
            dataObj?.accessToken ||
            (typeof tokenRes.data === 'string' ? tokenRes.data : '');
          cleanToken =
            typeof rawToken === 'string' ? rawToken.trim().replace(/^"|"$/g, '') : '';
          roomId = String(
            dataObj?.videosdk_meeting_id || dataObj?.roomId || dataObj?.meetingId || roomId
          ).trim();
          participantId = dataObj?.participant_id || '';
          name = dataObj?.name || name;
          resolvedClaimId = dataObj?.claimId || resolvedClaimId;
          transcriptionWebhookUrl = dataObj?.transcription_webhook_url || '';
          recordingWebhookUrl =
            dataObj?.recording_webhook_url || dataObj?.recordingWebhookUrl || '';
          resolvedGrNo = dataObj?.grno || dataObj?.grNo || dataObj?.claimGrNo || resolvedGrNo;
        }
      } catch {
        // Fallback to local token generator below
      }

      if (!cleanToken) {
        cleanToken = generateVideoSdkToken(undefined, undefined, roomId);
      }

      setVideoSdkData({
        token: cleanToken,
        meetingId: roomId,
        participantId,
        name,
        claimId: resolvedClaimId,
        claimGrNo: resolvedGrNo,
        transcriptionWebhookUrl,
        recordingWebhookUrl,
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

  return (
    <View style={{ flex: 1 }}>
      <Animated.ScrollView
        style={{ flex: 1 }}
        scrollEventThrottle={16}
        onScroll={onScroll as any}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingTop: topInsetOffset }]}
      >
        <VisitSurveyTab
          surveys={surveys}
          meetings={meetings}
          surveyStatus={surveyStatus}
          elapsedSeconds={elapsedSeconds}
          meetingLoading={meetingLoading}
          onSelectSurvey={onSelectSurvey}
          selectedSurveyId={selectedSurveyId}
          documents={Array.isArray(documents) ? documents : []}
          onJoinMeeting={(meeting) => setPendingMeeting(meeting)}
          onPreviewFile={(doc) => { void viewFileInApp(doc.uri, doc.name) }}
        />
        <View style={{ height: 84 }} />
      </Animated.ScrollView>

      <BottomActionDock
        onAccept={onAccept}
        onReject={onReject}
        onComplete={onComplete}
        surveyStatus={surveyStatus}
        actionLoading={actionLoading}
        onStartSurvey={onStartSurvey}
        elapsedSeconds={elapsedSeconds}
        onUploadReport={onUploadReport}
      />

      {pendingMeeting ? (
        <PermissionModal
          type="call"
          onCheck={(granted) => {
            const target = pendingMeeting;
            setPendingMeeting(null);
            if (granted) {
              void startVideoMeeting(target);
            }
          }}
          onClose={() => setPendingMeeting(null)}
        />
      ) : null}

      {videoSdkData && (
        <MeetingModal
          name={videoSdkData.name}
          token={videoSdkData.token}
          claimId={videoSdkData.claimId}
          visible={videoMeetingModalVisible}
          meetingId={videoSdkData.meetingId}
          claimGrNo={videoSdkData.claimGrNo}
          participantId={videoSdkData.participantId}
          transcriptionWebhookUrl={videoSdkData.transcriptionWebhookUrl}
          recordingWebhookUrl={videoSdkData.recordingWebhookUrl}
          onClose={() => setVideoMeetingModalVisible(false)}
        />
      )}
    </View>
  );
};

export default SurveySection;
