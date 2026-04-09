import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  StatusBar,
  Image,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withDelay,
  withSpring,
  withTiming,
  FadeInUp,
} from 'react-native-reanimated';
import {StackNavigationProp} from '@react-navigation/stack';
import {useTheme} from '../context/ThemeContext';
import {RootStackParamList} from '../types';
import {spacing, typography, radius} from '../theme';
import analytics from '../services/analytics';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Credits'>;
};

export default function CreditsScreen({navigation}: Props) {
  const {colors, isDark} = useTheme();
  const insets = useSafeAreaInsets();

  React.useEffect(() => {
    analytics.logScreenView('Credits');
  }, []);

  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />

      {/* Hero gradient */}
      <LinearGradient
        colors={['#4A3DE0', '#5B4CF6', '#7C6FFF']}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        style={[styles.hero, {paddingTop: insets.top + spacing.base}]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
          <Icon name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        {/* Logo */}
        <Animated.View
          entering={FadeInUp.duration(500).delay(100)}
          style={styles.logoContainer}>
          <Image
            source={require('../assets/icon.png')}
            style={styles.logoBackground}
            resizeMode="contain"
          />
        </Animated.View>

        <Animated.Text
          entering={FadeInUp.duration(500).delay(200)}
          style={styles.appName}>
          EasyNote
        </Animated.Text>
        <Animated.Text
          entering={FadeInUp.duration(500).delay(300)}
          style={styles.tagline}>
          Tus notas, sin complicaciones.
        </Animated.Text>
        <Animated.Text
          entering={FadeInUp.duration(500).delay(400)}
          style={styles.version}>
          v1.0.0
        </Animated.Text>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          {paddingBottom: insets.bottom + spacing.xxl},
        ]}
        showsVerticalScrollIndicator={false}>

        {/* Main credit card */}
        <Animated.View
          entering={FadeInUp.duration(500).delay(200)}
          style={[
            styles.card,
            {backgroundColor: colors.card, borderColor: colors.cardBorder},
          ]}>
          <View style={styles.quoteIcon}>
            <Icon name="format-quote-open" size={24} color={colors.primary} />
          </View>
          <Text
            style={[
              typography.bodyLarge,
              {
                color: colors.text,
                lineHeight: 26,
                fontStyle: 'italic',
                textAlign: 'center',
              },
            ]}>
            "Desarrollado por TECNO BROS, estudio especializado en software y
            experiencias digitales. Esta aplicación ha sido creada por Ilyas
            (1ly4s0), con un enfoque en rendimiento, estabilidad y una
            experiencia de usuario moderna."
          </Text>
        </Animated.View>

        {/* Developer info */}
        <Animated.View
          entering={FadeInUp.duration(500).delay(300)}
          style={[
            styles.card,
            {backgroundColor: colors.card, borderColor: colors.cardBorder},
          ]}>
          <Text
            style={[
              typography.headlineSmall,
              {color: colors.text, marginBottom: spacing.xl, textAlign: 'center'},
            ]}>
            Equipo
          </Text>

          <CreditRow
            icon="domain"
            label="Estudio"
            value="TECNO BROS"
            colors={colors}
          />
          <CreditRow
            icon="account-tie"
            label="Dirección y desarrollo"
            value="Ilyas / 1ly4s0"
            colors={colors}
          />
          <CreditRow
            icon="android"
            label="Plataforma"
            value="Android"
            colors={colors}
          />
          <CreditRow
            icon="react"
            label="Stack"
            value="React Native CLI"
            colors={colors}
          />
        </Animated.View>

        {/* Tech stack */}
        <Animated.View
          entering={FadeInUp.duration(500).delay(400)}
          style={[
            styles.card,
            {backgroundColor: colors.card, borderColor: colors.cardBorder},
          ]}>
          <Text
            style={[
              typography.headlineSmall,
              {color: colors.text, marginBottom: spacing.xl, textAlign: 'center'},
            ]}>
            Tecnología
          </Text>

          {[
            'React Native 0.73.6',
            'TypeScript',
            'Firebase Analytics',
            'React Navigation',
            'Biometrics nativa',
            'Keychain seguro',
          ].map((tech, idx) => (
            <View
              key={idx}
              style={[
                styles.techItem,
                {borderBottomColor: colors.divider},
              ]}>
              <View
                style={[
                  styles.techDot,
                  {backgroundColor: colors.primary},
                ]}
              />
              <Text
                style={[typography.bodyMedium, {color: colors.textSecondary}]}>
                {tech}
              </Text>
            </View>
          ))}
        </Animated.View>

        {/* Copyright */}
        <Animated.View entering={FadeInUp.duration(500).delay(500)}>
          <Text
            style={[
              typography.labelSmall,
              {
                color: colors.textDisabled,
                textAlign: 'center',
                marginTop: spacing.xl,
                lineHeight: 18,
              },
            ]}>
            © 2026 TECNO BROS. Todos los derechos reservados.{'\n'}
            Diseñado y desarrollado con {'❤'} por 1ly4s0.
          </Text>
        </Animated.View>
      </ScrollView>
    </View>
  );
}

function CreditRow({
  icon,
  label,
  value,
  colors,
}: {
  icon: string;
  label: string;
  value: string;
  colors: any;
}) {
  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          paddingVertical: spacing.md,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderBottomColor: colors.divider,
          gap: spacing.md,
        },
      ]}>
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: radius.sm,
          backgroundColor: colors.primary + '15',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Icon name={icon} size={18} color={colors.primary} />
      </View>
      <View style={{flex: 1}}>
        <Text style={[typography.labelSmall, {color: colors.textSecondary}]}>
          {label}
        </Text>
        <Text style={[typography.bodyMedium, {color: colors.text, fontWeight: '600'}]}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1},
  hero: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  backBtn: {
    alignSelf: 'flex-start',
    padding: spacing.sm,
    marginBottom: spacing.xl,
  },
  logoContainer: {
    marginBottom: spacing.xl,
  },
  logoBackground: {
    width: 108,
    height: 108,
    borderRadius: 30,
    elevation: 12,
    shadowOffset: {width: 0, height: 6},
    shadowOpacity: 0.4,
    shadowRadius: 14,
    shadowColor: '#000',
  },
  appName: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    marginBottom: spacing.xs,
  },
  tagline: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.75)',
    marginBottom: spacing.sm,
  },
  version: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.full,
  },
  content: {
    padding: spacing.xl,
    gap: spacing.base,
  },
  card: {
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    marginBottom: spacing.sm,
  },
  quoteIcon: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  techItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  techDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
