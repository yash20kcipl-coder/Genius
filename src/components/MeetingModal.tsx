import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Modal, View, TouchableOpacity, TouchableWithoutFeedback, StyleSheet, SafeAreaView, ScrollView, StatusBar, Alert, ActivityIndicator, Platform, BackHandler } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  MeetingProvider,
  useMeeting,
  useParticipant,
  usePubSub,
  RTCView,
  MediaStream,
  register,
  createCameraVideoTrack,
  useTranscription,
} from '@videosdk.live/react-native-sdk';
import { mediaDevices } from '@videosdk.live/react-native-webrtc';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../store/store';
import { saveDocumentAction } from '../store/actions/document';
import { saveMeetingDocumentAction, meetingEndAction } from '../store/actions/meeting';
import RNFS from 'react-native-fs';
import ViewShot from 'react-native-view-shot';
import {
  Camera,
  SwitchCamera,
  Mic,
  MicOff,
  Video,
  VideoOff,
  LogOut,
  Layers,
  ShieldCheck,
  Users,
  X,
  PhoneOff,
  Info,
  FileText,
  MessageSquare,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
} from 'lucide-react-native';
import { Fonts, FontSizes } from '../theme';
import { AppText } from './common';

// Register VideoSDK services
register();

interface MeetingModalProps {
  visible: boolean;
  onClose: () => void;
  token?: string;
  meetingId: string;
  participantId?: string;
  name?: string;
  claimId?: number | string;
  assignment?: any;
  userEmail?: string;
  transcriptionWebhookUrl?: string;
  recordingWebhookUrl?: string;
  claimGrNo?: string;
}

const getStreamUrl = (stream: any) => {
  if (!stream) return null;
  try {
    if (typeof stream.toURL === 'function') {
      return stream.toURL();
    }
    if (stream.track) {
      return new MediaStream([stream.track]).toURL();
    }
  } catch (e) {
    console.error('Failed to get stream URL:', e);
  }
  return null;
};

// Custom Dynamic Participant View Component
const ParticipantView = ({
  participantId,
  onCapture,
  capturingId,
  zOrder = 0,
}: {
  participantId: string;
  onCapture?: (participantId: string, captureViewFn?: () => Promise<string>) => void;
  capturingId?: string | null;
  zOrder?: number;
}) => {
  const { webcamStream, webcamOn, displayName, isLocal } = useParticipant(participantId);
  const viewShotRef = useRef<any>(null);

  const streamUrl = webcamOn && webcamStream ? getStreamUrl(webcamStream) : null;
  const isCapturing = capturingId === participantId;

  const handleCaptureView = async (): Promise<string> => {
    if (viewShotRef.current && typeof viewShotRef.current.capture === 'function') {
      return await viewShotRef.current.capture();
    }
    throw new Error('ViewShot reference not initialized');
  };

  return (
    <ViewShot
      ref={viewShotRef}
      options={{ format: 'jpg', quality: 0.9 }}
      style={styles.participantContainer}
    >
      {streamUrl ? (
        <RTCView
          streamURL={streamUrl}
          objectFit="cover"
          style={styles.rtcView}
          mirror={isLocal}
          zOrder={zOrder || (isLocal ? 1 : 0)}
        />
      ) : (
        <View style={styles.avatarCircle}>
          <AppText style={styles.avatarText}>
            {displayName
              ? displayName
                .split(' ')
                .map((n) => n[0])
                .join('')
                .substring(0, 2)
                .toUpperCase()
              : 'P'}
          </AppText>
        </View>
      )}

      <View style={styles.participantNameBadge}>
        <AppText style={styles.participantNameText}>
          {displayName} {isLocal ? '(you)' : ''}
        </AppText>
      </View>

      {onCapture && !isLocal && (
        <TouchableOpacity
          style={styles.participantCaptureBtn}
          onPress={() => onCapture(participantId, handleCaptureView)}
          disabled={isCapturing}
          activeOpacity={0.8}
        >
          {isCapturing ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Camera size={13} color="#FFFFFF" />
              <AppText style={styles.participantCaptureBtnText}>Capture</AppText>
            </View>
          )}
        </TouchableOpacity>
      )}
    </ViewShot>
  );
};

// In-Call Room Content Component
const MeetingRoomView = ({
  onLeave,
  assignment,
  claimId,
  meetingId,
  userEmail,
  token,
  transcriptionWebhookUrl,
  recordingWebhookUrl,
  claimGrNo,
}: {
  onLeave: () => void;
  assignment?: any;
  claimId?: number | string;
  meetingId: string;
  userEmail?: string;
  token?: string;
  transcriptionWebhookUrl?: string;
  recordingWebhookUrl?: string;
  claimGrNo?: string;
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const insets = useSafeAreaInsets();
  const isJoinedRef = useRef(false);
  const [currentCaption, setCurrentCaption] = useState<{ name: string; text: string } | null>(null);
  const [captionList, setCaptionList] = useState<Array<{ id: string; name: string; text: string; timestamp: number }>>([]);

  const awsDirPath = useMemo(() => {
    return `${claimGrNo || ''}/meeting`;
  }, [claimGrNo]);

  const { startTranscription, stopTranscription } = useTranscription({
    onTranscriptionText: (data) => {
      console.log('Transcription text payload:', data);
      if (data && data.text) {
        const newCaption = {
          id: `${data.participantId || 'anon'}_${Date.now()}_${Math.random()}`,
          name: data.participantName || 'Participant',
          text: data.text,
          timestamp: Date.now(),
        };
        setCurrentCaption({ name: newCaption.name, text: newCaption.text });
        setCaptionList((prev) => [...prev, newCaption]);
      }
    },
  });

  useEffect(() => {
    if (currentCaption) {
      const timer = setTimeout(() => {
        setCurrentCaption(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [currentCaption]);

  const [customAlert, setCustomAlert] = useState<{
    visible: boolean;
    title: string;
    message: string;
    type?: 'confirm' | 'error' | 'success' | 'info';
    onConfirm?: () => void;
    confirmText?: string;
    cancelText?: string;
  }>({
    visible: false,
    title: '',
    message: '',
    type: 'info',
  });

  const showAlert = useCallback(
    (opts: {
      title: string;
      message: string;
      type?: 'confirm' | 'error' | 'success' | 'info';
      onConfirm?: () => void;
      confirmText?: string;
      cancelText?: string;
    }) => {
      setCustomAlert({
        visible: true,
        title: opts.title,
        message: opts.message,
        type: opts.type || 'info',
        onConfirm: opts.onConfirm,
        confirmText: opts.confirmText,
        cancelText: opts.cancelText,
      });
    },
    []
  );

  const hideAlert = useCallback(() => {
    setCustomAlert((prev) => ({ ...prev, visible: false }));
  }, []);

  const {
    join,
    leave,
    end,
    meeting,
    toggleMic,
    toggleWebcam,
    getWebcams,
    changeWebcam,
    localParticipant,
    participants,
    localMicOn,
    localWebcamOn,
    startRecording,
    stopRecording,
  } = useMeeting({
    onMeetingJoined: () => {
      console.log('Joined VideoSDK Meeting Room successfully');
      isJoinedRef.current = true;
      try {
        console.log('Automatically starting meeting recording with:', recordingWebhookUrl, awsDirPath);
        (startRecording as any)(recordingWebhookUrl, awsDirPath, undefined, {
          enabled: true,
          summary: {
            enabled: true,
          },
          language: 'en-IN'
        });
      } catch (recordingErr) {
        console.warn('Failed to auto-start recording:', recordingErr);
      }
      if (transcriptionWebhookUrl) {
        console.log('Starting transcription with webhookUrl:', transcriptionWebhookUrl);
        try {
          startTranscription({
            webhookUrl: transcriptionWebhookUrl,
            summary: { enabled: true },
          });
        } catch (transcribeErr) {
          console.warn('Failed to start transcription:', transcribeErr);
        }
      }
    },
    onMeetingLeft: () => {
      console.log('Left VideoSDK Meeting Room event received');
      try {
        console.log('Stopping meeting recording...');
        stopRecording();
      } catch (recordingErr) {
        console.warn('Failed to stop recording on meeting left:', recordingErr);
      }
      try {
        stopTranscription();
      } catch (e) { }
      if (isJoinedRef.current) {
        isJoinedRef.current = false;
        onLeave();
      }
    },
    onError: (error) => {
      const errObj = error as any;
      const errMsg = typeof errObj === 'string' ? errObj : (errObj?.message || '');

      // Filter out non-fatal WebRTC closed PeerConnection stats polling errors and transient media connection re-establishes (code 3044)
      if (
        errMsg.includes('InvalidStateError: closed') ||
        errMsg.includes('Error fetching stats') ||
        errObj?.name === 'InvalidStateError' ||
        errObj?.code === 3044 ||
        errObj?.code === '3044'
      ) {
        console.warn('VideoSDK Transient Media Connection Notice (3044/Stats): Handled gracefully by auto-reconnect');
        return;
      }

      if (errObj && (errObj.code || errObj.message || errObj.name)) {
        console.warn('VideoSDK Error:', error);
        if (
          errObj?.code === 4002 ||
          errObj?.code === '4002' ||
          errObj?.name === 'INVALID_TOKEN' ||
          (typeof errObj?.message === 'string' && errObj.message.toLowerCase().includes('token'))
        ) {
          showAlert({
            type: 'error',
            title: 'Meeting Token Invalid',
            message: 'The meeting token is invalid or expired. Please try re-joining the meeting.',
            onConfirm: () => onLeave(),
            confirmText: 'OK',
          });
        }
      }
    },
  });

  const [workspaceOpen, setWorkspaceOpen] = useState(false);
  const [workspaceTab, setWorkspaceTab] = useState<'info' | 'docs' | 'people' | 'captions'>('info');
  const [capturedDocs, setCapturedDocs] = useState<any[]>([]);
  const [capturing, setCapturing] = useState(false);
  const [capturingId, setCapturingId] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');

  // Close workspace overlay on hardware back button press
  useEffect(() => {
    if (!workspaceOpen) return;

    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      setWorkspaceOpen(false);
      return true; // prevent default back action
    });

    return () => backHandler.remove();
  }, [workspaceOpen]);

  // Ensure front camera by default on room join when localParticipant is initialized
  useEffect(() => {
    const devices = getWebcams();
    const currentFacing = facingMode;
    console.log("currentFacing", currentFacing)
    // changeWebcam();

  }, []);

  const handleSwitchCamera = async () => {
    try {
      if (typeof getWebcams === 'function') {
        const devices = await getWebcams();
        const currentFacing = facingMode;
        const targetFacing = currentFacing === 'user' ? 'environment' : 'user';
        const nextDev = devices.find(
          (d: any) =>
            d.facingMode === targetFacing ||
            (targetFacing === 'environment'
              ? d.label?.toLowerCase().includes('back') || d.label?.toLowerCase().includes('rear')
              : d.label?.toLowerCase().includes('front'))
        ) || devices.find((d: any) => d.facingMode !== currentFacing);

        if (nextDev && nextDev.deviceId && typeof changeWebcam === 'function') {
          changeWebcam(nextDev.deviceId);
          setFacingMode(targetFacing);
        } else if (typeof changeWebcam === 'function') {
          changeWebcam();
          setFacingMode(targetFacing);
        }
      } else if (typeof changeWebcam === 'function') {
        changeWebcam();
        setFacingMode(facingMode === 'user' ? 'environment' : 'user');
      }
    } catch (err) {
      console.warn('Camera switch error:', err);
      if (typeof changeWebcam === 'function') {
        changeWebcam();
      }
    }
  };

  const { publish: publishCaptureRequest } = usePubSub('IMAGE_CAPTURE');
  const { publish: publishImageTransfer } = usePubSub('IMAGE_TRANSFER');
  const { captureImage: captureLocalImage } = useParticipant(localParticipant?.id || '');

  const captureWithRetries = async (captureFn: any): Promise<string | null> => {
    for (let i = 0; i < 3; i++) {
      try {
        const b64 = await captureFn({ height: 720, width: 1280 });
        if (b64) return b64;
      } catch (e1) {
        try {
          const b64 = await captureFn({ height: 480, width: 640 });
          if (b64) return b64;
        } catch (e2) {
          try {
            const b64 = await captureFn(); // Default device resolution
            if (b64) return b64;
          } catch (e3) {
            console.warn(`Local captureImage attempt ${i + 1} failed:`, e3);
          }
        }
      }
      if (i < 2) await new Promise<void>(resolve => setTimeout(resolve, 500));
    }
    return null;
  };

  // 1. Listen for incoming IMAGE_CAPTURE requests (when web or remote participant asks us to capture our local video)
  usePubSub('IMAGE_CAPTURE', {
    onMessageReceived: useCallback(
      async (message: any) => {
        try {
          let payload: any = {};
          try {
            const rawStr = message.message || message.payload;
            payload = typeof rawStr === 'string' ? JSON.parse(rawStr) : (rawStr || {});
          } catch {
            payload = { targetId: message.message };
          }

          const targetId = payload?.targetId || payload?.participantId || message.message;
          const isTargetedToUs =
            !targetId ||
            targetId === localParticipant?.id ||
            targetId === 'all' ||
            targetId === 'local' ||
            targetId === '';

          if (!isTargetedToUs) {
            console.log(`IMAGE_CAPTURE received for ${targetId}, but we are ${localParticipant?.id}. Skipping.`);
            return;
          }

          console.log('Incoming IMAGE_CAPTURE request targeted to us. Capturing local video...');
          if (typeof captureLocalImage === 'function' && localWebcamOn) {
            const base64Img = await captureWithRetries(captureLocalImage);
            if (base64Img) {
              console.log('Successfully captured local frame. Sending base64 via IMAGE_TRANSFER PubSub...');
              publishImageTransfer(
                JSON.stringify({
                  base64Data: base64Img,
                  capturedParticipantId: localParticipant?.id,
                  targetId: payload?.senderId || message.senderId,
                }),
                { persist: false, sendOnly: (payload?.senderId || message.senderId) ? [payload?.senderId || message.senderId] : [] },
                {}
              );
              return;
            }
          }

          publishImageTransfer(
            JSON.stringify({
              error: 'Camera is currently turned off or video frame could not be captured.',
              capturedParticipantId: localParticipant?.id,
              targetId: payload?.senderId || message.senderId,
            }),
            { persist: false, sendOnly: (payload?.senderId || message.senderId) ? [payload?.senderId || message.senderId] : [] },
            {}
          );
        } catch (err: any) {
          console.error('IMAGE_CAPTURE handler error:', err);
        }
      },
      [localParticipant?.id, localWebcamOn, captureLocalImage, publishImageTransfer]
    ),
  });

  const pendingCaptureTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const saveCapturedPhotoUri = async (fileUri: string, targetParticipantId: string) => {
    try {
      if (pendingCaptureTimerRef.current) {
        clearTimeout(pendingCaptureTimerRef.current);
        pendingCaptureTimerRef.current = null;
      }

      console.log('Saving captured photo to backend for claim:', claimId || 'unknown', 'fileUri:', fileUri);
      const fileName = `inspection_photo_${targetParticipantId}_${Date.now()}.jpg`;

      // If the URI is a remote web URL (from VideoSDK's uploadBase64File), download it locally first!
      if (fileUri.startsWith('http://') || fileUri.startsWith('https://')) {
        console.log('Downloading remote image to local storage before saving...', fileUri);
        const downloadDest = `${RNFS.CachesDirectoryPath}/${fileName}`;
        const downloadResult = await RNFS.downloadFile({
          fromUrl: fileUri,
          toFile: downloadDest,
          headers: {
            Authorization: token || '',
          },
        }).promise;

        console.log('Download Result:', downloadResult);

        if (downloadResult.statusCode >= 200 && downloadResult.statusCode < 300) {
          fileUri = Platform.OS === 'android' ? `file://${downloadDest}` : downloadDest;
        } else {
          throw new Error(`Failed to download remote capture image. Status Code: ${downloadResult.statusCode}`);
        }
      }

      console.log('Calling saveDocument API for captured photo...');
      const docRes = await dispatch(
        saveDocumentAction({
          documentFile: {
            uri: fileUri,
            name: fileName,
            type: 'image/jpeg',
          },
          moduleType: 31,
          documentId: 0,
          userId: 0,
        })
      );

      let docId: number = 0;
      if (typeof docRes?.data === 'number') {
        docId = docRes.data;
      } else if (docRes?.data?.documentId) {
        docId = Number(docRes.data.documentId);
      } else if (docRes?.documentId) {
        docId = Number(docRes.documentId);
      } else if (typeof docRes?.data === 'string' && !isNaN(Number(docRes.data))) {
        docId = Number(docRes.data);
      }

      console.log('Calling /api/Meeting/SaveMeetingDocument API with docId:', docId);
      await dispatch(
        saveMeetingDocumentAction({
          documentId: docId,
          documentType: 3,
          meetingId: String(meetingId),
        })
      );

      setCapturedDocs((prev) => [
        ...prev,
        {
          name: fileName,
          uri: fileUri,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);

      showAlert({
        type: 'success',
        title: 'Photo Captured',
        message: 'Participant video photo captured and saved successfully!',
      });
    } catch (e: any) {
      console.error('Failed to save captured photo:', e);
      showAlert({
        type: 'error',
        title: 'Save Failed',
        message: e?.message || 'Could not save captured photo.',
      });
    } finally {
      setCapturing(false);
      setCapturingId(null);
    }
  };

  const saveCapturedBase64Photo = async (base64Img: string, targetParticipantId: string) => {
    try {
      const cleanBase64 = base64Img.replace(/^data:image\/\w+;base64,/, '');
      const fileName = `meeting_capture_${targetParticipantId}_${Date.now()}.jpg`;
      const filePath = `${RNFS.CachesDirectoryPath}/${fileName}`;
      await RNFS.writeFile(filePath, cleanBase64, 'base64');
      const fileUri = Platform.OS === 'android' ? `file://${filePath}` : filePath;

      await saveCapturedPhotoUri(fileUri, targetParticipantId);
    } catch (e: any) {
      console.error('Failed to write base64 image file:', e);
      setCapturing(false);
      setCapturingId(null);
    }
  };

  // 2. Listen for incoming IMAGE_TRANSFER responses (when remote participant returns captured photo)
  usePubSub('IMAGE_TRANSFER', {
    onMessageReceived: useCallback(
      async (message: any) => {
        try {
          const rawStr = message.payload || message.message;
          const payload = typeof rawStr === 'string' ? JSON.parse(rawStr) : (rawStr || {});
          const base64Content = payload?.base64Data || payload?.base64;
          const targetId = payload?.capturedParticipantId || payload?.targetId || payload?.targetParticipantId || message.senderId;

          if (base64Content) {
            await saveCapturedBase64Photo(base64Content, targetId);
          } else if (payload?.fileUrl) {
            console.log('Received fileUrl from remote participant:', payload.fileUrl);
            await saveCapturedPhotoUri(payload.fileUrl, targetId);
          } else if (payload?.error) {
            console.warn('Remote participant returned capture error:', payload.error);
            if (pendingCaptureTimerRef.current) {
              clearTimeout(pendingCaptureTimerRef.current);
              pendingCaptureTimerRef.current = null;
            }
            setCapturing(false);
            setCapturingId(null);
            showAlert({
              type: 'error',
              title: 'Capture Failed',
              message: payload.error,
            });
          }
        } catch (err) {
          console.error('IMAGE_TRANSFER handler error:', err);
        }
      },
      [meetingId, showAlert]
    ),
  });

  const onEndForAll = async () => {
    try {
      const res = await dispatch(
        meetingEndAction({
          meetingId: meetingId,
          email: userEmail || '',
        })
      );

      if (res?.status || res?.isSuccess || res?.success || res?.status === 200 || !res?.isError) {
        if (typeof end === 'function') {
          end();
        } else if (meeting && typeof (meeting as any).end === 'function') {
          (meeting as any).end();
        } else if (typeof leave === 'function') {
          leave();
        }
        isJoinedRef.current = false;
        onLeave();
      } else {
        showAlert({
          type: 'error',
          title: 'Failed to End Meeting',
          message: res?.message || 'Could not end meeting for all.',
        });
      }
    } catch (err: any) {
      console.warn('Backend end meeting for all error:', err);
      // Even if backend fails, provide fallback to end meeting locally or show alert
      showAlert({
        type: 'error',
        title: 'Error',
        message: typeof err === 'string' ? err : (err?.message || 'Failed to end meeting.'),
      });
    }
  };

  const handleEndMeeting = () => {
    showAlert({
      type: 'confirm',
      title: 'End Meeting for All',
      message: 'Are you sure you want to end this meeting for all participants?',
      confirmText: 'End for All',
      cancelText: 'Cancel',
      onConfirm: () => {
        onEndForAll();
      },
    });
  };

  const handleCapturePhoto = async (
    targetParticipantId?: string,
    captureViewFn?: () => Promise<string>
  ) => {
    const pId = targetParticipantId || localParticipant?.id || 'participant';
    try {
      setCapturingId(pId);
      setCapturing(true);

      // If capturing local participant
      if (pId === localParticipant?.id) {
        if (typeof captureLocalImage === 'function' && localWebcamOn) {
          const rawBase64 = await captureWithRetries(captureLocalImage);
          if (rawBase64) {
            await saveCapturedBase64Photo(rawBase64, pId);
            return;
          }
        }
        showAlert({
          type: 'error',
          title: 'Capture Failed',
          message: 'Could not capture local video frame. Please ensure your camera is enabled.',
        });
        setCapturing(false);
        setCapturingId(null);
        return;
      }

      // Send PubSub IMAGE_CAPTURE request to remote participant matching React JS contract
      console.log('Sending IMAGE_CAPTURE PubSub request to participant:', pId);
      try {
        publishCaptureRequest(
          JSON.stringify({
            request: 'CAPTURE',
            targetId: pId,
            senderId: localParticipant?.id,
          }),
          { persist: false, sendOnly: pId ? [pId] : [] },
          {}
        );
      } catch (pubErr) {
        console.warn('PubSub publish failed:', pubErr);
      }

      // 2.5-second fallback timer: If remote PubSub does not reply in 2.5s, capture via view shot fallback!
      if (pendingCaptureTimerRef.current) {
        clearTimeout(pendingCaptureTimerRef.current);
      }

      pendingCaptureTimerRef.current = setTimeout(async () => {
        console.warn('PubSub IMAGE_TRANSFER response timed out after 15s.');
        setCapturing(false);
        setCapturingId(null);
        showAlert({
          type: 'error',
          title: 'Capture Warning',
          message: 'Remote participant did not respond to image capture request. They may have a poor connection or disabled camera.',
        });
      }, 15000); // 15s to allow for capture, upload via uploadBase64File, and network latency

    } catch (e: any) {
      console.error('Failed to initiate photo capture:', e);
      showAlert({
        type: 'error',
        title: 'Capture Failed',
        message: e?.message || 'Could not send capture request.',
      });
      setCapturing(false);
      setCapturingId(null);
    }
  };

  const participantIds = Array.from(participants.keys());
  const remoteParticipantIds = participantIds.filter((id) => id !== localParticipant?.id);

  return (
    <SafeAreaView style={styles.roomContainer}>
      <StatusBar barStyle="light-content" />

      {/* Top Header */}
      <View style={styles.roomHeader}>
        {/* <AppText style={styles.roomTitle}>Genius Inspection Session</AppText> */}

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <View style={styles.participantCountBadge}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Users size={12} color="#38BDF8" />
              <AppText style={styles.participantCountText}>
                {participantIds.length} PARTICIPANT(S)
              </AppText>
            </View>
          </View>

          <TouchableOpacity
            style={styles.leaveBtn}
            onPress={handleEndMeeting}
            activeOpacity={0.7}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <LogOut size={12} color="#FFFFFF" />
              <AppText style={styles.leaveBtnText}>Leave</AppText>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Video View & Workspace Drawer */}
      <View style={{ flex: 1, flexDirection: 'row' }}>
        {/* Main Video Stage */}
        <View style={{ flex: 1, backgroundColor: '#09211D', position: 'relative' }}>
          {remoteParticipantIds.length === 1 ? (
            <ParticipantView
              participantId={remoteParticipantIds[0]}
              onCapture={(pId) => handleCapturePhoto(pId)}
              capturingId={capturingId}
            />
          ) : remoteParticipantIds.length > 1 ? (
            <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap' }}>
              {remoteParticipantIds.map((pId) => (
                <View
                  key={pId}
                  style={{
                    width: remoteParticipantIds.length > 2 ? '50%' : '100%',
                    height: remoteParticipantIds.length > 2 ? '50%' : '50%',
                  }}
                >
                  <ParticipantView
                    participantId={pId}
                    onCapture={(id) => handleCapturePhoto(id)}
                    capturingId={capturingId}
                  />
                </View>
              ))}
            </View>
          ) : (
            <View style={styles.waitingContainer}>
              <View style={styles.bigAvatarCircle}>
                <AppText style={styles.bigAvatarText}>
                  {assignment?.contactName
                    ? assignment.contactName
                      .split(' ')
                      .map((n: string) => n[0])
                      .join('')
                      .substring(0, 2)
                      .toUpperCase()
                    : 'CI'}
                </AppText>
              </View>
              <AppText style={styles.waitingText}>
                {assignment?.contactName || 'Insured Customer'}
              </AppText>
              <AppText style={styles.waitingSubText}>Waiting for participant to join...</AppText>
            </View>
          )}

          {/* Caption Overlay */}
          {currentCaption && (
            <TouchableWithoutFeedback onPress={() => setCurrentCaption(null)}>
              <View
                style={[
                  styles.captionOverlayWrapper,
                  { bottom: insets.bottom + 85 },
                ]}
              >
                <View style={styles.captionContainer}>
                  <View style={styles.captionInnerBox}>
                    <AppText style={styles.captionText}>
                      <AppText style={styles.captionSpeaker}>{currentCaption.name}: </AppText>
                      {currentCaption.text}
                    </AppText>
                    <TouchableOpacity
                      style={styles.captionCloseBtn}
                      onPress={() => setCurrentCaption(null)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <X size={12} color="#94A3B8" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </TouchableWithoutFeedback>
          )}

          {/* Local PIP Video */}
          {localParticipant && (
            <View
              style={[
                styles.localPipContainer,
                { bottom: insets.bottom + 80 },
              ]}
            >
              <ParticipantView
                participantId={localParticipant.id}
                onCapture={(pId) => handleCapturePhoto(pId)}
                capturingId={capturingId}
                zOrder={1}
              />
              {localWebcamOn && (
                <TouchableOpacity
                  style={styles.pipFlipCamBtn}
                  onPress={handleSwitchCamera}
                  activeOpacity={0.8}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
                    <SwitchCamera size={11} color="#FFFFFF" />
                    <AppText style={styles.pipFlipCamText}>Flip</AppText>
                  </View>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Bottom Floating Control Bar */}
          <View
            style={[
              styles.controlsBarContainer,
              { bottom: insets.bottom + 16 },
            ]}
          >
            <View style={styles.controlsCapsule}>
              <TouchableOpacity
                style={[styles.controlCircleBtn, !localMicOn && styles.controlBtnOff]}
                onPress={() => toggleMic()}
                activeOpacity={0.7}
              >
                {localMicOn ? <Mic size={20} color="#FFFFFF" /> : <MicOff size={20} color="#FFFFFF" />}
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.controlCircleBtn, !localWebcamOn && styles.controlBtnOff]}
                onPress={() => toggleWebcam()}
                activeOpacity={0.7}
              >
                {localWebcamOn ? <Video size={20} color="#FFFFFF" /> : <VideoOff size={20} color="#FFFFFF" />}
              </TouchableOpacity>

              {localWebcamOn && (
                <TouchableOpacity
                  style={styles.controlCircleBtn}
                  onPress={handleSwitchCamera}
                  activeOpacity={0.7}
                >
                  <SwitchCamera size={20} color="#FFFFFF" />
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[styles.workspaceToggleBtn, workspaceOpen && styles.workspaceToggleBtnActive]}
                onPress={() => setWorkspaceOpen(!workspaceOpen)}
                activeOpacity={0.7}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                  <Layers size={15} color="#FFFFFF" />
                  <AppText style={styles.workspaceToggleText}>Workspace</AppText>
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.endCallCircleBtn}
                onPress={handleEndMeeting}
                activeOpacity={0.7}
              >
                <PhoneOff size={20} color="#FFFFFF" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>

      {/* Claim Inspection Workspace Overlay Modal (Side Drawer Style) */}
      <Modal
        visible={workspaceOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setWorkspaceOpen(false)}
      >
        <TouchableWithoutFeedback onPress={() => setWorkspaceOpen(false)}>
          <View style={styles.workspaceOverlayBackdrop}>
            <TouchableWithoutFeedback onPress={() => { }}>
              <View
                style={[
                  styles.workspaceModalCard,
                  {
                    paddingTop: insets.top > 0 ? insets.top : 0,
                    paddingBottom: insets.bottom > 0 ? insets.bottom + 8 : 12,
                  },
                ]}
              >
                <View style={styles.workspaceHeader}>
                  <AppText style={styles.workspaceTitle}>Claim Inspection Workspace</AppText>
                  <TouchableOpacity
                    onPress={() => setWorkspaceOpen(false)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <X size={20} color="#9CA3AF" />
                  </TouchableOpacity>
                </View>

                {/* Workspace Tabs */}
                <View style={styles.workspaceTabsRow}>
                  <TouchableOpacity
                    style={[styles.workspaceTab, workspaceTab === 'info' && styles.workspaceTabActive]}
                    onPress={() => setWorkspaceTab('info')}
                  >
                    <Info size={14} color={workspaceTab === 'info' ? '#38BDF8' : '#9CA3AF'} />
                    <AppText style={[styles.workspaceTabText, workspaceTab === 'info' && styles.workspaceTabTextActive]}>
                      Claim Info
                    </AppText>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.workspaceTab, workspaceTab === 'docs' && styles.workspaceTabActive]}
                    onPress={() => setWorkspaceTab('docs')}
                  >
                    <FileText size={14} color={workspaceTab === 'docs' ? '#38BDF8' : '#9CA3AF'} />
                    <AppText style={[styles.workspaceTabText, workspaceTab === 'docs' && styles.workspaceTabTextActive]}>
                      Photos ({capturedDocs.length})
                    </AppText>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.workspaceTab, workspaceTab === 'people' && styles.workspaceTabActive]}
                    onPress={() => setWorkspaceTab('people')}
                  >
                    <Users size={14} color={workspaceTab === 'people' ? '#38BDF8' : '#9CA3AF'} />
                    <AppText style={[styles.workspaceTabText, workspaceTab === 'people' && styles.workspaceTabTextActive]}>
                      People ({participantIds.length})
                    </AppText>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.workspaceTab, workspaceTab === 'captions' && styles.workspaceTabActive]}
                    onPress={() => setWorkspaceTab('captions')}
                  >
                    <MessageSquare size={14} color={workspaceTab === 'captions' ? '#38BDF8' : '#9CA3AF'} />
                    <AppText style={[styles.workspaceTabText, workspaceTab === 'captions' && styles.workspaceTabTextActive]}>
                      Captions
                    </AppText>
                  </TouchableOpacity>
                </View>

                {/* Workspace Content */}
                <ScrollView style={{ flex: 1, padding: 14 }} showsVerticalScrollIndicator={false}>
                  {workspaceTab === 'info' && (
                    <View>
                      <AppText style={styles.panelSectionTitle}>CLAIM METADATA</AppText>
                      <View style={styles.infoBlock}>
                        <AppText style={styles.infoLabel}>GR NO. / CLAIM REF</AppText>
                        <AppText style={styles.infoValHighlight}>{assignment?.grNo || 'N/A'}</AppText>

                        <AppText style={styles.infoLabel}>INSURED CUSTOMER</AppText>
                        <AppText style={styles.infoVal}>{assignment?.insuredName || 'N/A'}</AppText>

                        <AppText style={styles.infoLabel}>INSURER OFFICE</AppText>
                        <AppText style={styles.infoVal}>{assignment?.description || 'Genius Claim Inspection'}</AppText>

                        <AppText style={styles.infoLabel}>PHONE CONTACT</AppText>
                        <AppText style={styles.infoVal}>{assignment?.contactPhone || 'N/A'}</AppText>

                        <AppText style={styles.infoLabel}>EMAIL ADDRESS</AppText>
                        <AppText style={styles.infoVal}>{assignment?.insuredEmail || 'N/A'}</AppText>

                        <AppText style={styles.infoLabel}>POLICY / LOB</AppText>
                        <AppText style={styles.infoVal}>{assignment?.type || 'Fire / Property'}</AppText>

                        <AppText style={styles.infoLabel}>LOSS LOCATION</AppText>
                        <AppText style={styles.infoVal}>{assignment?.incidentAddress || assignment?.location || 'N/A'}</AppText>
                      </View>
                    </View>
                  )}

                  {workspaceTab === 'docs' && (
                    <View>
                      <AppText style={styles.panelSectionTitle}>CAPTURED DOCUMENTS & PHOTO LOG</AppText>
                      {capturedDocs.length === 0 ? (
                        <AppText style={{ color: '#9CA3AF', fontSize: FontSizes.xs, marginTop: 8 }}>
                          No photos captured during this call yet. Use 'Capture Photo' above to log inspection documents.
                        </AppText>
                      ) : (
                        capturedDocs.map((doc, i) => (
                          <View key={i} style={styles.docItemRow}>
                            <AppText style={{ color: '#FFFFFF', fontSize: FontSizes.xs, fontFamily: Fonts.semiBold, width: '75%' }}>
                              📄 {doc.name}
                            </AppText>
                            <AppText style={{ color: '#9CA3AF', fontSize: FontSizes.s9 }}>{doc.time}</AppText>
                          </View>
                        ))
                      )}
                    </View>
                  )}

                  {workspaceTab === 'people' && (
                    <View>
                      <AppText style={styles.panelSectionTitle}>ACTIVE PARTICIPANTS</AppText>
                      {Array.from(participants.values()).map((p: any) => {
                        const isLoc = p?.id === localParticipant?.id;
                        const pName = p?.displayName || (isLoc ? 'Surveyor / Host' : 'Participant');
                        const initials = pName
                          .split(' ')
                          .filter(Boolean)
                          .map((w: string) => w[0])
                          .join('')
                          .substring(0, 2)
                          .toUpperCase() || (isLoc ? 'S' : 'P');

                        return (
                          <View key={p.id} style={styles.peopleRow}>
                            <View style={[styles.peopleAvatar, isLoc && { backgroundColor: '#0284C7' }]}>
                              <AppText style={styles.peopleAvatarText}>{initials}</AppText>
                            </View>
                            <View style={{ flex: 1 }}>
                              <AppText style={{ color: '#FFFFFF', fontSize: FontSizes.sm, fontFamily: Fonts.semiBold }}>
                                {pName} {isLoc ? '(You)' : ''}
                              </AppText>
                              <AppText style={{ color: isLoc ? '#10B981' : '#38BDF8', fontSize: FontSizes.s9 }}>
                                {isLoc ? 'Connected (Host)' : 'Connected'}
                              </AppText>
                            </View>
                          </View>
                        );
                      })}
                    </View>
                  )}

                  {workspaceTab === 'captions' && (
                    <View>
                      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                        <AppText style={styles.panelSectionTitle}>LIVE SPEECH CAPTIONS</AppText>
                        <View style={styles.langPill}>
                          <AppText style={styles.langPillText}>English</AppText>
                        </View>
                      </View>
                      {captionList.length === 0 ? (
                        <AppText style={{ color: '#9CA3AF', fontSize: FontSizes.xs, marginTop: 8 }}>
                          No captions generated yet. Start speaking to see live transcriptions.
                        </AppText>
                      ) : (
                        captionList.map((item) => (
                          <View key={item.id} style={styles.captionBlockCard}>
                            <AppText style={styles.captionBlockSpeaker}>{item.name}</AppText>
                            <AppText style={styles.captionBlockText}>{item.text}</AppText>
                          </View>
                        ))
                      )}
                    </View>
                  )}
                </ScrollView>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* Custom Styled Alert / Confirmation Modal */}
      <Modal
        visible={customAlert.visible}
        transparent
        animationType="fade"
        onRequestClose={hideAlert}
      >
        <TouchableWithoutFeedback onPress={hideAlert}>
          <View style={styles.customAlertBackdrop}>
            <TouchableWithoutFeedback onPress={() => { }}>
              <View style={styles.customAlertCard}>
                <View style={styles.customAlertIconContainer}>
                  {customAlert.type === 'confirm' && (
                    <View style={[styles.customAlertIconCircle, { backgroundColor: '#FEE2E2' }]}>
                      <PhoneOff size={24} color="#DC2626" />
                    </View>
                  )}
                  {customAlert.type === 'error' && (
                    <View style={[styles.customAlertIconCircle, { backgroundColor: '#FEE2E2' }]}>
                      <AlertCircle size={24} color="#EF4444" />
                    </View>
                  )}
                  {customAlert.type === 'success' && (
                    <View style={[styles.customAlertIconCircle, { backgroundColor: '#DCFCE7' }]}>
                      <CheckCircle size={24} color="#16A34A" />
                    </View>
                  )}
                  {customAlert.type === 'info' && (
                    <View style={[styles.customAlertIconCircle, { backgroundColor: '#E0F2FE' }]}>
                      <AlertTriangle size={24} color="#0284C7" />
                    </View>
                  )}
                </View>

                <AppText style={styles.customAlertTitle}>{customAlert.title}</AppText>
                <AppText style={styles.customAlertMessage}>{customAlert.message}</AppText>

                <View style={styles.customAlertActionsRow}>
                  {customAlert.type === 'confirm' ? (
                    <>
                      <TouchableOpacity
                        style={styles.customAlertCancelBtn}
                        onPress={hideAlert}
                        activeOpacity={0.7}
                      >
                        <AppText style={styles.customAlertCancelText}>
                          {customAlert.cancelText || 'Cancel'}
                        </AppText>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.customAlertDestructiveBtn}
                        onPress={() => {
                          hideAlert();
                          if (customAlert.onConfirm) customAlert.onConfirm();
                        }}
                        activeOpacity={0.7}
                      >
                        <AppText style={styles.customAlertDestructiveText}>
                          {customAlert.confirmText || 'End for All'}
                        </AppText>
                      </TouchableOpacity>
                    </>
                  ) : (
                    <TouchableOpacity
                      style={styles.customAlertPrimaryBtn}
                      onPress={() => {
                        hideAlert();
                        if (customAlert.onConfirm) customAlert.onConfirm();
                      }}
                      activeOpacity={0.7}
                    >
                      <AppText style={styles.customAlertPrimaryText}>
                        {customAlert.confirmText || 'OK'}
                      </AppText>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </SafeAreaView>
  );
};

export const MeetingModal: React.FC<MeetingModalProps> = ({
  visible,
  onClose,
  token,
  meetingId,
  participantId,
  name,
  claimId,
  assignment,
  userEmail,
  transcriptionWebhookUrl,
  recordingWebhookUrl,
  claimGrNo,
}) => {
  const [micState, setMicState] = useState(true);
  const [camState, setCamState] = useState(true);
  const [joinedStage, setJoinedStage] = useState(false);
  const [localStream, setLocalStream] = useState<any>(null);
  const [localStreamUrl, setLocalStreamUrl] = useState<string | null>(null);

  useEffect(() => {
    let activeStream: any = null;

    const startCamera = async () => {
      try {
        let cameraId: string | undefined = undefined;
        try {
          const devices: any = await mediaDevices.enumerateDevices();
          const videoDevices = Array.isArray(devices) ? devices.filter((d: any) => d.kind === 'videoinput') : [];
          const frontCamera = videoDevices.find((d: any) =>
            d.facing === 'front' ||
            d.facingMode === 'user' ||
            (d.label && d.label.toLowerCase().includes('front'))
          ) || videoDevices[0];

          if (frontCamera) {
            cameraId = frontCamera.deviceId;
          }
        } catch (deviceErr) {
          console.warn('Could not enumerate media devices, falling back to default user camera:', deviceErr);
        }

        const stream = await mediaDevices.getUserMedia({
          audio: false,
          video: cameraId ? { deviceId: cameraId, facingMode: 'user' } : { facingMode: 'user' }
        });
        activeStream = stream;
        setLocalStream(stream);
        setLocalStreamUrl(stream.toURL());
      } catch (err) {
        console.error('Failed to start local camera preview:', err);
      }
    };

    const stopCamera = () => {
      if (activeStream) {
        activeStream.getTracks().forEach((t: any) => {
          try {
            t.stop();
          } catch (e) { }
        });
        activeStream = null;
      }
      setLocalStream(null);
      setLocalStreamUrl(null);
    };

    if (visible && !joinedStage && camState) {
      startCamera();
    } else {
      stopCamera();
    }

    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach((t: any) => {
          try {
            t.stop();
          } catch (e) { }
        });
      }
    };
  }, [visible, joinedStage, camState]);

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      {!joinedStage ? (
        // Pre-Call Preview Screen (Screenshot 1 Layout)
        <SafeAreaView style={styles.preCallSafeArea}>
          <StatusBar barStyle="dark-content" />

          <View style={styles.preCallHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={styles.cameraIconBox}>
                <Video size={20} color="#2563EB" />
              </View>
              <View>
                <AppText style={styles.preCallTitle}>Genius Claim Inspection Call</AppText>
                <AppText style={styles.preCallSubTitle}>Configure your audio & video preferences</AppText>
              </View>
            </View>

            {/* <View style={styles.encryptedTag}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <ShieldCheck size={12} color="#2563EB" />
                <AppText style={styles.encryptedTagText}>ENCRYPTED INVITE LINK</AppText>
              </View>
            </View> */}
          </View>

          <ScrollView style={{ flex: 1, padding: 16 }} contentContainerStyle={{ gap: 20 }}>
            {/* Dark Video Preview Container */}
            <View style={styles.preCallVideoBox}>
              {localStreamUrl ? (
                <RTCView
                  streamURL={localStreamUrl}
                  objectFit="cover"

                  style={styles.rtcView}
                  mirror={true}
                />
              ) : (
                <View style={styles.preCallAvatarCircle}>
                  <AppText style={styles.preCallAvatarText}>
                    {name
                      ? name
                        .split(' ')
                        .filter(Boolean)
                        .map((n) => n[0])
                        .join('')
                        .substring(0, 2)
                        .toUpperCase()
                      : 'S'}
                  </AppText>
                </View>
              )}

              <AppText style={styles.preCallCamStatus}>
                {camState ? 'Camera is active' : 'Camera is turned off'}
              </AppText>

              {/* Floating Toggle Controls */}
              <View style={styles.preCallTogglesRow}>
                <TouchableOpacity
                  style={[styles.preCallToggleBtn, !micState && styles.preCallToggleBtnOff]}
                  onPress={() => setMicState(!micState)}
                  activeOpacity={0.7}
                >
                  {micState ? <Mic size={20} color="#FFFFFF" /> : <MicOff size={20} color="#FFFFFF" />}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.preCallToggleBtn, !camState && styles.preCallToggleBtnOff]}
                  onPress={() => setCamState(!camState)}
                  activeOpacity={0.7}
                >
                  {camState ? <Video size={20} color="#FFFFFF" /> : <VideoOff size={20} color="#FFFFFF" />}
                </TouchableOpacity>
              </View>
            </View>

            {/* Ready to Join Action Card */}
            <View style={styles.readyCard}>
              <AppText style={styles.readyTitle}>Ready to join?</AppText>
              <AppText style={styles.readyDesc}>
                You are invited to participate in a live claim inspection session.
              </AppText>

              <View style={styles.preferenceSummaryBox}>
                <View style={styles.prefRow}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Mic size={14} color="#4B5563" />
                    <AppText style={styles.prefLabel}>Microphone</AppText>
                  </View>
                  <AppText style={[styles.prefStatusTag, !micState && { color: '#EF4444', backgroundColor: '#FEE2E2' }]}>
                    {micState ? 'Enabled' : 'Muted'}
                  </AppText>
                </View>

                <View style={styles.prefRow}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Video size={14} color="#4B5563" />
                    <AppText style={styles.prefLabel}>Camera</AppText>
                  </View>
                  <AppText style={[styles.prefStatusTag, !camState && { color: '#EF4444', backgroundColor: '#FEE2E2' }]}>
                    {camState ? 'Enabled' : 'Disabled'}
                  </AppText>
                </View>
              </View>

              <TouchableOpacity
                style={styles.joinMeetingNowBtn}
                onPress={() => setJoinedStage(true)}
                activeOpacity={0.8}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Video size={18} color="#FFFFFF" />
                  <AppText style={styles.joinMeetingNowBtnText}>Join Meeting Now</AppText>
                </View>
              </TouchableOpacity>

              <AppText style={styles.adjustNote}>
                You can adjust mic & camera settings inside the room anytime.
              </AppText>
            </View>
          </ScrollView>
        </SafeAreaView>
      ) : (
        <MeetingProvider
          config={{
            meetingId: (meetingId || '').trim(),
            micEnabled: micState,
            webcamEnabled: camState,
            name: name || 'Surveyor',
            participantId: participantId || undefined,
            mode: 'SEND_AND_RECV',
            maxResolution: 'hd',
            defaultCamera: 'front',
            debugMode: false,
          }}
          token={(token || '').trim()}
          joinWithoutUserInteraction
        >
          <MeetingRoomView
            onLeave={() => {
              setJoinedStage(false);
              onClose();
            }}
            assignment={assignment}
            claimId={claimId}
            meetingId={meetingId}
            userEmail={userEmail}
            token={token}
            transcriptionWebhookUrl={transcriptionWebhookUrl}
            recordingWebhookUrl={recordingWebhookUrl}
            claimGrNo={claimGrNo}
          />
        </MeetingProvider>
      )}
    </Modal>
  );
};

const styles = StyleSheet.create({
  preCallSafeArea: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  preCallHeader: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cameraIconBox: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  preCallTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#111827',
  },
  preCallSubTitle: {
    fontSize: FontSizes.s9,
    color: '#6B7280',
  },
  encryptedTag: {
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  encryptedTagText: {
    color: '#2563EB',
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },
  preCallVideoBox: {
    height: 280,
    backgroundColor: '#0F172A',
    borderRadius: 12,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  preCallAvatarCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#1E293B',
    borderWidth: 2,
    borderColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  preCallAvatarText: {
    fontSize: FontSizes.h1,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
  },
  preCallCamStatus: {
    color: '#9CA3AF',
    fontSize: FontSizes.sm,
  },
  preCallTogglesRow: {
    position: 'absolute',
    bottom: 14,
    flexDirection: 'row',
    gap: 12,
  },
  preCallToggleBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  preCallToggleBtnOff: {
    backgroundColor: '#DC2626',
  },
  readyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  readyTitle: {
    fontSize: FontSizes.lg,
    fontFamily: Fonts.bold,
    color: '#111827',
  },
  readyDesc: {
    fontSize: FontSizes.xs,
    color: '#6B7280',
    marginTop: 4,
  },
  preferenceSummaryBox: {
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 12,
    marginVertical: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  prefRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  prefLabel: {
    fontSize: FontSizes.sm,
    color: '#374151',
  },
  prefStatusTag: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.semiBold,
    color: '#059669',
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
  },
  joinMeetingNowBtn: {
    backgroundColor: '#2563EB',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  joinMeetingNowBtnText: {
    color: '#FFFFFF',
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
  },
  adjustNote: {
    fontSize: FontSizes.s9,
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 8,
  },
  roomContainer: {
    flex: 1,
    backgroundColor: '#051717',
  },
  roomHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#0A2723',
    borderBottomWidth: 1,
    borderBottomColor: '#123D37',
  },
  roomTitle: {
    color: '#FFFFFF',
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
  },
  participantCountBadge: {
    backgroundColor: '#133E38',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  participantCountText: {
    color: '#38BDF8',
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },
  capturePhotoHeaderBtn: {
    backgroundColor: '#0284C7',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 4,
  },
  capturePhotoText: {
    color: '#FFFFFF',
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },
  leaveBtn: {
    backgroundColor: '#DC2626',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 4,
  },
  leaveBtnText: {
    color: '#FFFFFF',
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },
  participantContainer: {
    flex: 1,
    backgroundColor: '#0B221E',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    borderWidth: 1,
    borderColor: '#133D37',
    overflow: 'hidden',
  },
  rtcView: {
    width: '100%',
    height: '100%',
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#1E293B',
    borderWidth: 2,
    borderColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontSize: FontSizes.xl,
    fontFamily: Fonts.bold,
  },
  participantNameBadge: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  participantNameText: {
    color: '#FFFFFF',
    fontSize: FontSizes.s9,
  },
  participantCaptureBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    zIndex: 15,
  },
  participantCaptureBtnText: {
    color: '#FFFFFF',
    fontSize: FontSizes.s9,
    fontFamily: Fonts.semiBold,
  },
  waitingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bigAvatarCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#059669',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bigAvatarText: {
    fontSize: FontSizes.hero,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
  },
  waitingText: {
    color: '#FFFFFF',
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    marginTop: 12,
  },
  waitingSubText: {
    color: '#9CA3AF',
    fontSize: FontSizes.xs,
    marginTop: 4,
  },
  localPipContainer: {
    position: 'absolute',
    bottom: 80,
    right: 14,
    width: 110,
    height: 140,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#059669',
    zIndex: 20,
    backgroundColor: '#0F172A',
  },
  pipFlipCamBtn: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    zIndex: 25,
  },
  pipFlipCamText: {
    color: '#FFFFFF',
    fontSize: FontSizes.s9,
    fontFamily: Fonts.semiBold,
  },
  controlsBarContainer: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  controlsCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.92)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#334155',
  },
  controlCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#EA580C',
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlBtnOff: {
    backgroundColor: '#475569',
  },
  controlIcon: {
    fontSize: FontSizes.md,
  },
  workspaceToggleBtn: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  workspaceToggleBtnActive: {
    backgroundColor: '#1D4ED8',
  },
  workspaceToggleText: {
    color: '#FFFFFF',
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
  },
  endCallCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#DC2626',
    justifyContent: 'center',
    alignItems: 'center',
  },
  workspaceOverlayBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'stretch',
  },
  workspaceModalCard: {
    width: '82%',
    maxWidth: 340,
    height: '100%',
    backgroundColor: '#0F172A',
    borderLeftWidth: 1,
    borderLeftColor: '#1E293B',
    shadowColor: '#000',
    shadowOffset: { width: -4, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 16,
  },
  workspaceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
    backgroundColor: '#1E293B',
  },
  workspaceTitle: {
    color: '#FFFFFF',
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
  },
  workspaceTabsRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#1E293B',
  },
  workspaceTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  workspaceTabActive: {
    borderBottomWidth: 2,
    borderBottomColor: '#38BDF8',
  },
  workspaceTabText: {
    color: '#9CA3AF',
    fontSize: FontSizes.s9,
    fontFamily: Fonts.semiBold,
  },
  workspaceTabTextActive: {
    color: '#38BDF8',
  },
  panelSectionTitle: {
    color: '#9CA3AF',
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  infoBlock: {
    backgroundColor: '#1E293B',
    padding: 10,
    borderRadius: 8,
    gap: 4,
  },
  infoLabel: {
    color: '#64748B',
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    marginTop: 4,
  },
  infoValHighlight: {
    color: '#38BDF8',
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
  },
  infoVal: {
    color: '#E2E8F0',
    fontSize: FontSizes.s9,
  },
  docItemRow: {
    backgroundColor: '#1E293B',
    padding: 8,
    borderRadius: 6,
    marginBottom: 6,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  peopleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#1E293B',
    padding: 8,
    borderRadius: 6,
    marginBottom: 6,
  },
  peopleAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  peopleAvatarText: {
    color: '#FFFFFF',
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },
  captionOverlayWrapper: {
    position: 'absolute',
    bottom: 85,
    left: 14,
    right: 140,
    zIndex: 25,
  },
  captionContainer: {
    alignItems: 'flex-start',
  },
  captionInnerBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.88)',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    gap: 8,
    maxWidth: '100%',
  },
  captionText: {
    color: '#FFFFFF',
    fontSize: FontSizes.xs,
    lineHeight: 16,
    flexShrink: 1,
  },
  captionCloseBtn: {
    padding: 2,
  },
  captionSpeaker: {
    fontFamily: Fonts.bold,
    color: '#38BDF8',
  },
  captionBlockCard: {
    backgroundColor: '#1E293B',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#2563EB',
  },
  captionBlockSpeaker: {
    color: '#3B82F6',
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    marginBottom: 4,
  },
  captionBlockText: {
    color: '#FFFFFF',
    fontSize: FontSizes.sm,
    lineHeight: 18,
  },
  langPill: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  langPillText: {
    color: '#FFFFFF',
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },
  customAlertBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  customAlertCard: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#334155',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  customAlertIconContainer: {
    marginBottom: 12,
  },
  customAlertIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  customAlertTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 8,
  },
  customAlertMessage: {
    fontSize: FontSizes.sm,
    color: '#94A3B8',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 20,
  },
  customAlertActionsRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  customAlertCancelBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 8,
    backgroundColor: '#334155',
    alignItems: 'center',
    justifyContent: 'center',
  },
  customAlertCancelText: {
    color: '#E2E8F0',
    fontSize: FontSizes.sm,
    fontFamily: Fonts.semiBold,
  },
  customAlertDestructiveBtn: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 8,
    backgroundColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
  },
  customAlertDestructiveText: {
    color: '#FFFFFF',
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
  },
  customAlertPrimaryBtn: {
    width: '100%',
    paddingVertical: 11,
    borderRadius: 8,
    backgroundColor: '#0284C7',
    alignItems: 'center',
    justifyContent: 'center',
  },
  customAlertPrimaryText: {
    color: '#FFFFFF',
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
  },
});

export default MeetingModal;
