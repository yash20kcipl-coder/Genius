import React, { useRef } from 'react';
import { ActivityIndicator, TouchableOpacity, View } from 'react-native';
import { MediaStream, RTCView, useParticipant } from '@videosdk.live/react-native-sdk';
import { Camera } from 'lucide-react-native';
import ViewShot from 'react-native-view-shot';
import { AppText } from '../common';
import { styles } from './styles';

export const getStreamUrl = (stream: any) => {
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

interface ParticipantViewProps {
  participantId: string;
  onCapture?: (participantId: string, captureViewFn?: () => Promise<string>) => void;
  capturingId?: string | null;
  zOrder?: number;
}

export const ParticipantView: React.FC<ParticipantViewProps> = ({
  participantId,
  onCapture,
  capturingId,
  zOrder = 0,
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
