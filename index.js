/**
 * @format
 */

import { AppRegistry } from 'react-native';
import { registerGlobals } from '@videosdk.live/react-native-webrtc';
import { register } from '@videosdk.live/react-native-sdk';
import App from './App';
import { name as appName } from './app.json';

// Must run before any WebRTC/VideoSDK code: registers RTCPeerConnection etc. onto the global object
registerGlobals();
register();

AppRegistry.registerComponent(appName, () => App);
