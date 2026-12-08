import React, { useState, useRef } from 'react';
import { View, StyleSheet, TouchableOpacity, Dimensions, FlatList, Image } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RootStackParamList } from '../../types';
import { Colors, Typography, Fonts } from '../../theme';
import BUTTON from '../../assets/svg/arrow-right.svg'

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;
import { AppText, SafeView } from '../../components/common';

const { width, height } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    title: 'Survey App',
    subtitle: 'Fusce tristique, purus eu pellentesque lacinia, nisi erat luctus magna',
  },
  {
    id: '2',
    title: 'Quick Assignments',
    subtitle: 'Accept and track GR assignments with real-time updates and notifications.',
  },
  {
    id: '3',
    title: 'Easy Reporting',
    subtitle: 'Capture photos, videos and documents to submit survey reports instantly.',
  },
];

export default function OnboardingScreen({ navigation }: Props) {
  const insets = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    } else {
      navigation.replace('Login');
    }
  };

  const handleSkip = () => navigation.replace('Login');

  return (
    <SafeView hideTop style={styles.container}>
      <Image
        resizeMode="cover"
        style={StyleSheet.absoluteFill}
        source={require('../../assets/image/background.jpg')}
      />

      <FlatList
        ref={flatListRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.slide}>
            <View style={styles.textContainer}>
              <AppText style={styles.title}>{item.title}</AppText>
              <AppText style={styles.subtitle}>{item.subtitle}</AppText>
            </View>
            <View style={styles.imageContainer}>
              <Image
                resizeMode="contain"
                style={styles.onboardingImage}
                source={require('../../assets/image/onboarding.png')}
              />
            </View>
          </View>
        )}
      />

      {/* Bottom controls */}
      <View
        style={[
          styles.bottomRow,
          { paddingBottom: insets.bottom > 0 ? insets.bottom + 16 : 32 },
        ]}
      >
        <TouchableOpacity onPress={handleSkip} activeOpacity={0.6}>
          <AppText style={styles.skipText}>Skip</AppText>
        </TouchableOpacity>

        <TouchableOpacity style={styles.nextBtn} onPress={handleNext} activeOpacity={0.8}>
          <BUTTON width={24} height={24} />
        </TouchableOpacity>
      </View>
    </SafeView >
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  slide: {
    width,
    height: height - 120,
    flexDirection: 'column',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  textContainer: {
    paddingTop: 80,
    paddingHorizontal: 32,
    alignItems: 'center',
  },
  title: {
    ...Typography.h1,
    fontSize: 32,
    marginBottom: 10,
    textAlign: 'center',
    color: '#2D3142',
    fontFamily: Fonts.bold,
  },
  subtitle: {
    ...Typography.bodyMd,
    color: '#9095A9',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 24,
  },
  imageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingBottom: 20,
  },
  onboardingImage: {
    width: width * 0.85,
    height: height * 0.45,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingBottom: 48,
  },
  skipText: {
    fontSize: 16,
    color: Colors.textSecondary,
    fontFamily: Fonts.medium,
  },
  nextBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  nextArrow: {
    color: Colors.white,
    fontSize: 20,
    fontFamily: Fonts.semiBold,
  },
});
