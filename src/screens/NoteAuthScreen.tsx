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
  withTiming,
  withSequence,
  withSpring,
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
import {checkBiometrics, promptBiometric} from '../services/biometrics';
import {hapticError, hapticSuccess} from '../services/haptics';
import {spacing, typography, radius} from '../theme';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'NoteAuth'>;
  route: RouteProp<RootStackParamList, 'NoteAuth'>;
};

const PIN_LENGTH = 4;

export default function NoteAuthScreen({navigation, route}: Props) {
  const {noteId} = route.params;
  const {colors, isDark} = useTheme();
  const {verifyPin, isPinSet} = useAuth();
  const insets = useSafeAreaInsets();

  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [biometricsAvailable, setBiometricsAvailable] = useState(false);

  const shakeX = useSharedValue(0);
  const dotsScale = useSharedValue(1);

  useEffect(() => {
    (async () => {
      const result = await checkBiometrics();
      setBiometricsAvailable(result.available);
      if (result.available && isPinSet) {
        handleBiometric();
      }
    })();
  }, [isPinSet]);

  const shake = () => {
    shakeX.value = withSequence(
      withTiming(-12, {duration: 50}),
      withTiming(12, {duration: 50}),
      withTiming(-8, {duration: 50}),
      withTiming(8, {duration: 50}),
      withTiming(0, {duration: 50}),
    );
  };

  const handleBiometric = async () => {
    const result = await promptBiometric('Autentícate para ver la nota');
    if (result.success) {
      hapticSuccess();
      navigation.replace('Editor', {noteId});
    }
  };

  const handleKeyPress = async (key: string) => {
    if (key === 'del') {
      setPin(prev => prev.slice(0, -1));
      setError('');
      return;
    }
    const newPin = pin + key;
    setPin(newPin);
    setError('');

    if (newPin.length === PIN_LENGTH) {
      const valid = await verifyPin(newPin);
      if (valid) {
        hapticSuccess();
        navigation.replace('Editor', {noteId});
      } else {
        hapticError();
        shake();
        setError('PIN incorrecto');
        setPin('');
      }
    }
  };

  const shakeStyle = useAnimatedStyle(() => ({
    transform: [{translateX: shakeX.value}],
  }));

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'];

  return (
    <View
      style={[
        styles.container,
        {backgroundColor: isDark ? colors.background : colors.surface},
      ]}>
      <StatusBar
        barStyle="light-content"
        backgroundColor="transparent"
        translucent
      />

      <LinearGradient
        colors={[colors.primary, colors.primaryDark]}
        style={[styles.header, {paddingTop: insets.top + spacing.base}]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.closeBtn}
          hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
          <Icon name="close" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Icon name="lock" size={36} color="#FFFFFF" style={{marginBottom: spacing.sm}} />
        <Text style={styles.headerTitle}>Nota Protegida</Text>
        <Text style={styles.headerSub}>Introduce tu PIN para continuar</Text>
      </LinearGradient>

      <View style={styles.body}>
        {/* PIN dots */}
        <Animated.View style={[styles.dots, shakeStyle]}>
          {Array.from({length: PIN_LENGTH}).map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor:
                    i < pin.length ? colors.primary : colors.divider,
                  borderColor: colors.cardBorder,
                },
              ]}
            />
          ))}
        </Animated.View>

        {!!error && (
          <Animated.Text
            entering={FadeIn.duration(150)}
            style={[
              typography.labelMedium,
              {color: colors.error, textAlign: 'center'},
            ]}>
            {error}
          </Animated.Text>
        )}

        {/* Keypad */}
        <View style={styles.keypad}>
          {keys.map((key, idx) => {
            if (!key)
              return (
                <View key={idx} style={styles.keyPlaceholder} />
              );
            return (
              <TouchableOpacity
                key={idx}
                onPress={() => handleKeyPress(key)}
                activeOpacity={0.7}
                style={[
                  styles.key,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.cardBorder,
                  },
                ]}>
                {key === 'del' ? (
                  <Icon name="backspace-outline" size={22} color={colors.icon} />
                ) : (
                  <Text
                    style={[typography.headlineMedium, {color: colors.text}]}>
                    {key}
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Biometric fallback */}
        {biometricsAvailable && (
          <TouchableOpacity
            onPress={handleBiometric}
            style={styles.biometricBtn}>
            <Icon name="fingerprint" size={28} color={colors.primary} />
            <Text
              style={[
                typography.labelMedium,
                {color: colors.primary, marginTop: spacing.xs},
              ]}>
              Usar biometría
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
  },
  closeBtn: {
    position: 'absolute',
    right: spacing.xl,
    top: 56,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: spacing.xs,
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
  keyPlaceholder: {
    width: 76,
    height: 76,
  },
  biometricBtn: {
    alignItems: 'center',
    marginTop: spacing.xxl,
    padding: spacing.base,
  },
});
