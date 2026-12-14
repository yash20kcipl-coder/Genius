import React from 'react';
import { styles } from './styles';
import { Colors } from '../../theme';
import { AppText, BottomDock, Button } from '../common';
import { RTCView } from '@videosdk.live/react-native-sdk';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { Mic, MicOff, Video, VideoOff, X } from 'lucide-react-native';

export interface PreCallLobbyProps {
  name?: string;
  micState: boolean;
  camState: boolean;
  onJoin: () => void;
  claimGrNo?: string;
  onClose: () => void;
  onToggleMic: () => void;
  onToggleCam: () => void;
  localStreamUrl: string | null;
}

/**
 * Pre-call lobby screen for previewing local video and toggling mic/camera before joining.
 */
export const PreCallLobby: React.FC<PreCallLobbyProps> = ({
  name,
  claimGrNo,
  localStreamUrl,
  micState,
  camState,
  onToggleMic,
  onToggleCam,
  onJoin,
  onClose,
}) => {
  const initials = name
    ? name
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase()
    : 'S';

  return (
    <View style={styles.preCallSafeArea}>
      <View style={styles.preCallHeader}>
        <View style={styles.preCallHeaderLeft}>
          <View style={styles.cameraIconBox}>
            <Video size={20} color={Colors.primary} strokeWidth={2.2} />
          </View>
          <View style={{ flex: 1 }}>
            <AppText style={styles.preCallTitle} numberOfLines={1}>
              Claim Inspection Call
            </AppText>
            <AppText style={styles.preCallSubTitle} numberOfLines={1}>
              Configure your audio & video before joining
            </AppText>
          </View>
        </View>

        <TouchableOpacity
          onPress={onClose}
          style={styles.preCallCloseBtn}
          activeOpacity={0.7}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <X size={18} color="#475569" strokeWidth={2.2} />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.preCallScrollContent}
      >
        {/* Dark Video Preview Container */}
        <View style={styles.preCallVideoBox}>
          {localStreamUrl ? (
            <RTCView
              mirror={true}
              objectFit="cover"
              style={styles.rtcView}
              streamURL={localStreamUrl}
            />
          ) : (
            <View style={styles.preCallAvatarWrap}>
              <View style={styles.preCallAvatarCircle}>
                <AppText style={styles.preCallAvatarText}>{initials}</AppText>
              </View>
              <AppText style={styles.preCallCamStatus}>
                {camState ? 'Starting camera...' : 'Camera is turned off'}
              </AppText>
            </View>
          )}

          {/* Top Status Pill */}
          <View style={styles.preCallStatusPill}>
            <View
              style={[
                styles.preCallStatusDot,
                { backgroundColor: camState ? '#22C55E' : '#EF4444' },
              ]}
            />
            <AppText style={styles.preCallStatusPillText}>
              {camState ? 'Camera Active' : 'Camera Off'}
            </AppText>
          </View>

          {/* Floating Toggle Controls */}
          <View style={styles.preCallTogglesBar}>
            <TouchableOpacity
              style={[styles.preCallToggleBtn, !micState && styles.preCallToggleBtnOff]}
              onPress={onToggleMic}
              activeOpacity={0.8}
            >
              {micState ? (
                <Mic size={19} color="#FFFFFF" strokeWidth={2.2} />
              ) : (
                <MicOff size={19} color="#FFFFFF" strokeWidth={2.2} />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.preCallToggleBtn, !camState && styles.preCallToggleBtnOff]}
              onPress={onToggleCam}
              activeOpacity={0.8}
            >
              {camState ? (
                <Video size={19} color="#FFFFFF" strokeWidth={2.2} />
              ) : (
                <VideoOff size={19} color="#FFFFFF" strokeWidth={2.2} />
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Ready to Join Action Card */}
        <View style={styles.readyCard}>
          <View style={styles.readyHeaderRow}>
            <View style={{ flex: 1 }}>
              <AppText style={styles.readyTitle}>Ready to join?</AppText>
              <AppText style={styles.readyDesc}>
                You are invited to a live claim inspection session.
              </AppText>
            </View>
            {claimGrNo ? (
              <View style={styles.grBadge}>
                <AppText style={styles.grBadgeText}>{claimGrNo}</AppText>
              </View>
            ) : null}
          </View>

          <View style={styles.preferenceSummaryBox}>
            <TouchableOpacity
              style={styles.prefRow}
              onPress={onToggleMic}
              activeOpacity={0.7}
            >
              <View style={styles.prefLeft}>
                <View style={styles.prefIconWrap}>
                  {micState ? (
                    <Mic size={15} color={Colors.primary} strokeWidth={2.2} />
                  ) : (
                    <MicOff size={15} color="#DC2626" strokeWidth={2.2} />
                  )}
                </View>
                <AppText style={styles.prefLabel}>Microphone</AppText>
              </View>
              <View style={[styles.prefStatusPill, !micState && styles.prefStatusPillOff]}>
                <AppText style={[styles.prefStatusTag, !micState && styles.prefStatusTagOff]}>
                  {micState ? 'Enabled' : 'Muted'}
                </AppText>
              </View>
            </TouchableOpacity>

            <View style={styles.prefDivider} />

            <TouchableOpacity
              style={styles.prefRow}
              onPress={onToggleCam}
              activeOpacity={0.7}
            >
              <View style={styles.prefLeft}>
                <View style={styles.prefIconWrap}>
                  {camState ? (
                    <Video size={15} color={Colors.primary} strokeWidth={2.2} />
                  ) : (
                    <VideoOff size={15} color="#DC2626" strokeWidth={2.2} />
                  )}
                </View>
                <AppText style={styles.prefLabel}>Camera</AppText>
              </View>
              <View style={[styles.prefStatusPill, !camState && styles.prefStatusPillOff]}>
                <AppText style={[styles.prefStatusTag, !camState && styles.prefStatusTagOff]}>
                  {camState ? 'Enabled' : 'Disabled'}
                </AppText>
              </View>
            </TouchableOpacity>
          </View>

          <AppText style={styles.adjustNote}>
            Tap any preference above to toggle, or adjust inside the room anytime.
          </AppText>
        </View>
      </ScrollView>

      <BottomDock floating={false}>
        <Button
          size="md"
          onPress={onJoin}
          title="Join Meeting Now"
          style={styles.joinMeetingNowBtn}
          textStyle={styles.joinMeetingNowBtnText}
          icon={<Video size={18} color="#FFFFFF" strokeWidth={2.2} />}
        />
      </BottomDock>
    </View>
  );
};
