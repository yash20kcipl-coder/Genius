import React, { useState, useRef } from 'react';
import { RootStackParamList } from '../../../types';
import BUTTON from '../../../assets/svg/arrow-right.svg';
import { replace } from '../../../navigation/navigationUtils';
import { AppText, SafeView } from '../../../components/common';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { View, StyleSheet, TouchableOpacity, FlatList, Image } from 'react-native';
import { styles } from './styles';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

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

export default function OnboardingScreen({ }: Props) {
  const insets = useSafeAreaInsets();
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    } else {
      replace('Login');
    }
  };

  const handleSkip = () => replace('Login');

  return (
    <SafeView hideTop style={styles.container}>
      <Image
        resizeMode="cover"
        style={StyleSheet.absoluteFill}
        source={require('../../../assets/image/background.jpg')}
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
                source={require('../../../assets/image/onboarding.png')}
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
    </SafeView>
  );
}
