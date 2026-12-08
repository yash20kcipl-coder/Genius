import { Platform } from 'react-native';

// Replace with your Azure AD Tenant ID (e.g. a GUID, 'organizations', or 'consumers')
// Since this application is single-tenant, you must use your specific Tenant ID instead of 'common'
const TENANT_ID = '6e0f4efd-5d1f-4f72-8ea7-82d8db6d7381';
const CLIENT_ID = '059c882f-d0aa-4f22-9173-2f425cb7fe8a';

export const azureAuthConfig = {
  issuer: `https://login.microsoftonline.com/${TENANT_ID}/v2.0`,
  clientId: CLIENT_ID, // Replace with real Azure AD Client ID
  // Make sure this redirectUrl matches exactly the redirect URI configured in your Azure Portal.
  // In Azure App Registration -> Authentication -> Android, the redirect URI format is typically:
  // msauth://<your-package-name>/<signature-hash-base64-url-encoded>
  // e.g., 'msauth://com.geniuscrawford/YOUR_SIGNATURE_HASH'
  redirectUrl: Platform.select({
    android: 'msauth://com.geniuscrawford/Xo8WBi6jzSxKDVR4drqm84yr9iU=',
    ios: 'msauth.com.geniuscrawford://auth',
    default: 'msauth://com.geniuscrawford/Xo8WBi6jzSxKDVR4drqm84yr9iU=',
  }),
  scopes: ['openid', 'profile', 'email', 'offline_access', 'User.Read'],
  additionalParameters: {
    prompt: 'select_account' as const,
  },
  serviceConfiguration: {
    authorizationEndpoint: `https://login.microsoftonline.com/${TENANT_ID}/oauth2/v2.0/authorize`,
    tokenEndpoint: `https://login.microsoftonline.com/${TENANT_ID}/oauth2/v2.0/token`,
  },
};
