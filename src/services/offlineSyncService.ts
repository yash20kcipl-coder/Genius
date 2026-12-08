import { Platform } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RNFS from 'react-native-fs';
import { saveDocument, saveJIRMobile } from './apiService';
import { STATIC_BASE_URL } from '../config/apiConfig';

export interface OfflineUploadItem {
  id: string; // Unique queue item ID
  surveyId: number;
  claimSurveyorInvestigatorId: number;
  userId: number;
  file: {
    uri: string; // Local permanent path (file://...)
    name: string;
    type: string;
  };
  retryCount: number;
}

const OFFLINE_QUEUE_KEY = '@pending_offline_uploads';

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

export const checkInternetConnection = async (): Promise<boolean> => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const version = Platform.OS === 'android' ? DeviceInfo.getBuildNumber() : DeviceInfo.getBuildNumber();
    let userId = 0;
    try {
      const { useAuthStore } = require('../store');
      userId = useAuthStore.getState().userId || 0;
    } catch (e) {}
    const response = await fetch(`${STATIC_BASE_URL}api/mobile/App/ApkVersionCheck`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        req: { platform: Platform.OS === 'android' ? 1 : 2, version },
        log: {
          userId,
          platform: Platform.OS === 'android' ? '1' : '2',
          deviceName: Platform.OS === 'android' ? 'Android Device' : 'iOS Device',
          deviceModel: Platform.OS === 'android' ? 'Android Model' : 'iOS Model',
          devicePlatform: Platform.OS,
        },
      }),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response.status === 200 || response.ok;
  } catch (error) {
    return false;
  }
};

/**
 * Process all items currently in the offline queue.
 * Uploads them via API. Returns the count of successfully uploaded items.
 */
export const processOfflineQueue = async (): Promise<number> => {
  const isOnline = await checkInternetConnection();
  if (!isOnline) {
    return 0;
  }

  // Bypass background sync completely if the user is not authenticated
  const token = await AsyncStorage.getItem('auth_access_token') || await AsyncStorage.getItem('auth_token');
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
      const docRes = await saveDocument({
        documentId: 0,
        moduleType: 25,
        documentFile: {
          uri: item.file.uri,
          name: item.file.name,
          type: item.file.type,
        },
        userId: item.userId,
      });

      // Step 2: Link via SaveJIRMobile
      const documentId = docRes?.data?.documentId || docRes?.data?.id || docRes?.data || 0;
      if (documentId) {
        await saveJIRMobile({
          claimSurveyorInvestigatorId: item.claimSurveyorInvestigatorId,
          documentId: typeof documentId === 'number' ? documentId : Number(documentId),
          surveyId: item.surveyId,
        });

        // Successful upload, remove from queue
        await dequeueOfflineUpload(item.id);
        successCount++;
        console.log(`Offline sync success: ${item.file.name}`);
      }
    } catch (error) {
      console.error(`Failed to process queue item ${item.file.name}:`, error);
      // Increment retry count or handle persistent failures
      item.retryCount += 1;
      // If failed too many times, we can keep it but stop blocking, or handle network disconnection
      break; // Stop processing further queue items if network failed again
    }
  }

  return successCount;
};
