import React from 'react';
import {
  ActivityIndicator,
  Image,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  makePhoneCall,
  openMapLocation,
  sendSMS,
  startNavigation,
} from '../../../utils';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Compass,
  FileSpreadsheet,
  FileText,
  Film,
  Layers,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  SlidersHorizontal,
  User,
  Video,
} from 'lucide-react-native';
import { AssignmentStatus } from '../../../types';
import { AppText } from '../../../components/common';
import { Colors, Fonts, getAccentBorder } from '../../../theme';

export interface MockSurveyItem {
  surveyId: number;
  title: string;
  status: 'pending' | 'in_progress' | 'completed';
  assignedDate: string;
  isCurrent: boolean;
  notes: string;
}

export interface MockDocumentItem {
  documentId: number;
  surveyId: number;
  name: string;
  type: 'image' | 'pdf' | 'video' | 'excel';
  size: string;
  uri: string;
  uploadedDateTime: string;
  status: 'Approved' | 'Pending Review';
}

export interface MockMeetingItem {
  meetingId: string;
  meetingTitle: string;
  scheduleDate: string;
  slotStartTime: string;
  slotEndTime: string;
  createdByName: string;
  meetingStatus: number;
  meetingLink: string;
}

export interface MockAssignmentBase {
  type: string;
  description: string;
  date: string;
  insuredName: string;
  insuredPhone: string;
  insuredEmail: string;
  insuredAddress: string;
  incidentAddress: string;
  incidentDate: string;
  contactName: string;
  contactPhone: string;
  completedDateTime: string;
  surveyCount: number;
}

export interface SurveyorDetailsMockSectionProps {
  routeGrNo: string;
  status: AssignmentStatus;
  statusConfig: {
    bg: string;
    border: string;
    text: string;
    label: string;
    dot: string;
  };
  elapsedSeconds: number;
  formatTimer: (seconds: number) => string;
  isCompleted: boolean;
  assignment: MockAssignmentBase;
  surveys: MockSurveyItem[];
  meetings: MockMeetingItem[];
  currentDocs: MockDocumentItem[];
  selectedSurveyId: number;
  meetingLoading: boolean;
  onOpenStatusModal: () => void;
  onJoinMeeting: (meeting: MockMeetingItem) => void;
  onSelectSurvey: (surveyId: number) => void;
  onPreviewFile: (doc: MockDocumentItem) => void;
  showToast: (message: string) => void;
  styles: Record<string, any>;
}

/**
 * Renders the Details tab content for SurveyorDetailMockScreen.
 */
export const SurveyorDetailsMockSection: React.FC<SurveyorDetailsMockSectionProps> = ({
  routeGrNo,
  status,
  statusConfig,
  elapsedSeconds,
  formatTimer,
  isCompleted,
  assignment,
  surveys,
  meetings,
  currentDocs,
  selectedSurveyId,
  meetingLoading,
  onOpenStatusModal,
  onJoinMeeting,
  onSelectSurvey,
  onPreviewFile,
  showToast,
  styles,
}) => {
  return (
    <>
      {/* A. Hero Overview Card — Aligned with Real GR Details */}
      <View style={[styles.heroCard, getAccentBorder('#1A3C8F')]}>
        <View style={styles.heroCardInner}>
          <View style={styles.heroTopRow}>
            <View style={styles.claimIdGroup}>
              <AppText style={styles.claimIdLabel}>CLAIM REFERENCE</AppText>
              <AppText style={styles.claimIdValue}>{routeGrNo}</AppText>
            </View>

            {/* Status Badge */}
            <TouchableOpacity
              style={[
                styles.statusBadgePill,
                { backgroundColor: statusConfig.bg, borderColor: statusConfig.border },
              ]}
              onPress={onOpenStatusModal}
              activeOpacity={0.7}
            >
              <View style={[styles.statusDotLive, { backgroundColor: statusConfig.dot }]} />
              <AppText style={[styles.statusBadgePillText, { color: statusConfig.text }]}>
                {statusConfig.label}
              </AppText>
            </TouchableOpacity>
          </View>

          {/* Damage Headline & Description */}
          <AppText style={styles.heroDamageHeadline}>{assignment.type}</AppText>
          <AppText style={styles.heroDamageDesc}>{assignment.description}</AppText>

          {/* Schedule & Metadata Info Strip */}
          <View style={styles.scheduleInfoStrip}>
            <View style={styles.scheduleItem}>
              <Calendar size={14} color={Colors.primary} strokeWidth={2.2} />
              <AppText style={styles.scheduleText}>{assignment.date}</AppText>
            </View>

            <View style={styles.scheduleDivider} />

            <View style={styles.scheduleItem}>
              <Clock size={14} color={Colors.primary} strokeWidth={2.2} />
              <AppText style={styles.scheduleText}>
                {status === 'in_progress' ? formatTimer(elapsedSeconds) : '00:42:20'}
              </AppText>
            </View>

            <View style={styles.scheduleDivider} />

            <View style={styles.scheduleItem}>
              <Layers size={14} color="#059669" strokeWidth={2.2} />
              <AppText style={[styles.scheduleText, { color: '#065F46' }]}>
                {assignment.surveyCount} Surveys
              </AppText>
            </View>
          </View>
        </View>
      </View>

      {/* B. Live Timer & Status Progress Strip */}
      {status === 'in_progress' && (
        <View style={styles.liveTimerCard}>
          <View style={styles.liveTimerPillLeft}>
            <Clock size={16} color="#2563EB" strokeWidth={2.3} />
            <AppText style={styles.liveTimerTitle}>Live Inspection Elapsed Time:</AppText>
          </View>
          <AppText style={styles.liveTimerDigits}>{formatTimer(elapsedSeconds)}</AppText>
        </View>
      )}

      {isCompleted && (
        <View style={styles.completedNoticeStrip}>
          <CheckCircle2 size={16} color="#059669" strokeWidth={2.3} />
          <AppText style={styles.completedNoticeText}>
            Completed on {assignment.completedDateTime}
          </AppText>
        </View>
      )}

      {/* C. Scheduled Virtual Inspection Call (VideoSDK Desk Call) */}
      {meetings.length > 0 && (
        <View style={styles.sectionCard}>
          <View style={styles.sectionTitleRow}>
            <View style={[styles.sectionTitleIconBox, { backgroundColor: '#EFF6FF' }]}>
              <Video size={15} color="#2563EB" strokeWidth={2.3} />
            </View>
            <AppText style={styles.sectionTitle}>
              Scheduled Inspection Calls ({meetings.length})
            </AppText>
          </View>

          <View style={{ gap: 10 }}>
            {meetings.map((m) => {
              const isLive = m.meetingStatus === 1;

              return (
                <View key={m.meetingId} style={styles.meetingCardBox}>
                  <View style={styles.meetingHeaderRow}>
                    <AppText style={styles.meetingTitleText}>{m.meetingTitle}</AppText>
                    <View
                      style={[
                        styles.meetingStatusTag,
                        isLive
                          ? { backgroundColor: '#DCFCE7', borderColor: '#16A34A' }
                          : { backgroundColor: '#F3F4F6', borderColor: '#9CA3AF' },
                      ]}
                    >
                      <AppText
                        style={[
                          styles.meetingStatusTagText,
                          isLive ? { color: '#15803D' } : { color: '#4B5563' },
                        ]}
                      >
                        {isLive ? '● Live Window' : 'Scheduled'}
                      </AppText>
                    </View>
                  </View>

                  <View style={styles.meetingInfoList}>
                    <AppText style={styles.meetingInfoRow}>
                      📅 Date: <AppText style={styles.meetingInfoVal}>{m.scheduleDate}</AppText>
                    </AppText>
                    <AppText style={styles.meetingInfoRow}>
                      ⏰ Slot: <AppText style={styles.meetingInfoVal}>{m.slotStartTime} - {m.slotEndTime}</AppText>
                    </AppText>
                    <AppText style={styles.meetingInfoRow}>
                      👤 Host: <AppText style={styles.meetingInfoVal}>{m.createdByName}</AppText>
                    </AppText>
                  </View>

                  <TouchableOpacity
                    style={[
                      styles.joinMeetingBtn,
                      !isLive && styles.disabledJoinBtn,
                    ]}
                    disabled={!isLive || meetingLoading}
                    onPress={() => onJoinMeeting(m)}
                    activeOpacity={0.8}
                  >
                    {meetingLoading ? (
                      <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                      <>
                        <Video size={15} color="#FFFFFF" strokeWidth={2.3} />
                        <AppText style={styles.joinMeetingBtnText}>
                          {isLive ? 'Join Live Inspection Call' : 'Inspection Window Closed'}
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
            <AppText style={styles.insuredName}>{assignment.insuredName}</AppText>
            <AppText style={styles.insuredPhone}>{assignment.insuredPhone}</AppText>
            <AppText style={styles.insuredEmail}>{assignment.insuredEmail}</AppText>
          </View>

          {/* Quick 1-Tap Call, SMS & Mail Action Buttons */}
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
        </View>

        {/* Insured Registered Address */}
        <View style={styles.insuredAddressRow}>
          <MapPin size={14} color="#64748B" strokeWidth={2.2} />
          <AppText style={styles.insuredAddressText}>{assignment.insuredAddress}</AppText>
        </View>
      </View>

      {/* E. Incident Detail & Location Card */}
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
            <AppText style={styles.locationAddressText}>{assignment.incidentAddress}</AppText>
            <AppText style={styles.locationDateText}>Date: {assignment.incidentDate}</AppText>
          </View>
        </View>

        {/* Navigation Action Buttons */}
        <View style={styles.mapActionsBar}>
          <TouchableOpacity
            style={styles.openMapSecondaryBtn}
            onPress={() =>
              openMapLocation(assignment.incidentAddress, assignment.insuredName)
            }
            activeOpacity={0.7}
          >
            <Compass size={16} color="#1E293B" strokeWidth={2.2} />
            <AppText style={styles.openMapSecondaryBtnText}>Open in Maps</AppText>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.navigatePrimaryBtn}
            onPress={() =>
              startNavigation({ address: assignment.incidentAddress }, 'Incident Site')
            }
            activeOpacity={0.8}
          >
            <Navigation size={16} color="#FFFFFF" strokeWidth={2.4} />
            <AppText style={styles.navigatePrimaryBtnText}>Get Directions</AppText>
          </TouchableOpacity>
        </View>

        <View style={styles.detailDivider} />

        {/* Contact Details (Workshop In-Charge) */}
        <AppText style={styles.subSectionTitle}>Site Contact Person</AppText>
        <View style={styles.contactCardRow}>
          <View style={styles.contactInfoGroup}>
            <AppText style={styles.contactName}>{assignment.contactName}</AppText>
            <AppText style={styles.contactPhone}>{assignment.contactPhone}</AppText>
          </View>

          <TouchableOpacity
            style={styles.contactCallBtn}
            onPress={() => makePhoneCall(assignment.contactPhone)}
            activeOpacity={0.8}
          >
            <Phone size={13} color="#FFFFFF" strokeWidth={2.3} />
            <AppText style={styles.contactCallBtnText}>Call</AppText>
          </TouchableOpacity>
        </View>
      </View>

      {/* F. All Surveys Hub (Multi-Survey Selector) */}
      <View style={styles.sectionCard}>
        <View style={styles.sectionTitleRow}>
          <View style={[styles.sectionTitleIconBox, { backgroundColor: '#F1F5F9' }]}>
            <SlidersHorizontal size={15} color="#334155" strokeWidth={2.3} />
          </View>
          <AppText style={styles.sectionTitle}>All Surveys ({surveys.length})</AppText>
        </View>

        <AppText style={styles.surveyHelperText}>
          Select a survey to view and manage its uploaded evidence files:
        </AppText>

        <View style={{ gap: 8, marginTop: 8 }}>
          {surveys.map((surv) => {
            const isSelected = surv.surveyId === selectedSurveyId;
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
                  onSelectSurvey(surv.surveyId);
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
                    Assigned: {surv.assignedDate.split('T')[0]}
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
              Uploaded Documents (Survey #{selectedSurveyId})
            </AppText>
          </View>

          <View style={styles.docsCountBadge}>
            <AppText style={styles.docsCountBadgeText}>{currentDocs.length} Files</AppText>
          </View>
        </View>

        {currentDocs.length === 0 ? (
          <View style={styles.noDocsBox}>
            <AppText style={styles.noDocsText}>
              No documents uploaded yet for Survey #{selectedSurveyId}.
            </AppText>
          </View>
        ) : (
          <View style={styles.docListContainer}>
            {currentDocs.map((doc) => {
              const isImage = doc.type === 'image';
              const isPdf = doc.type === 'pdf';
              const isVideo = doc.type === 'video';
              const isApproved = doc.status === 'Approved';

              return (
                <TouchableOpacity
                  key={doc.documentId}
                  style={styles.docItemCard}
                  onPress={() => onPreviewFile(doc)}
                  activeOpacity={0.7}
                >
                  {/* Thumbnail box */}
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
                        {doc.uploadedDateTime.split('T')[0]}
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
  );
};

export default SurveyorDetailsMockSection;
