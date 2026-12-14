import React from 'react';
import { AppText } from './AppText';
import { Colors, Fonts, FontSizes, Radius } from '../../theme';
import { FILE_BADGE_CONFIG, getFileCategory } from '../../utils';
import { File, FileSpreadsheet, FileText, Video } from 'lucide-react-native';
import { formatUploadedDate, viewFileInApp } from '../../services/fileViewerService';
import { Image, StyleProp, StyleSheet, TouchableOpacity, View, ViewStyle } from 'react-native';

export interface DocumentItemCardProps {
  name: string;
  uri: string;
  date?: string;
  subtitle?: string;
  status?: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

/**
 * Reusable card row for displaying an uploaded document or media file with
 * a type-specific thumbnail/icon, upload date, and status pill.
 */
export const DocumentItemCard: React.FC<DocumentItemCardProps> = ({
  name,
  uri,
  date,
  subtitle,
  status,
  onPress,
  style,
}) => {
  const category = getFileCategory(name);
  const statusName = status || 'Approved';
  const isApproved = statusName.toLowerCase() === 'approved';
  const statusColor = isApproved ? '#16A34A' : '#D97706';
  const statusBg = isApproved ? '#DCFCE7' : '#FEF3C7';

  const handlePress = () => {
    if (onPress) {
      onPress();
      return;
    }
    void viewFileInApp(uri, name);
  };

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={handlePress}
      style={[styles.fileCard, style]}
    >
      <View style={styles.miniThumbnail}>
        {category === 'image' ? (
          uri.startsWith('mock://') ? (
            <View style={[styles.miniThumbnailImg, { backgroundColor: '#E2E8F0' }]} />
          ) : (
            <Image source={{ uri }} style={styles.miniThumbnailImg} />
          )
        ) : (
          <View
            style={[
              styles.miniThumbnailImg,
              { backgroundColor: FILE_BADGE_CONFIG[category].bg },
            ]}
          >
            {category === 'pdf' ? (
              <FileText size={18} color={FILE_BADGE_CONFIG.pdf.color} strokeWidth={2.2} />
            ) : category === 'video' ? (
              <Video size={18} color={FILE_BADGE_CONFIG.video.color} strokeWidth={2.2} />
            ) : category === 'excel' ? (
              <FileSpreadsheet size={18} color={FILE_BADGE_CONFIG.excel.color} strokeWidth={2.2} />
            ) : (
              <File size={18} color={FILE_BADGE_CONFIG.doc.color} strokeWidth={2.2} />
            )}
          </View>
        )}
      </View>

      <View style={styles.fileInfo}>
        <AppText style={styles.fileNameText} numberOfLines={1}>
          {name}
        </AppText>
        {subtitle ? (
          <AppText style={styles.dateText}>{subtitle}</AppText>
        ) : date ? (
          <AppText style={styles.dateText}>{formatUploadedDate(date)}</AppText>
        ) : null}
      </View>

      {status !== undefined ? (
        <View style={styles.fileRight}>
          <View style={[styles.statusBadge, { backgroundColor: statusBg }]}>
            <AppText style={[styles.statusText, { color: statusColor }]}>
              {statusName}
            </AppText>
          </View>
        </View>
      ) : null}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  fileCard: {
    gap: 10,
    padding: 10,
    borderWidth: 0.5,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radius.lg,
    borderColor: '#E2E8F0',
    backgroundColor: Colors.surfaceSecondary,
  },
  miniThumbnail: {
    width: 40,
    height: 40,
    borderWidth: .5,
    overflow: 'hidden',
    borderRadius: Radius.md,
    borderColor: '#E2E8F0',
  },
  miniThumbnailImg: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileInfo: {
    flex: 1,
  },
  fileNameText: {
    color: '#0F172A',
    fontSize: FontSizes.sm,
    fontFamily: Fonts.bold,
  },
  dateText: {
    color: '#64748B',
    fontSize: FontSizes.s9,
    fontFamily: Fonts.regular,
  },
  fileRight: {
    gap: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadge: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: Radius.full,
  },
  statusText: {
    fontSize: FontSizes.s9,
    fontFamily: Fonts.bold,
  },
});

export default DocumentItemCard;
