import { MeetingModalProps } from "./types";
import React, { useState, useEffect } from "react";
import { MeetingRoomView } from "./MeetingRoomView";
import { PreCallLobby } from "./PreCallLobby";
import { AppModal } from "../common";
import { mediaDevices } from "@videosdk.live/react-native-webrtc";
import { MeetingProvider, register } from "@videosdk.live/react-native-sdk";

register();

export type { MeetingModalProps } from "./types";

export const MeetingModal: React.FC<MeetingModalProps> = ({
  name,
  token,
  onClose,
  claimId,
  visible,
  userEmail,
  claimGrNo,
  meetingId,
  assignment,
  participantId,
  recordingWebhookUrl,
  transcriptionWebhookUrl,
}) => {
  const [micState, setMicState] = useState(true);
  const [camState, setCamState] = useState(true);
  const [joinedStage, setJoinedStage] = useState(false);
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
    <AppModal type="full" visible={visible} onClose={onClose}>
      {!joinedStage ? (
        <PreCallLobby
          name={name}
          onClose={onClose}
          micState={micState}
          camState={camState}
          claimGrNo={claimGrNo}
          localStreamUrl={localStreamUrl}
          onJoin={() => setJoinedStage(true)}
          onToggleMic={() => setMicState((prev) => !prev)}
          onToggleCam={() => setCamState((prev) => !prev)}
        />
      ) : (
        <MeetingProvider
          joinWithoutUserInteraction
          token={(token || '').trim()}
          config={{
            debugMode: false,
            maxResolution: 'hd',
            micEnabled: micState,
            mode: 'SEND_AND_RECV',
            defaultCamera: 'front',
            webcamEnabled: camState,
            name: name || 'Surveyor',
            meetingId: (meetingId || '').trim(),
            participantId: participantId || undefined,
          }}
        >
          <MeetingRoomView
            token={token}
            claimId={claimId}
            meetingId={meetingId}
            userEmail={userEmail}
            claimGrNo={claimGrNo}
            assignment={assignment}
            onLeave={() => {
              setJoinedStage(false);
              onClose();
            }}
            recordingWebhookUrl={recordingWebhookUrl}
            transcriptionWebhookUrl={transcriptionWebhookUrl}
          />
        </MeetingProvider>
      )}
    </AppModal>
  );
};

export default MeetingModal;
