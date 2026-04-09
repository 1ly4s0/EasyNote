import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {Note} from '../../types';
import {useTheme} from '../../context/ThemeContext';
import {formatNoteDate} from '../../utils/dateUtils';
import {spacing, radius} from '../../theme';
import {getPreview} from '../../utils/noteUtils';

interface NoteCardProps {
  note: Note;
  onPress: () => void;
  onLongPress: () => void;
  onMenuPress?: () => void;
  style?: ViewStyle;
}

// Accent color for left border per note color key
const NOTE_ACCENTS: Record<string, string> = {
  default: '#3B82F6',
  purple: '#8B5CF6',
  blue: '#3B82F6',
  green: '#10B981',
  yellow: '#F59E0B',
  red: '#EF4444',
  pink: '#EC4899',
};

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

export function NoteCard({note, onPress, onLongPress, onMenuPress, style}: NoteCardProps) {
  const {colors} = useTheme();
  const scale = useSharedValue(1);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{scale: scale.value}],
  }));

  const colorKey = note.color || 'default';
  const accentColor = NOTE_ACCENTS[colorKey] ?? NOTE_ACCENTS.default;
  const bgColor =
    (colors.noteColors as Record<string, string>)[colorKey] ??
    colors.noteColors.default;
  const preview = getPreview(note.content, 120);

  const handlePressIn = () => {
    scale.value = withSpring(0.985, {damping: 18, stiffness: 350});
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, {damping: 18, stiffness: 350});
  };

  return (
    <AnimatedTouchable
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={0.97}
      style={[animStyle, style]}>
      <View
        style={[
          styles.card,
          {backgroundColor: bgColor, borderLeftColor: accentColor},
        ]}>
        {/* Row 1: title + date + pin + menu */}
        <View style={styles.topRow}>
          <View style={styles.titleWrap}>
            {note.isLocked && (
              <Icon
                name="lock"
                size={13}
                color={accentColor}
                style={styles.lockIcon}
              />
            )}
            <Text
              style={[styles.title, {color: colors.text}]}
              numberOfLines={1}>
              {note.title || 'Sin titulo'}
            </Text>
          </View>

          <View style={styles.metaWrap}>
            <Text style={[styles.dateLabel, {color: colors.textSecondary}]}>
              {formatNoteDate(note.updatedAt)}
            </Text>
            {note.isPinned && (
              <Icon
                name="pin"
                size={13}
                color={accentColor}
                style={styles.pinIcon}
              />
            )}
            <TouchableOpacity
              hitSlop={{top: 10, bottom: 10, left: 8, right: 4}}
              onPress={onMenuPress}>
              <Icon
                name="dots-vertical"
                size={18}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Row 2: description or content preview */}
        {note.isLocked ? (
          <Text style={[styles.preview, {color: colors.textSecondary}]}>
            {'• • • • •'}
          </Text>
        ) : note.description ? (
          <Text
            style={[styles.description, {color: colors.textSecondary}]}
            numberOfLines={1}>
            {note.description}
          </Text>
        ) : (
          !!preview && (
            <Text
              style={[styles.preview, {color: colors.textSecondary}]}
              numberOfLines={2}>
              {preview}
            </Text>
          )
        )}
      </View>
    </AnimatedTouchable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    paddingVertical: spacing.md,
    paddingLeft: spacing.base,
    paddingRight: spacing.xs,
    borderLeftWidth: 5,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: spacing.sm,
  },
  lockIcon: {
    marginRight: 5,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  metaWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateLabel: {
    fontSize: 12,
    marginRight: 4,
  },
  pinIcon: {
    marginRight: 2,
  },
  preview: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 2,
    fontStyle: 'italic',
  },
});