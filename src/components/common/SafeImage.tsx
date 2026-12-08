import { Image, ImageProps, View, StyleSheet, ImageSourcePropType, StyleProp, ViewStyle, TextStyle } from 'react-native';
import React, { useState, useEffect } from 'react';
import { ShimmerPlaceholder } from './ShimmerLoader';
import { User as UserIcon, Image as ImageIcon } from 'lucide-react-native';
import { Fonts } from '../../theme';
import { AppText } from './AppText';

export interface CustomImageProps extends Omit<ImageProps, 'source' | 'src' | 'alt'> {
  uri?: string | null;
  src?: string | null;
  name?: string | null;
  alt?: string | null;
  fallbackText?: string | null;
  placeholderType?: 'avatar' | 'landscape';
  fallbackSource?: ImageSourcePropType;
  fallbackIcon?: React.ReactNode;
  fallbackMode?: 'icon' | 'initials' | 'image';
  iconColor?: string;
  iconSize?: number;
  showLoader?: boolean;
  containerStyles?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

const AVATAR_COLORS = [
  '#1E40AF', // Royal Blue
  '#0D9488', // Teal
  '#7C3AED', // Violet
  '#C026D3', // Fuchsia
  '#D97706', // Amber
  '#2563EB', // Blue
  '#059669', // Emerald
  '#DC2626', // Red
  '#4F46E5', // Indigo
];

const getAvatarBgColor = (name?: string | null): string => {
  if (!name) return '#EBF3FF';
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % AVATAR_COLORS.length;
  return AVATAR_COLORS[index];
};

const getInitials = (text?: string | null): string => {
  if (!text) return '';
  const clean = text.trim();
  if (!clean || clean.toLowerCase() === 'na' || clean.toLowerCase() === 'null') return '';
  const parts = clean.split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return clean.slice(0, 2).toUpperCase();
};

/**
 * High-Fidelity Intelligent Image Handler providing instantaneous graceful fallback 
 * orchestration for null, corrupted, or broken networked media pipelines with smooth
 * Skeleton loading transitions and dynamic Icons or Initials rendering for profile pictures.
 */
export const SafeImage: React.FC<CustomImageProps> = ({
  uri,
  src,
  name,
  alt,
  fallbackText,
  placeholderType = 'landscape',
  fallbackSource,
  fallbackIcon,
  fallbackMode,
  iconColor,
  iconSize,
  showLoader = false,
  style,
  containerStyles,
  textStyle,
  ...rest
}) => {
  const activeUri = uri || src;
  const isRemote = Boolean(activeUri && typeof activeUri === 'string' && activeUri.trim() !== '');

  const [loading, setLoading] = useState(isRemote);
  const [error, setError] = useState(false);

  useEffect(() => {
    setLoading(Boolean(activeUri && typeof activeUri === 'string' && activeUri.trim() !== ''));
    setError(false);
  }, [activeUri]);

  // Resolve static asset backup
  const UserPlaceholder: ImageSourcePropType = require('../../assets/image/user.png');
  const resolvedFallback: ImageSourcePropType = fallbackSource || UserPlaceholder;

  // Core URI normalization logic (checks empty string and null explicitly)
  const sourceUri: ImageSourcePropType = isRemote ? { uri: activeUri!.trim() } : resolvedFallback;

  // Resolve border radius to match container or placeholder type
  const flatStyle = StyleSheet.flatten([style, containerStyles]);
  const inheritedRadius = flatStyle?.borderRadius;
  const skeletonRadius = typeof inheritedRadius === 'number'
    ? inheritedRadius
    : (placeholderType === 'avatar' ? 9999 : 0);

  // Dimension calculations
  const dimension =
    typeof flatStyle?.width === 'number'
      ? flatStyle.width
      : typeof flatStyle?.height === 'number'
        ? flatStyle.height
        : 48;
  const fontSize = Math.max(12, Math.round(dimension * 0.38));
  const resolvedIconSize = iconSize || Math.max(16, Math.round(dimension * 0.52));

  // Profile avatar initials calculation
  const isAvatar = placeholderType === 'avatar' || Boolean(name);
  const profileName = name || fallbackText || alt;
  const initials = isAvatar ? getInitials(profileName) : '';
  const avatarBgColor = getAvatarBgColor(profileName);

  // Determine fallback rendering when no remote URI or image failed
  const showFallback = !isRemote || error;

  const renderFallbackContent = () => {
    // 1. Explicit Custom Fallback Icon
    if (fallbackIcon) {
      return (
        <View style={[StyleSheet.absoluteFill, styles.centerContainer, { borderRadius: skeletonRadius }]}>
          {fallbackIcon}
        </View>
      );
    }

    // 2. Explicit Initials Mode
    if (fallbackMode === 'initials' && initials.length > 0) {
      return (
        <View
          style={[
            StyleSheet.absoluteFill,
            styles.centerContainer,
            { backgroundColor: avatarBgColor, borderRadius: skeletonRadius },
          ]}
        >
          <AppText
            style={[styles.initialsText, { fontSize }, textStyle]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {initials}
          </AppText>
        </View>
      );
    }

    // 3. Avatar Icon Mode (Default for avatar without initials, or when fallbackMode is 'icon')
    if (isAvatar && (fallbackMode === 'icon' || initials.length === 0)) {
      return (
        <View
          style={[
            StyleSheet.absoluteFill,
            styles.centerContainer,
            { borderRadius: skeletonRadius },
          ]}
        >
          <UserIcon
            size={resolvedIconSize}
            color={iconColor || '#3B82F6'}
            strokeWidth={2.2}
          />
        </View>
      );
    }

    // 4. Initials Fallback if available
    if (initials.length > 0) {
      return (
        <View
          style={[
            StyleSheet.absoluteFill,
            styles.centerContainer,
            { backgroundColor: avatarBgColor, borderRadius: skeletonRadius },
          ]}
        >
          <AppText
            style={[styles.initialsText, { fontSize }, textStyle]}
            numberOfLines={1}
            adjustsFontSizeToFit
          >
            {initials}
          </AppText>
        </View>
      );
    }

    // 5. Landscape generic icon fallback if no fallbackSource is given
    if (placeholderType === 'landscape' && !fallbackSource) {
      return (
        <View
          style={[
            StyleSheet.absoluteFill,
            styles.centerContainer,
            { borderRadius: skeletonRadius },
          ]}
        >
          <ImageIcon
            size={resolvedIconSize}
            color={iconColor || '#9CA3AF'}
            strokeWidth={2}
          />
        </View>
      );
    }

    // 6. Image file fallback
    return (
      <Image
        {...rest}
        source={resolvedFallback}
        style={[StyleSheet.absoluteFill, style as any]}
      />
    );
  };

  return (
    <View style={[styles.container, style as any, containerStyles]}>
      {showFallback ? (
        renderFallbackContent()
      ) : (
        <Image
          {...rest}
          onLoadStart={() => {
            if (isRemote) setLoading(true);
          }}
          onLoad={() => setLoading(false)}
          onLoadEnd={() => setLoading(false)}
          source={sourceUri}
          style={[StyleSheet.absoluteFill, style as any]}
          onError={() => {
            setLoading(false);
            setError(true);
          }}
        />
      )}

      {loading && !error && (
        <ShimmerPlaceholder
          style={StyleSheet.absoluteFill}
          borderRadius={skeletonRadius}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    backgroundColor: '#F3F4F6',
  },
  centerContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  initialsText: {
    color: '#FFFFFF',
    fontFamily: Fonts.bold,
    letterSpacing: 0.5,
  },
});

export default SafeImage;
