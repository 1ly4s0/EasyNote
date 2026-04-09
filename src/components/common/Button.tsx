import React from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import {useTheme} from '../../context/ThemeContext';
import {spacing, radius, typography} from '../../theme';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
  fullWidth?: boolean;
}

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  style,
  textStyle,
  icon,
  fullWidth = false,
}: ButtonProps) {
  const {colors} = useTheme();
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{scale: scale.value}],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.96, {damping: 15, stiffness: 300});
  };
  const handlePressOut = () => {
    scale.value = withSpring(1, {damping: 15, stiffness: 300});
  };

  const containerStyle: ViewStyle = {
    backgroundColor:
      variant === 'primary'
        ? colors.primary
        : variant === 'danger'
        ? colors.error
        : variant === 'secondary'
        ? colors.card
        : 'transparent',
    borderWidth: variant === 'secondary' ? 1.5 : 0,
    borderColor: variant === 'secondary' ? colors.primary : undefined,
    borderRadius: radius.lg,
    paddingVertical:
      size === 'sm' ? spacing.sm : size === 'lg' ? spacing.base : spacing.md,
    paddingHorizontal:
      size === 'sm' ? spacing.md : size === 'lg' ? spacing.xxl : spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: disabled ? 0.5 : 1,
    alignSelf: fullWidth ? 'stretch' : 'flex-start',
    gap: spacing.sm,
  };

  const labelStyle: TextStyle = {
    ...typography.titleMedium,
    color:
      variant === 'primary' || variant === 'danger'
        ? colors.textOnPrimary
        : variant === 'ghost'
        ? colors.primary
        : colors.primary,
    fontWeight: '600',
  };

  return (
    <AnimatedTouchable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      activeOpacity={0.9}
      style={[containerStyle, animStyle, style]}>
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === 'primary' ? '#fff' : colors.primary}
        />
      ) : (
        <>
          {icon && <View>{icon}</View>}
          <Text style={[labelStyle, textStyle]}>{label}</Text>
        </>
      )}
    </AnimatedTouchable>
  );
}
