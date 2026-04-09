import React, {useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  StatusBar,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import Animated, {FadeInUp, Layout} from 'react-native-reanimated';
import {StackNavigationProp} from '@react-navigation/stack';
import {useTheme} from '../context/ThemeContext';
import {useNotes} from '../context/NotesContext';
import {RootStackParamList, Note} from '../types';
import {spacing, typography, radius} from '../theme';
import {formatDate} from '../utils/dateUtils';
import {stripHtml} from '../utils/noteUtils';
import analytics from '../services/analytics';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Trash'>;
};

export default function TrashScreen({navigation}: Props) {
  const {colors, isDark} = useTheme();
  const insets = useSafeAreaInsets();
  const {trash, restoreNote, permanentDeleteNote, emptyTrash} = useNotes();

  React.useEffect(() => {
    analytics.logScreenView('Trash');
  }, []);

  const handleRestore = useCallback(
    (note: Note) => {
      restoreNote(note.id);
    },
    [restoreNote],
  );

  const handlePermanentDelete = useCallback(
    (note: Note) => {
      Alert.alert(
        'Eliminar permanentemente',
        `"${note.title || 'Sin título'}" se eliminará y no podrá recuperarse.`,
        [
          {text: 'Cancelar', style: 'cancel'},
          {
            text: 'Eliminar',
            style: 'destructive',
            onPress: () => permanentDeleteNote(note.id),
          },
        ],
      );
    },
    [permanentDeleteNote],
  );

  const handleEmptyTrash = useCallback(() => {
    if (trash.length === 0) {return;}
    Alert.alert(
      'Vaciar papelera',
      `Se eliminarán permanentemente ${trash.length} nota${
        trash.length !== 1 ? 's' : ''
      }. Esta acción no se puede deshacer.`,
      [
        {text: 'Cancelar', style: 'cancel'},
        {
          text: 'Vaciar todo',
          style: 'destructive',
          onPress: emptyTrash,
        },
      ],
    );
  }, [trash, emptyTrash]);

  const renderItem = useCallback(
    ({item, index}: {item: Note; index: number}) => {
      const preview = stripHtml(item.content).trim().slice(0, 100);
      return (
        <Animated.View
          entering={FadeInUp.duration(300).delay(index * 50)}
          layout={Layout.springify()}
          style={[
            styles.noteItem,
            {backgroundColor: colors.card, borderColor: colors.cardBorder},
          ]}>
          {/* Content */}
          <View style={styles.noteContent}>
            <Text
              style={[typography.titleMedium, {color: colors.text}]}
              numberOfLines={1}>
              {item.title || 'Sin título'}
            </Text>
            {preview.length > 0 && (
              <Text
                style={[
                  typography.bodySmall,
                  {color: colors.textSecondary, marginTop: 3},
                ]}
                numberOfLines={2}>
                {preview}
              </Text>
            )}
            <Text
              style={[
                typography.labelSmall,
                {color: colors.textDisabled, marginTop: spacing.xs},
              ]}>
              Eliminada {formatDate(item.updatedAt)}
            </Text>
          </View>

          {/* Actions */}
          <View style={styles.noteActions}>
            <TouchableOpacity
              onPress={() => handleRestore(item)}
              style={[
                styles.actionBtn,
                {backgroundColor: colors.primary + '18'},
              ]}
              hitSlop={{top: 6, bottom: 6, left: 6, right: 6}}>
              <Icon name="restore" size={20} color={colors.primary} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handlePermanentDelete(item)}
              style={[
                styles.actionBtn,
                {backgroundColor: colors.error + '18'},
              ]}
              hitSlop={{top: 6, bottom: 6, left: 6, right: 6}}>
              <Icon name="delete-forever" size={20} color={colors.error} />
            </TouchableOpacity>
          </View>
        </Animated.View>
      );
    },
    [colors, handleRestore, handlePermanentDelete],
  );

  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={colors.background}
      />

      {/* Header */}
      <View
        style={[
          styles.header,
          {
            paddingTop: insets.top + spacing.sm,
            borderBottomColor: colors.divider,
            backgroundColor: colors.background,
          },
        ]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}
          hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
          <Icon name="arrow-left" size={24} color={colors.text} />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={[typography.headlineMedium, {color: colors.text}]}>
            Papelera
          </Text>
          {trash.length > 0 && (
            <View
              style={[
                styles.countBadge,
                {backgroundColor: colors.primary + '20'},
              ]}>
              <Text
                style={[typography.labelSmall, {color: colors.primary}]}>
                {trash.length}
              </Text>
            </View>
          )}
        </View>
        {trash.length > 0 && (
          <TouchableOpacity
            onPress={handleEmptyTrash}
            style={styles.emptyBtn}
            hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
            <Icon name="trash-can-outline" size={22} color={colors.error} />
          </TouchableOpacity>
        )}
      </View>

      {/* Hint text */}
      {trash.length > 0 && (
        <View
          style={[
            styles.hintBanner,
            {
              backgroundColor: colors.primary + '12',
              borderColor: colors.primary + '30',
            },
          ]}>
          <Icon
            name="information-outline"
            size={14}
            color={colors.primary}
            style={{marginRight: 6}}
          />
          <Text
            style={[
              typography.labelSmall,
              {color: colors.textSecondary, flex: 1},
            ]}>
            Las notas en la papelera se pueden restaurar o eliminar
            permanentemente.
          </Text>
        </View>
      )}

      <FlatList
        data={trash}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.list,
          {paddingBottom: insets.bottom + spacing.xxl},
          trash.length === 0 && styles.listEmpty,
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={() => (
          <View style={styles.emptyState}>
            <Icon
              name="trash-can-outline"
              size={72}
              color={colors.textDisabled}
            />
            <Text
              style={[
                typography.headlineSmall,
                {color: colors.textSecondary, marginTop: spacing.xl},
              ]}>
              Papelera vacía
            </Text>
            <Text
              style={[
                typography.bodyMedium,
                {
                  color: colors.textDisabled,
                  textAlign: 'center',
                  marginTop: spacing.sm,
                  lineHeight: 22,
                  maxWidth: 260,
                },
              ]}>
              Las notas que elimines aparecerán aquí antes de ser borradas
              definitivamente.
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
  },
  backBtn: {padding: spacing.xs},
  headerCenter: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  countBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  emptyBtn: {padding: spacing.xs},
  hintBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: spacing.xl,
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  list: {
    padding: spacing.xl,
    gap: spacing.md,
  },
  listEmpty: {
    flex: 1,
  },
  noteItem: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.xl,
    padding: spacing.base,
    borderWidth: 1,
    marginBottom: spacing.sm,
    gap: spacing.md,
  },
  noteContent: {flex: 1},
  noteActions: {
    gap: spacing.sm,
  },
  actionBtn: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
});
