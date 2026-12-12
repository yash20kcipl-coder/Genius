import FileViewer from 'react-native-file-viewer';
import RNFS from 'react-native-fs';
import { showToast } from '../store/actions/toast';

export const viewFileInApp = async (uri: string, name: string) => {
  if (!uri || uri.startsWith('mock://')) {
    showToast('Preview not available', 'This is a mock or local placeholder file.', 'info');
    return;
  }

  try {
    // If it's already a local file path
    if (uri.startsWith('/') || uri.startsWith('file://') || uri.startsWith('content://')) {
      let localPath = uri;
      if (uri.startsWith('file://')) {
        localPath = uri.replace('file://', '');
      }
      await FileViewer.open(localPath, { showOpenWithDialog: true });
      return;
    }

    // Remote URL (http/https). Download to cache directory.
    const sanitizedName = name.replace(/[^a-zA-Z0-9.\-_]/g, '_');
    const localPath = `${RNFS.CachesDirectoryPath}/${sanitizedName}`;

    // If file already exists, open it directly
    const exists = await RNFS.exists(localPath);
    if (exists) {
      await FileViewer.open(localPath, { showOpenWithDialog: true });
      return;
    }

    // Otherwise download
    const downloadResult = await RNFS.downloadFile({
      fromUrl: uri,
      toFile: localPath,
    }).promise;

    if (downloadResult.statusCode === 200) {
      await FileViewer.open(localPath, { showOpenWithDialog: true });
    } else {
      showToast('Error', `Failed to download file. Status: ${downloadResult.statusCode}`, 'error');
    }
  } catch (error: any) {
    console.error('File viewer error:', error);
    showToast('Error', error?.message || 'Could not open this file type. Please check if you have an application installed to preview it.', 'error');
  }
};

export const formatUploadedDate = (dateStr?: string) => {
  if (!dateStr) return 'N/A';
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const day = String(date.getDate()).padStart(2, '0');
    const month = months[date.getMonth()];
    const year = date.getFullYear();
    let hours = date.getHours();
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    const formattedTime = `${hours}:${minutes} ${ampm}`;
    return `${day}-${month}-${year} ${formattedTime}`;
  } catch (e) {
    return dateStr;
  }
};
