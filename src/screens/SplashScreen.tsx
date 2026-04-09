import React, {useEffect} from 'react';
import {View, Text, StyleSheet, StatusBar} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
  withDelay,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {spacing, typography} from '../theme';

export default function SplashScreen() {
  const logoScale = useSharedValue(0.4);
  const logoOpacity = useSharedValue(0);
  const titleOpacity = useSharedValue(0);
  const titleTranslateY = useSharedValue(20);

  useEffect(() => {
    logoScale.value = withSpring(1, {damping: 12, stiffness: 180});
    logoOpacity.value = withTiming(1, {duration: 600});
    titleOpacity.value = withDelay(300, withTiming(1, {duration: 500}));
    titleTranslateY.value = withDelay(
      300,
      withSpring(0, {damping: 14, stiffness: 200}),
    );
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{scale: logoScale.value}],
    opacity: logoOpacity.value,
  }));

  const titleStyle = useAnimatedStyle(() => ({
    opacity: titleOpacity.value,
    transform: [{translateY: titleTranslateY.value}],
  }));

  return (
    <LinearGradient
      colors={['#0F0F1A', '#1A1A2E', '#242242']}
      style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      <Animated.View style={[styles.logoContainer, logoStyle]}>
        <LinearGradient
          colors={['#7C6FFF', '#5B4CF6']}
          style={styles.logoBackground}
          start={{x: 0, y: 0}}
          end={{x: 1, y: 1}}>
          <Icon name="note-text" size={56} color="#FFFFFF" />
        </LinearGradient>
      </Animated.View>

      <Animated.View style={[styles.titleContainer, titleStyle]}>
        <Text style={styles.title}>EasyNote</Text>
        <Text style={styles.slogan}>Tus notas, sin complicaciones.</Text>
      </Animated.View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    marginBottom: spacing.xl,
  },
  logoBackground: {
    width: 112,
    height: 112,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 16,
    shadowColor: '#5B4CF6',
    shadowOffset: {width: 0, height: 8},
    shadowOpacity: 0.6,
    shadowRadius: 20,
  },
  titleContainer: {
    alignItems: 'center',
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  slogan: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 8,
    letterSpacing: 0.2,
  },
});
