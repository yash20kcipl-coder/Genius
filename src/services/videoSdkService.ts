import { sha256 } from 'js-sha256';

export const VIDEOSDK_API_KEY = 'd94945bd-5604-4716-a04d-58fc05924e60';
export const VIDEOSDK_SECRET_KEY = '058ebc2868ecc023f42fe82674067ce9c456e765425d0b1ec97eb8de4d17906d';

/**
 * Base64 URL encoder helper for React Native
 */
const base64url = (source: string): string => {
  const bytes = [];
  for (let i = 0; i < source.length; i++) {
    bytes.push(source.charCodeAt(i));
  }

  // Base64 encoding
  const b64abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let result = '';
  let i = 0;
  const l = bytes.length;

  for (i = 0; i < l; i += 3) {
    const b1 = bytes[i];
    const b2 = i + 1 < l ? bytes[i + 1] : 0;
    const b3 = i + 2 < l ? bytes[i + 2] : 0;

    result += b64abc.charAt(b1 >> 2);
    result += b64abc.charAt(((b1 & 3) << 4) | (b2 >> 4));
    result += i + 1 < l ? b64abc.charAt(((b2 & 15) << 2) | (b3 >> 6)) : '=';
    result += i + 2 < l ? b64abc.charAt(b3 & 63) : '=';
  }

  return result
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
};

/**
 * Generates a signed VideoSDK JWT token using HMAC-SHA256
 */
export const generateVideoSdkToken = (
  apiKey: string = VIDEOSDK_API_KEY,
  secretKey: string = VIDEOSDK_SECRET_KEY,
  roomId?: string
): string => {
  const header = { alg: 'HS256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);
  const exp = now + 86400; // 24 hours validity

  const payload: any = {
    apikey: apiKey,
    permissions: ['allow_join'],
    version: 2,
    roles: ['crawler', 'rtc'],
    iat: now,
    exp: exp,
  };

  if (roomId) {
    payload.roomId = roomId;
  }

  const encodedHeader = base64url(JSON.stringify(header));
  const encodedPayload = base64url(JSON.stringify(payload));
  const signatureInput = `${encodedHeader}.${encodedPayload}`;

  // HMAC-SHA256 calculation using js-sha256
  const hmac = sha256.hmac.create(secretKey);
  hmac.update(signatureInput);
  const signatureHex = hmac.hex();

  // Convert hex to bytes and then base64url
  const signatureBytes = signatureHex.match(/.{1,2}/g)?.map((byte) => parseInt(byte, 16)) || [];
  const signatureString = String.fromCharCode(...signatureBytes);
  const signature = base64url(signatureString);

  return `${signatureInput}.${signature}`;
};
