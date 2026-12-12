/**
 * @format
 */

import App from './App';
import { name as appName } from './app.json';
import { register } from '@videosdk.live/react-native-sdk';
import { AppRegistry, Text, TextInput } from 'react-native';
import { registerGlobals } from '@videosdk.live/react-native-webrtc';

// Disable system font scaling globally across Text and TextInput
if (Text.defaultProps == null) {
  Text.defaultProps = {};
}
Text.defaultProps.allowFontScaling = false;

if (TextInput.defaultProps == null) {
  TextInput.defaultProps = {};
}
TextInput.defaultProps.allowFontScaling = false;

// Must run before any WebRTC/VideoSDK code: registers RTCPeerConnection etc. onto the global object
registerGlobals();
register();

AppRegistry.registerComponent(appName, () => App);
