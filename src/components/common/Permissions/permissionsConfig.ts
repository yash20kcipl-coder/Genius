import { Permission, PermissionsAndroid, Platform } from 'react-native';

export type AppPermissionType = 'location' | 'camera' | 'microphone' | 'call' | 'storage';

export interface PermissionConfigItem {
  type: AppPermissionType;
  title: string;
  description: string;
  androidPermissions: Permission[];
}

export const PERMISSIONS_CONFIG: PermissionConfigItem[] = [
  {
    type: 'location',
    title: 'Location Permission Required',
    description:
      'Please allow location access so we can record your journey start and stop points and calculate the shortest route.',
    androidPermissions: [PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION],
  },
  {
    type: 'camera',
    title: 'Camera Access Required',
    description:
      'This app needs access to your camera to capture survey photos, videos, and document scans.',
    androidPermissions: [PermissionsAndroid.PERMISSIONS.CAMERA],
  },
  {
    type: 'microphone',
    title: 'Microphone Access Required',
    description:
      'This app needs access to your microphone for audio during video recordings and calls.',
    androidPermissions: [PermissionsAndroid.PERMISSIONS.RECORD_AUDIO],
  },
  {
    type: 'call',
    title: 'Camera & Microphone Required',
    description:
      'Camera and Microphone permissions are required to join live video inspection calls.',
    androidPermissions: [
      PermissionsAndroid.PERMISSIONS.CAMERA,
      PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
    ],
  },
  {
    type: 'storage',
    title: 'Storage Access Required',
    description:
      'This app needs access to device storage to save and open survey documents and media files.',
    androidPermissions:
      Platform.OS === 'android' && Number(Platform.Version) < 33
        ? [
            PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
            PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          ]
        : [],
  },
];
