import { Colors } from '../../theme';
import { useEffect, useRef } from 'react';
import { RootState } from '../../store/store';
import Splash from '../../assets/svg/splash.svg';
import { RootStackParamList } from '../../types';
import { useDispatch, useSelector } from 'react-redux';
import { checkApkVersion } from '../../store/actions/auth';
import { AppUpdateModal, SafeView } from '../../components/common';
import { Animated, Easing, StyleSheet, Image } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { initBaseUrl, getAppFlavor, FLAVORS } from '../../config/apiConfig';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export default function SplashScreen({ }: Props) {
  const dispatch: any = useDispatch();
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.9)).current;
  const logoTranslateY = useRef(new Animated.Value(14)).current;
  const logoAnimation = useRef<{ stop: () => void } | null>(null);
  const { updateState, accessToken, userDetail } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    const animation = Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 6,
        tension: 70,
        useNativeDriver: true,
      }),
      Animated.timing(logoTranslateY, {
        toValue: 0,
        duration: 450,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]);

    logoAnimation.current = animation;
    animation.start();

    return () => {
      logoAnimation.current?.stop();
      logoOpacity.stopAnimation();
      logoScale.stopAnimation();
      logoTranslateY.stopAnimation();
    };
  }, [logoAnimation, logoOpacity, logoScale, logoTranslateY]);

  useEffect(() => {
    let isMounted = true;

    const performChecks = async () => {
      await initBaseUrl();
      if (accessToken) { (globalThis as any).userId = userDetail?.userId || 0; }
      if (accessToken) { (globalThis as any).token = accessToken; }
      if (!isMounted) return;
      await dispatch(checkApkVersion(userDetail?.userId || 0));
    }

    performChecks();
    return () => { isMounted = false };
  }, [accessToken]);

  return (
    <SafeView style={styles.container}>
      {updateState?.status !== false && (
        <Animated.View
          style={[
            styles.logoContainer,
            {
              opacity: logoOpacity,
              transform: [
                { translateY: logoTranslateY },
                { scale: logoScale },
              ],
            },
          ]}
        >
          {getAppFlavor() === FLAVORS.CLAIMGENIE ? (
            <Image
              resizeMode="contain"
              style={{ width: 260, height: 240 }}
              source={require('../../assets/image/splash.png')}
            />
          ) : (
            <Splash width={243} height={192} />
          )}
        </Animated.View>
      )}
      <AppUpdateModal />
    </SafeView >
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
