import React from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  CheckCircle2,
  Clock,
  FileText,
  Layers,
  SlidersHorizontal,
  Video,
} from 'lucide-react-native';
import { formatTimer } from '../../../utils';
import { AssignmentStatus } from '../../../types';
import type {
  MockDocumentItem,
  MockMeetingItem,
  MockSurveyItem,
} from '../../Surveyor/components/SurveyorDetailsMockSection';
import { Colors, Fonts, FontSizes, Radius } from '../../../theme';
import { AppText, Button, DocumentItemCard, SectionCard } from '../../../components/common';

interface Props {
  elapsedSeconds: number;
  meetingLoading: boolean;
  selectedSurveyId: number;
  surveys: MockSurveyItem[];
  meetings: MockMeetingItem[];
  documents: MockDocumentItem[];
  surveyStatus: AssignmentStatus;
  onSelectSurvey: (surveyId: number) => void;
  onPreviewFile: (doc: MockDocumentItem) => void;
  onJoinMeeting: (meeting: MockMeetingItem) => void;
}

export const VisitSurveyTab: React.FC<Props> = ({
  surveyStatus,
  elapsedSeconds,
  surveys,
  meetings,
  documents,
  selectedSurveyId,
  meetingLoading,
  onSelectSurvey,
  onJoinMeeting,
  onPreviewFile,
}) => {
  const isCompleted = surveyStatus === 'completed';

  return (
    <>
      {/* Live Timer / Completed Strip */}
      {surveyStatus === 'in_progress' && (
        <View style={styles.liveTimerCard}>
          <View style={styles.liveTimerLeft}>
            <Clock size={16} color="#2563EB" strokeWidth={2.3} />
            <AppText style={styles.liveTimerTitle}>Live Inspection Timer</AppText>
          </View>
          <AppText style={styles.liveTimerDigits}>
            {formatTimer(elapsedSeconds)}
          </AppText>
        </View>
      )}

      {isCompleted && (
        <View style={styles.completedStrip}>
          <CheckCircle2 size={16} color="#059669" strokeWidth={2.3} />
          <AppText style={styles.completedText}>
            Inspection Completed ({formatTimer(elapsedSeconds)})
          </AppText>
        </View>
      )}

      {/* Scheduled Inspection Calls */}
      {meetings.length > 0 && (
        <SectionCard>
          <View style={styles.sectionTitleRow}>
            <View style={[styles.iconBox, { backgroundColor: '#EFF6FF' }]}>
              <Video size={15} color="#2563EB" strokeWidth={2.3} />
            </View>
            <AppText style={styles.sectionTitle}>
              Inspection Calls ({meetings.length})
            </AppText>
          </View>

          <View style={styles.listGap}>
            {meetings.map((m) => {
              const isLive = m.meetingStatus === 1;
              return (
                <View key={m.meetingId} style={styles.meetingBox}>

                  <View style={{ flexShrink: 1 }}>
                    <View style={styles.meetingHeaderRow}>
                      <AppText style={styles.meetingTitle} numberOfLines={1}>
                        {m.meetingTitle}
                      </AppText>
                      <View
                        style={[
                          styles.statusTag,
                          isLive ? styles.statusTagLive : styles.statusTagIdle,
                        ]}
                      >
                        <AppText
                          style={[
                            styles.statusTagText,
                            isLive ? { color: '#15803D' } : { color: '#4B5563' },
                          ]}
                        >
                          {isLive ? '● Live' : 'Scheduled'}
                        </AppText>
                      </View>
                    </View>

                    <AppText style={styles.meetingMeta}>
                      {m.scheduleDate} · {m.slotStartTime} – {m.slotEndTime} · {m.createdByName}
                    </AppText>
                  </View>

                  <Button
                    size="sm"
                    loading={meetingLoading}
                    onPress={() => onJoinMeeting(m)}
                    disabled={!isLive || meetingLoading}
                    title={isLive ? 'Join Live Call' : 'Window Closed'}
                    style={[styles.joinBtn, !isLive && styles.joinBtnDisabled]}
                    icon={<Video size={15} color="#FFFFFF" strokeWidth={2.3} />}
                  />
                </View>
              );
            })}
          </View>
        </SectionCard>
      )}

      {/* Surveys Switcher */}
      <SectionCard>
        <View style={styles.sectionTitleRow}>
          <View style={[styles.iconBox, { backgroundColor: '#F1F5F9' }]}>
            <SlidersHorizontal size={15} color="#334155" strokeWidth={2.3} />
          </View>
          <AppText style={styles.sectionTitle}>Surveys ({surveys.length})</AppText>
          <View style={styles.surveyCountPill}>
            <Layers size={12} color={Colors.primary} strokeWidth={2.2} />
            <AppText style={styles.surveyCountText}>#{selectedSurveyId}</AppText>
          </View>
        </View>

        <View style={styles.listGap}>
          {surveys.map((surv) => {
            const isDone = surv.status === 'completed';
            const isActive = surv.status === 'in_progress';
            const isSelected = surv.surveyId === selectedSurveyId;
            const badgeBg = isDone ? '#ECFDF5' : isActive ? '#EFF6FF' : '#F3F4F6';
            const badgeColor = isDone ? '#059669' : isActive ? '#2563EB' : '#4B5563';
            const badgeLabel = isDone ? 'Completed' : isActive ? 'In Progress' : 'Pending';

            return (
              <TouchableOpacity
                key={surv.surveyId}
                activeOpacity={0.75}
                onPress={() => onSelectSurvey(surv.surveyId)}
                style={[styles.surveyItem, isSelected && styles.surveyItemActive]}
              >
                <View style={styles.surveyTopRow}>
                  <View style={styles.surveyTitleRow}>
                    <AppText style={styles.surveyTitle}>Survey #{surv.surveyId}</AppText>
                    {surv.isCurrent && (
                      <View style={styles.currentTag}>
                        <AppText style={styles.currentTagText}>Current</AppText>
                      </View>
                    )}
                  </View>
                  <View
                    style={[
                      styles.statusTag,
                      { backgroundColor: badgeBg, borderColor: badgeColor },
                    ]}
                  >
                    <AppText style={[styles.statusTagText, { color: badgeColor }]}>
                      {badgeLabel}
                    </AppText>
                  </View>
                </View>

                <AppText style={styles.surveySubtitle}>{surv.title}</AppText>
              </TouchableOpacity>
            );
          })}
        </View>
      </SectionCard>

      {/* Uploaded Documents */}
      <SectionCard>
        <View style={styles.docsHeaderRow}>
          <View style={styles.sectionTitleRow}>
            <View style={[styles.iconBox, { backgroundColor: '#F0FDF4' }]}>
              <FileText size={15} color="#16A34A" strokeWidth={2.3} />
            </View>
            <AppText style={styles.sectionTitle}>
              Documents
            </AppText>
          </View>
          <View style={styles.docsCountBadge}>
            <AppText style={styles.docsCountText}>{documents.length} Files</AppText>
          </View>
        </View>

        {documents.length === 0 ? (
          <View style={styles.emptyBox}>
            <AppText style={styles.emptyText}>
              No documents uploaded yet for Survey #{selectedSurveyId}.
            </AppText>
          </View>
        ) : (
          <View style={styles.listGap}>
            {documents.map((doc) => (
              <DocumentItemCard
                uri={doc.uri}
                name={doc.name}
                status={doc.status}
                key={doc.documentId}
                onPress={() => onPreviewFile(doc)}
                subtitle={`${doc.size} · ${doc.uploadedDateTime.split('T')[0]}`}
              />
            ))}
          </View>
        )}
      </SectionCard>
    </>
  );
};

const styles = StyleSheet.create({
  liveTimerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#EFF6FF',
    borderWidth: .5,
    borderColor: '#BFDBFE',
    borderRadius: Radius.lg,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  liveTimerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  liveTimerTitle: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#1E40AF',
  },
  liveTimerDigits: {
    fontSize: FontSizes.base,
    fontFamily: Fonts.extraBold,
    color: '#2563EB',
  },
  completedStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#ECFDF5',
    borderWidth: .5,
    borderColor: '#A7F3D0',
    borderRadius: Radius.lg,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  completedText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
    color: '#065F46',
  },
  sectionTitleRow: {
    gap: 8,
    flexShrink: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconBox: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: FontSizes.base,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    flex: 1,
  },
  surveyCountPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#EFF6FF',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: Radius.full,
  },
  surveyCountText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: Colors.primary,
  },
  listGap: {
    gap: 8,
  },
  meetingBox: {
    gap: 8,
    padding: 12,
    borderWidth: .5,
    borderRadius: 14,
    borderColor: '#E2E8F0',
    backgroundColor: '#fbfcfeff',
  },
  meetingHeaderRow: {
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  meetingTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
    flex: 1,
  },
  meetingMeta: {
    color: '#64748B',
    fontSize: FontSizes.sm,
    fontFamily: Fonts.medium,
  },
  joinBtn: {
    marginHorizontal: 0,
    marginBottom: 0,
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
  },
  joinBtnDisabled: {
    backgroundColor: '#94A3B8',
  },
  surveyItem: {
    gap: 2,
    padding: 12,
    borderWidth: .5,
    borderRadius: 14,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  surveyItemActive: {
    backgroundColor: '#f3f8ffff',
    borderColor: Colors.primary,
  },
  surveyTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  surveyTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  surveyTitle: {
    fontSize: FontSizes.md,
    fontFamily: Fonts.bold,
    color: '#0F172A',
  },
  currentTag: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: Radius.sm,
  },
  currentTagText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
    color: '#1D4ED8',
  },
  surveySubtitle: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.medium,
    color: '#475569',
  },
  statusTag: {
    borderWidth: .5,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: Radius.full,
  },
  statusTagLive: {
    backgroundColor: '#DCFCE7',
    borderColor: '#16A34A',
  },
  statusTagIdle: {
    backgroundColor: '#F3F4F6',
    borderColor: '#9CA3AF',
  },
  statusTagText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },
  docsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  docsCountBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: Radius.full,
  },
  docsCountText: {
    fontSize: FontSizes.xs,
    fontFamily: Fonts.bold,
    color: '#334155',
  },
  emptyBox: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: FontSizes.sm,
    fontFamily: Fonts.medium,
    color: '#94A3B8',
  },
});

export default VisitSurveyTab;
