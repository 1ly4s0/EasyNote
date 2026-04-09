import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  ViewStyle,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useTheme} from '../../context/ThemeContext';
import {typography, spacing} from '../../theme';

interface HeaderProps {
  title?: string;
  onBack?: () => void;
  rightActions?: React.ReactNode;
  transparent?: boolean;
  style?: ViewStyle;
}

export function Header({
  title,
  onBack,
  rightActions,
  transparent = false,
  style,
}: HeaderProps) {
  const {colors, isDark} = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        {
          paddingTop: insets.top + spacing.sm,
          paddingBottom: spacing.sm,
          paddingHorizontal: spacing.base,
          backgroundColor: transparent ? 'transparent' : colors.surface,
          flexDirection: 'row',
          alignItems: 'center',
          borderBottomWidth: transparent ? 0 : 1,
          borderBottomColor: colors.divider,
        },
        style,
      ]}>
      {onBack && (
        <TouchableOpacity
          onPress={onBack}
          style={styles.backButton}
          hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
          <Icon name="arrow-left" size={24} color={colors.icon} />
        </TouchableOpacity>
      )}
      {!!title && (
        <Text
          style={[
            typography.headlineMedium,
            {color: colors.text, flex: 1, marginLeft: onBack ? spacing.sm : 0},
          ]}
          numberOfLines={1}>
          {title}
        </Text>
      )}
      {rightActions && <View style={styles.rightActions}>{rightActions}</View>}
    </View>
  );
}

const styles = StyleSheet.create({
  backButton: {
    padding: 4,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginLeft: 'auto',
  },
});
