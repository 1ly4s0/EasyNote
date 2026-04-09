import React, {useState, useRef} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  Extrapolation,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {StackNavigationProp} from '@react-navigation/stack';
import {useTranslation} from 'react-i18next';
import {RootStackParamList} from '../types';
import {useSettings} from '../context/SettingsContext';
import {Button} from '../components/common/Button';
import analytics from '../services/analytics';
import {spacing, typography, radius} from '../theme';

const {width, height} = Dimensions.get('window');

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Onboarding'>;
};

const SLIDE_META = [
  {icon: 'note-text-outline', iconColor: '#7C6FFF', gradient: ['#5B4CF6', '#7C6FFF']},
  {icon: 'pencil-ruler', iconColor: '#FF6B6B', gradient: ['#FF6B6B', '#FF8E8E']},
  {icon: 'lock-outline', iconColor: '#4CAF50', gradient: ['#43A047', '#66BB6A']},
  {icon: 'magnify', iconColor: '#FFD166', gradient: ['#F9A825', '#FFD166']},
];

export default function OnboardingScreen({navigation}: Props) {
  const scrollRef = useRef<ScrollView>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const {settings, updateSettings} = useSettings();
  const {t} = useTranslation();
  const buttonScale = useSharedValue(1);

  type SlideText = {title: string; subtitle: string; description: string};
  const slideTexts: SlideText[] = t('onboarding.slides', {returnObjects: true});
  const slides = SLIDE_META.map((meta, i) => ({
    ...meta,
    title: slideTexts[i]?.title ?? '',
    subtitle: slideTexts[i]?.subtitle ?? '',
    description: slideTexts[i]?.description ?? '',
  }));

  const handleScroll = (event: any) => {
    const slide = Math.round(event.nativeEvent.contentOffset.x / width);
    setCurrentSlide(slide);
  };

  const goToNext = () => {
    if (currentSlide < slides.length - 1) {
      const next = currentSlide + 1;
      scrollRef.current?.scrollTo({x: next * width, animated: true});
      setCurrentSlide(next); // set immediately — scrollTo doesn't reliably fire onMomentumScrollEnd on Android
    } else {
      handleFinish();
    }
  };

  const handleFinish = async () => {
    await updateSettings({hasCompletedOnboarding: true});
    await analytics.logOnboardingComplete();
    if (!settings.hasAcceptedTerms) {
      navigation.replace('Terms');
    } else {
      navigation.replace('Main');
    }
  };

  const btnAnim = useAnimatedStyle(() => ({
    transform: [{scale: buttonScale.value}],
  }));

  const isLast = currentSlide === slides.length - 1;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleScroll}
        scrollEventThrottle={16}>
        {slides.map((slide, idx) => (
          <LinearGradient
            key={idx}
            colors={[slide.gradient[0], slide.gradient[1], '#0F0F1A']}
            locations={[0, 0.4, 1]}
            style={[styles.slide]}>
            <View style={styles.slideContent}>
              <View
                style={[
                  styles.iconContainer,
                  {backgroundColor: 'rgba(255,255,255,0.15)'},
                ]}>
                <Icon name={slide.icon} size={72} color="#FFFFFF" />
              </View>

              <View style={styles.textBlock}>
                <Text style={styles.slideTitle}>{slide.title}</Text>
                <Text style={styles.slideSubtitle}>{slide.subtitle}</Text>
                <Text style={styles.slideDescription}>{slide.description}</Text>
              </View>
            </View>
          </LinearGradient>
        ))}
      </ScrollView>

      {/* Bottom controls */}
      <View style={styles.footer}>
        {/* Dots */}
        <View style={styles.dots}>
          {slides.map((_, idx) => (
            <View
              key={idx}
              style={[
                styles.dot,
                idx === currentSlide
                  ? styles.dotActive
                  : styles.dotInactive,
              ]}
            />
          ))}
        </View>

        {/* Skip / Next */}
        <View style={styles.footerActions}>
          {!isLast && (
            <TouchableOpacity onPress={handleFinish} style={styles.skipButton}>
              <Text style={styles.skipText}>{t('common.skip')}</Text>
            </TouchableOpacity>
          )}
          <Animated.View style={[{flex: 1}, btnAnim]}>
            <Button
              label={isLast ? t('common.start') : t('common.next')}
              onPress={goToNext}
              variant="primary"
              fullWidth
              size="lg"
            />
          </Animated.View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F0F1A',
  },
  slide: {
    width,
    minHeight: height,
    alignItems: 'center',
    justifyContent: 'center',
  },
  slideContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingTop: 80,
    paddingBottom: 180,
  },
  iconContainer: {
    width: 148,
    height: 148,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xxxl,
  },
  textBlock: {
    alignItems: 'center',
  },
  slideTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: -0.3,
    marginBottom: spacing.sm,
  },
  slideSubtitle: {
    fontSize: 16,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.75)',
    textAlign: 'center',
    marginBottom: spacing.base,
  },
  slideDescription: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.55)',
    textAlign: 'center',
    lineHeight: 22,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(15,15,26,0.9)',
    paddingHorizontal: spacing.xl,
    paddingBottom: 40,
    paddingTop: spacing.xl,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.06)',
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginBottom: spacing.xl,
  },
  dot: {
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 24,
    backgroundColor: '#7C6FFF',
  },
  dotInactive: {
    width: 6,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  footerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
  },
  skipButton: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
  },
  skipText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 15,
    fontWeight: '500',
  },
});
