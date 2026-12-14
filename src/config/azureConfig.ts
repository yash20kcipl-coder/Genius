import { Platform } from 'react-native';
import { API_KEYS, EXTERNAL_URLS } from './apiConfig';

const TENANT_ID = API_KEYS.AZURE_TENANT_ID;
const CLIENT_ID = API_KEYS.AZURE_CLIENT_ID;

export const azureAuthConfig = {
  clientId: CLIENT_ID, // Replace with real Azure AD Client ID
  // Make sure this redirectUrl matches exactly the redirect URI configured in your Azure Portal.
  // In Azure App Registration -> Authentication -> Android, the redirect URI format is typically:
  // msauth://<your-package-name>/<signature-hash-base64-url-encoded>
  // e.g., 'msauth://com.geniuscrawford/YOUR_SIGNATURE_HASH'
  additionalParameters: { prompt: 'select_account' as const },
  issuer: `${EXTERNAL_URLS.AZURE_LOGIN_BASE_URL}/${TENANT_ID}/v2.0`,
  redirectUrl: Platform.select({
    ios: 'msauth.com.geniuscrawford://auth',
    android: 'msauth://com.geniuscrawford/Xo8WBi6jzSxKDVR4drqm84yr9iU=',
    default: 'msauth://com.geniuscrawford/Xo8WBi6jzSxKDVR4drqm84yr9iU=',
  }),
  scopes: ['openid', 'profile', 'email', 'offline_access', 'User.Read'],
  serviceConfiguration: {
    tokenEndpoint: `${EXTERNAL_URLS.AZURE_LOGIN_BASE_URL}/${TENANT_ID}/oauth2/v2.0/token`,
    authorizationEndpoint: `${EXTERNAL_URLS.AZURE_LOGIN_BASE_URL}/${TENANT_ID}/oauth2/v2.0/authorize`,
  },
};
