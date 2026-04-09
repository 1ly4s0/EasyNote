import React, {useRef, useCallback} from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  TextInputProps,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSpring,
} from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useTheme} from '../../context/ThemeContext';
import {spacing, radius} from '../../theme';

interface SearchBarProps extends Omit<TextInputProps, 'style'> {
  value: string;
  onChangeText: (text: string) => void;
  onClear?: () => void;
  placeholder?: string;
}

export function SearchBar({
  value,
  onChangeText,
  onClear,
  placeholder = 'Buscar notas...',
  ...rest
}: SearchBarProps) {
  const {colors} = useTheme();
  const inputRef = useRef<TextInput>(null);
  const focusAnim = useSharedValue(0);

  const containerStyle = useAnimatedStyle(() => ({
    borderColor: focusAnim.value === 1 ? colors.primary : 'transparent',
    shadowOpacity: withTiming(focusAnim.value === 1 ? 0.12 : 0.04, {
      duration: 200,
    }),
  }));

  const handleFocus = () => {
    focusAnim.value = withTiming(1, {duration: 200});
  };

  const handleBlur = () => {
    focusAnim.value = withTiming(0, {duration: 200});
  };

  return (
    <Animated.View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: colors.searchBackground,
          borderRadius: radius.xxl,
          borderWidth: 1.5,
          paddingHorizontal: spacing.base,
          paddingVertical: spacing.sm,
          shadowColor: colors.primary,
          shadowOffset: {width: 0, height: 2},
          shadowRadius: 6,
        },
        containerStyle,
      ]}>
      <Icon
        name="magnify"
        size={20}
        color={value ? colors.primary : colors.icon}
        style={{marginRight: spacing.sm}}
      />
      <TextInput
        ref={inputRef}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.placeholder}
        onFocus={handleFocus}
        onBlur={handleBlur}
        returnKeyType="search"
        style={{
          flex: 1,
          fontSize: 15,
          color: colors.text,
          padding: 0,
        }}
        {...rest}
      />
      {!!value && (
        <TouchableOpacity
          onPress={() => {
            onChangeText('');
            onClear?.();
          }}
          hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
          <Icon name="close-circle" size={18} color={colors.textSecondary} />
        </TouchableOpacity>
      )}
    </Animated.View>
  );
}
