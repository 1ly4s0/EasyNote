import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useTheme} from '../../context/ThemeContext';
import {typography, spacing} from '../../theme';

interface EmptyStateProps {
  icon?: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}

export function EmptyState({
  icon = 'note-outline',
  title,
  subtitle,
  action,
}: EmptyStateProps) {
  const {colors} = useTheme();
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(20);

  React.useEffect(() => {
    opacity.value = withDelay(100, withTiming(1, {duration: 500}));
    translateY.value = withDelay(100, withSpring(0, {damping: 14}));
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{translateY: translateY.value}],
  }));

  return (
    <Animated.View style={[styles.container, animStyle]}>
      <View
        style={[
          styles.iconContainer,
          {backgroundColor: colors.primary + '15'},
        ]}>
        <Icon name={icon} size={48} color={colors.primary + '80'} />
      </View>
      <Text style={[typography.headlineSmall, {color: colors.textSecondary, textAlign: 'center', marginTop: spacing.lg}]}>
        {title}
      </Text>
      {!!subtitle && (
        <Text
          style={[
            typography.bodyMedium,
            {
              color: colors.textDisabled,
              textAlign: 'center',
              marginTop: spacing.sm,
              lineHeight: 22,
            },
          ]}>
          {subtitle}
        </Text>
      )}
      {action && <View style={{marginTop: spacing.xl}}>{action}</View>}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
