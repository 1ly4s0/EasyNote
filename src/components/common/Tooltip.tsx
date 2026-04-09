import React, {useEffect, useRef, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated as RNAnimated,
} from 'react-native';
import {useTheme} from '../../context/ThemeContext';
import {typography, spacing, radius} from '../../theme';

interface TooltipProps {
  visible: boolean;
  text: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
  onDismiss?: () => void;
  children: React.ReactNode;
}

export function Tooltip({
  visible,
  text,
  position = 'bottom',
  onDismiss,
  children,
}: TooltipProps) {
  const {colors} = useTheme();
  const opacity = useRef(new RNAnimated.Value(0)).current;

  useEffect(() => {
    RNAnimated.timing(opacity, {
      toValue: visible ? 1 : 0,
      duration: 200,
      useNativeDriver: true,
    }).start();
  }, [visible, opacity]);

  const tooltipStyle = {
    position: 'absolute' as const,
    backgroundColor: colors.text,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    maxWidth: 200,
    zIndex: 999,
    ...(position === 'bottom'
      ? {top: '110%' as any}
      : position === 'top'
      ? {bottom: '110%' as any}
      : {}),
    left: 0,
  };

  return (
    <View style={{position: 'relative'}}>
      {children}
      {visible && (
        <RNAnimated.View style={[tooltipStyle, {opacity}]}>
          <TouchableOpacity onPress={onDismiss} activeOpacity={1}>
            <Text
              style={[typography.labelSmall, {color: colors.surface, lineHeight: 16}]}>
              {text}
            </Text>
          </TouchableOpacity>
        </RNAnimated.View>
      )}
    </View>
  );
}
