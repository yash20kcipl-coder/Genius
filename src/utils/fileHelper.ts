export type FileCategory = 'image' | 'pdf' | 'video' | 'excel' | 'doc';

const EXTENSION_CATEGORY_MAP: Record<string, FileCategory> = {
  png: 'image',
  jpg: 'image',
  jpeg: 'image',
  webp: 'image',
  gif: 'image',
  pdf: 'pdf',
  mp4: 'video',
  mov: 'video',
  avi: 'video',
  '3gp': 'video',
  mkv: 'video',
  xls: 'excel',
  xlsx: 'excel',
};

export const FILE_BADGE_CONFIG: Record<
  Exclude<FileCategory, 'image'>,
  { label: string; color: string; bg: string }
> = {
  pdf: { label: 'PDF', color: '#EF4444', bg: '#FEE2E2' },
  video: { label: 'VID', color: '#475569', bg: '#F1F5F9' },
  excel: { label: 'XLS', color: '#16A34A', bg: '#DCFCE7' },
  doc: { label: 'DOC', color: '#0284C7', bg: '#E0F2FE' },
};

/**
 * Classifies a file into a UI category based on its filename extension.
 */
export const getFileCategory = (fileName?: string): FileCategory => {
  const ext = fileName?.split('.').pop()?.toLowerCase() ?? '';
  return EXTENSION_CATEGORY_MAP[ext] ?? 'doc';
};
