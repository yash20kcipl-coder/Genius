export interface MeetingModalProps {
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
