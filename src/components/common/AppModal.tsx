import React from 'react';
import {
  Modal as RNModal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  TouchableWithoutFeedback,
  ViewStyle,
} from 'react-native';
import {useTheme} from '../../context/ThemeContext';
import {spacing, radius, typography} from '../../theme';
import {Button} from './Button';

interface AppModalProps {
  visible: boolean;
  title: string;
  message?: string;
  onClose: () => void;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
  destructive?: boolean;
  children?: React.ReactNode;
}

export function AppModal({
  visible,
  title,
  message,
  onClose,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  onConfirm,
  destructive = false,
  children,
}: AppModalProps) {
  const {colors} = useTheme();

  return (
    <RNModal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent>
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={[styles.overlay, {backgroundColor: colors.overlay}]}>
          <TouchableWithoutFeedback>
            <View
              style={[
                styles.container,
                {backgroundColor: colors.surface, borderColor: colors.cardBorder},
              ]}>
              <Text style={[typography.headlineSmall, {color: colors.text}]}>
                {title}
              </Text>
              {!!message && (
                <Text
                  style={[
                    typography.bodyMedium,
                    {color: colors.textSecondary, marginTop: spacing.sm},
                  ]}>
                  {message}
                </Text>
              )}
              {children && <View style={{marginTop: spacing.base}}>{children}</View>}
              <View style={styles.actions}>
                <Button
                  label={cancelLabel}
                  onPress={onClose}
                  variant="ghost"
                  style={{flex: 1}}
                />
                {onConfirm && (
                  <Button
                    label={confirmLabel}
                    onPress={() => {
                      onConfirm();
                      onClose();
                    }}
                    variant={destructive ? 'danger' : 'primary'}
                    style={{flex: 1}}
                  />
                )}
              </View>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </RNModal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  container: {
    width: '100%',
    borderRadius: radius.xl,
    padding: spacing.xl,
    borderWidth: 1,
    elevation: 10,
    shadowOffset: {width: 0, height: 8},
    shadowRadius: 16,
    shadowOpacity: 0.15,
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
});
