import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  FadeIn,
} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {StackNavigationProp} from '@react-navigation/stack';
import {RouteProp} from '@react-navigation/native';
import {RootStackParamList} from '../types';
import {useAuth} from '../context/AuthContext';
import {useTheme} from '../context/ThemeContext';
import {useTranslation} from 'react-i18next';
import {hapticError, hapticSuccess} from '../services/haptics';
import {spacing, typography, radius} from '../theme';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'PinSetup'>;
  route: RouteProp<RootStackParamList, 'PinSetup'>;
};

const PIN_LENGTH = 4;

type Step = 'enter' | 'confirm' | 'verify_delete';

export default function PinSetupScreen({navigation, route}: Props) {
  const isChange = route.params?.isChange ?? false;
  const {colors, isDark} = useTheme();
  const {setPin, clearPin, verifyPin} = useAuth();
  const insets = useSafeAreaInsets();
  const {t} = useTranslation();

  const [step, setStep] = useState<Step>('enter');
  const [firstPin, setFirstPin] = useState('');
  const [currentPin, setCurrentPin] = useState('');
  const [error, setError] = useState('');

  const shakeX = useSharedValue(0);

  const shake = () => {
    shakeX.value = withSequence(
      withTiming(-10, {duration: 50}),
      withTiming(10, {duration: 50}),
      withTiming(-6, {duration: 50}),
      withTiming(6, {duration: 50}),
      withTiming(0, {duration: 50}),
    );
  };

  const handleKey = async (key: string) => {
    if (key === 'del') {
      setCurrentPin(prev => prev.slice(0, -1));
      setError('');
      return;
    }
    const newPin = currentPin + key;
    setCurrentPin(newPin);
    setError('');

    if (newPin.length === PIN_LENGTH) {
      if (step === 'verify_delete') {
        const ok = await verifyPin(newPin);
        if (ok) {
          await clearPin();
          hapticSuccess();
          navigation.goBack();
        } else {
          hapticError();
          shake();
          setError(t('pin.incorrect'));
          setCurrentPin('');
        }
      } else if (step === 'enter') {
        setFirstPin(newPin);
        setCurrentPin('');
        setStep('confirm');
      } else {
        if (newPin === firstPin) {
          await setPin(newPin);
          hapticSuccess();
          navigation.goBack();
        } else {
          hapticError();
          shake();
          setError(t('pin.mismatch'));
          setCurrentPin('');
          setFirstPin('');
          setStep('enter');
        }
      }
    }
  };

  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{translateX: shakeX.value}],
  }));

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      <LinearGradient
        colors={[colors.primary, colors.primaryDark]}
        style={[styles.header, {paddingTop: insets.top + spacing.base}]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.closeBtn}>
          <Icon name="close" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Icon name="shield-lock-outline" size={40} color="#FFFFFF" />
        <Text style={styles.headerTitle}>
          {isChange ? t('pin.change') : t('pin.setup')}
        </Text>
        <Text style={styles.headerSub}>
          {step === 'enter'
            ? t('pin.enterPin')
            : step === 'confirm'
            ? t('pin.confirmPin')
            : t('pin.enterOldPin')}
        </Text>
      </LinearGradient>

      <View style={styles.body}>
        <Animated.View style={[styles.dots, shakeStyle]}>
          {Array.from({length: PIN_LENGTH}).map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor:
                    i < currentPin.length ? colors.primary : colors.divider,
                  borderColor: colors.cardBorder,
                },
              ]}
            />
          ))}
        </Animated.View>

        {!!error && (
          <Animated.Text
            entering={FadeIn}
            style={[
              typography.labelMedium,
              {color: colors.error, textAlign: 'center'},
            ]}>
            {error}
          </Animated.Text>
        )}

        <View style={styles.keypad}>
          {keys.map((key, idx) => {
            if (!key) return <View key={idx} style={styles.keyPlaceholder} />;
            return (
              <TouchableOpacity
                key={idx}
                onPress={() => handleKey(key)}
                activeOpacity={0.7}
                style={[
                  styles.key,
                  {backgroundColor: colors.card, borderColor: colors.cardBorder},
                ]}>
                {key === 'del' ? (
                  <Icon name="backspace-outline" size={22} color={colors.icon} />
                ) : (
                  <Text style={[typography.headlineMedium, {color: colors.text}]}>
                    {key}
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {isChange && (
          <TouchableOpacity
            onPress={() => {
              setStep('verify_delete');
              setCurrentPin('');
              setError('');
            }}
            style={styles.removePinBtn}>
            <Icon name="trash-can-outline" size={18} color={colors.error} />
            <Text
              style={[
                typography.labelMedium,
                {color: colors.error, marginLeft: spacing.xs},
              ]}>
              {t('pin.removePin')}
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1},
  header: {
    alignItems: 'center',
    paddingBottom: spacing.xxl,
    paddingHorizontal: spacing.xl,
    gap: spacing.sm,
  },
  closeBtn: {
    position: 'absolute',
    right: spacing.xl,
    top: 56,
    padding: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  headerSub: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  dots: {
    flexDirection: 'row',
    gap: spacing.base,
    marginBottom: spacing.lg,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
  },
  keypad: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.md,
    width: 280,
    marginTop: spacing.xl,
  },
  key: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  keyPlaceholder: {width: 76, height: 76},
  removePinBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xxl,
    padding: spacing.base,
  },
});
