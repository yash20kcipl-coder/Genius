import RNFS from 'react-native-fs';
import apiClient from '../api/apiClient';
import { AppDispatch, store } from '../store/store';
import Storage, { STORAGE_KEYS } from '../utils/storage';
import { checkInternetConnection } from '../utils/networkHelper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { saveDocumentAction, saveJIRMobileAction } from '../store/actions/document';

export interface OfflineUploadItem {
  id: string; // Unique queue item ID
  userId: number;
  surveyId: number;
  retryCount: number;
  claimSurveyorInvestigatorId: number;
  file: {
    uri: string; // Local permanent path (file://...)
    name: string;
    type: string;
  };
}

const OFFLINE_QUEUE_KEY = '@pending_offline_uploads';
const OFFLINE_ACTION_QUEUE_KEY = '@pending_offline_actions';

export type OfflineActionType = 'ACCEPT_REJECT' | 'START_SURVEY' | 'END_SURVEY';

export interface OfflineActionItem {
  id: string;
  type: OfflineActionType;
  payload: Record<string, any>;
  createdAt: string;
  retryCount: number;
}

const OFFLINE_ACTION_ENDPOINTS: Record<OfflineActionType, string> = {
  ACCEPT_REJECT: '/api/mobile/Survey/SurveyAcceptReject',
  START_SURVEY: '/api/mobile/Survey/StartSurvey',
  END_SURVEY: '/api/mobile/Survey/EndSurvey',
};

export const enqueueOfflineAction = async (
  type: OfflineActionType,
  payload: Record<string, any>
): Promise<OfflineActionItem> => {
  const queueJson = await AsyncStorage.getItem(OFFLINE_ACTION_QUEUE_KEY);
  const queue: OfflineActionItem[] = queueJson ? JSON.parse(queueJson) : [];

  const newItem: OfflineActionItem = {
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`,
    type,
    payload,
    createdAt: new Date().toISOString(),
    retryCount: 0,
  };

  queue.push(newItem);
  await AsyncStorage.setItem(OFFLINE_ACTION_QUEUE_KEY, JSON.stringify(queue));
  return newItem;
};

export const getOfflineActionQueue = async (): Promise<OfflineActionItem[]> => {
  try {
    const queueJson = await AsyncStorage.getItem(OFFLINE_ACTION_QUEUE_KEY);
    return queueJson ? JSON.parse(queueJson) : [];
  } catch (error) {
    console.error('Failed to read offline action queue:', error);
    return [];
  }
};

let isProcessingActionQueue = false;

export const processOfflineActionQueue = async (): Promise<number> => {
  if (isProcessingActionQueue) return 0;
  isProcessingActionQueue = true;

  try {
    const isOnline = await checkInternetConnection();
    if (!isOnline) return 0;

    const token =
      (globalThis as any).token ||
      (await Storage.get(STORAGE_KEYS.TOKEN));
    if (!token) return 0;

    const queue = await getOfflineActionQueue();
    if (queue.length === 0) return 0;

    let successCount = 0;
    const remaining: OfflineActionItem[] = [];

    for (let i = 0; i < queue.length; i++) {
      const item = queue[i];
      const endpoint = OFFLINE_ACTION_ENDPOINTS[item.type];
      if (!endpoint) continue;

      try {
        await apiClient.post(endpoint, item.payload);
        successCount++;
      } catch (error) {
        console.error(`Failed to sync offline action ${item.type}:`, error);
        remaining.push({ ...item, retryCount: item.retryCount + 1 }, ...queue.slice(i + 1));
        break;
      }
    }

    await AsyncStorage.setItem(OFFLINE_ACTION_QUEUE_KEY, JSON.stringify(remaining));
    return successCount;
  } finally {
    isProcessingActionQueue = false;
  }
};

/**
 * Save a temporary picked file into a permanent offline directory
 * so it won't be deleted by the OS or cache managers.
 */
export const saveFilePermanently = async (tempUri: string, fileName: string): Promise<string> => {
  try {
    const offlineDir = `${RNFS.DocumentDirectoryPath}/offline_uploads`;
    const exists = await RNFS.exists(offlineDir);
    if (!exists) {
      await RNFS.mkdir(offlineDir);
    }
    const uniqueName = `${Date.now()}_${fileName.replace(/[^a-zA-Z0-9.\-_]/g, '_')}`;
    const destPath = `${offlineDir}/${uniqueName}`;

    let srcPath = tempUri;
    if (tempUri.startsWith('file://')) {
      srcPath = decodeURIComponent(tempUri.replace('file://', ''));
    }

    // copyFile handles content:// URIs and file paths on RNFS
    await RNFS.copyFile(srcPath, destPath);
    return `file://${destPath}`;
  } catch (error) {
    console.error('Error persisting file offline:', error);
    return tempUri; // Fallback to original URI if copy fails
  }
};

/**
 * Add a new item to the offline upload queue
 */
export const enqueueOfflineUpload = async (item: Omit<OfflineUploadItem, 'id' | 'retryCount'>) => {
  try {
    const queueJson = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
    const queue: OfflineUploadItem[] = queueJson ? JSON.parse(queueJson) : [];

    // Save file permanently
    const permanentUri = await saveFilePermanently(item.file.uri, item.file.name);

    const newItem: OfflineUploadItem = {
      ...item,
      id: `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      file: {
        ...item.file,
        uri: permanentUri,
      },
      retryCount: 0,
    };

    queue.push(newItem);
    await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
    console.log('Successfully enqueued offline upload:', newItem.file.name);
    return newItem;
  } catch (error) {
    console.error('Failed to enqueue offline upload:', error);
    throw error;
  }
};

/**
 * Get all pending offline upload items
 */
export const getOfflineQueue = async (): Promise<OfflineUploadItem[]> => {
  try {
    const queueJson = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
    return queueJson ? JSON.parse(queueJson) : [];
  } catch (error) {
    console.error('Failed to read offline queue:', error);
    return [];
  }
};

/**
 * Remove an item from the queue and delete its local permanent file
 */
export const dequeueOfflineUpload = async (id: string) => {
  try {
    const queueJson = await AsyncStorage.getItem(OFFLINE_QUEUE_KEY);
    if (!queueJson) return;

    let queue: OfflineUploadItem[] = JSON.parse(queueJson);
    const itemToDelete = queue.find(i => i.id === id);

    if (itemToDelete && itemToDelete.file.uri.startsWith('file://')) {
      const filePath = itemToDelete.file.uri.replace('file://', '');
      const fileExists = await RNFS.exists(filePath);
      if (fileExists) {
        await RNFS.unlink(filePath);
      }
    }

    queue = queue.filter(i => i.id !== id);
    await AsyncStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
    console.log('Dequeued offline upload item:', id);
  } catch (error) {
    console.error('Failed to dequeue offline upload:', error);
  }
};

export { checkInternetConnection };

let isProcessingQueue = false;

/**
 * Process all items currently in the offline queue.
 * Uploads them via API. Returns the count of successfully uploaded items.
 */
export const processOfflineQueue = async (): Promise<number> => {
  if (isProcessingQueue) {
    return 0;
  }
  isProcessingQueue = true;

  try {
    const isOnline = await checkInternetConnection();
    if (!isOnline) {
      return 0;
    }

    // Bypass background sync completely if the user is not authenticated
    const token =
      (globalThis as any).token ||
      (await Storage.get(STORAGE_KEYS.TOKEN));
    if (!token) {
      return 0;
    }

    const queue = await getOfflineQueue();
    if (queue.length === 0) return 0;

    console.log(`Processing offline queue with ${queue.length} items...`);
    let successCount = 0;

    for (const item of queue) {
      try {
        // Step 1: Upload via SaveDocument
        const docRes = await (store.dispatch as AppDispatch)(
          saveDocumentAction({
            documentId: 0,
            moduleType: 25,
            documentFile: {
              uri: item.file.uri,
              name: item.file.name,
              type: item.file.type,
            },
            userId: item.userId,
          })
        );

        // Step 2: Link via SaveJIRMobile
        const documentId = docRes?.data?.documentId || docRes?.data?.id || docRes?.data || 0;
        if (documentId) {
          await (store.dispatch as AppDispatch)(
            saveJIRMobileAction({
              claimSurveyorInvestigatorId: item.claimSurveyorInvestigatorId,
              documentId: typeof documentId === 'number' ? documentId : Number(documentId),
              surveyId: item.surveyId,
            })
          );

          // Successful upload, remove from queue
          await dequeueOfflineUpload(item.id);
          successCount++;
          console.log(`Offline sync success: ${item.file.name}`);
        }
      } catch (error) {
        console.error(`Failed to process queue item ${item.file.name}:`, error);
        item.retryCount += 1;
        break; // Stop processing further queue items if network failed again
      }
    }

    return successCount;
  } finally {
    isProcessingQueue = false;
  }
};
