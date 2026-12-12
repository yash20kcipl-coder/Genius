import apiClient from '../../api/apiClient';
import { getCurrentUserId, getLogDetails } from '../../services/apiService';

export const getMeetingListByClaimIdMobileAction = (claimId: number) => {
  return async (): Promise<any> => {
    const userId = getCurrentUserId();
    const response = await apiClient.post('/api/Meeting/GetMeetingListByClaimIdMobile', {
      req: {
        id: claimId,
        userId,
      },
      log: getLogDetails(userId),
    });
    return response.data;
  };
};

export const getMeetingTokenAction = (meetingUrl: string) => {
  return async (): Promise<any> => {
    const response = await apiClient.post('/api/Meeting/GetMeetingToken', {
      req: { meetingUrl },
      log: getLogDetails(),
    });
    return response.data;
  };
};

export const saveMeetingDocumentAction = (reqData: {
  documentId: number;
  documentType: number;
  meetingId: string | number;
}) => {
  return async (): Promise<any> => {
    const response = await apiClient.post('/api/Meeting/SaveMeetingDocument', {
      req: reqData,
      log: getLogDetails(),
    });
    return response.data;
  };
};

export const meetingEndAction = (reqData: {
  meetingId: string | number;
  email: string;
}) => {
  return async (): Promise<any> => {
    const response = await apiClient.post('/api/Meeting/MeetingEnd', {
      req: reqData,
      log: getLogDetails(),
    });
    return response.data;
  };
};
