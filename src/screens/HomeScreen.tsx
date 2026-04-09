import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  FadeIn,
  FadeInDown,
} from 'react-native-reanimated';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {StackNavigationProp} from '@react-navigation/stack';
import {useNotes} from '../context/NotesContext';
import {useTheme} from '../context/ThemeContext';
import {useSettings} from '../context/SettingsContext';
import {useAuth} from '../context/AuthContext';
import {useTranslation} from 'react-i18next';
import {Note, RootStackParamList, SortOrder} from '../types';
import {NoteCard} from '../components/common/NoteCard';
import {SearchBar} from '../components/common/SearchBar';
import {EmptyState} from '../components/common/EmptyState';
import {AppModal} from '../components/common/AppModal';
import analytics from '../services/analytics';
import {hapticLight, hapticMedium} from '../services/haptics';
import {spacing, typography, radius} from '../theme';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Main'>;
};

type ActionSheetNote = {note: Note; visible: boolean};

type ListItem =
  | {type: 'year'; year: string}
  | {type: 'note'; note: Note; idx: number};

function buildListItems(notes: Note[]): ListItem[] {
  const items: ListItem[] = [];
  let lastYear = '';
  let idx = 0;
  for (const note of notes) {
    const year = new Date(note.updatedAt).getFullYear().toString();
    if (year !== lastYear) {
      items.push({type: 'year', year});
      lastYear = year;
    }
    items.push({type: 'note', note, idx});
    idx++;
  }
  return items;
}

export default function HomeScreen({navigation}: Props) {
  const {colors, isDark} = useTheme();
  const {settings} = useSettings();
  const insets = useSafeAreaInsets();
  const {t} = useTranslation();
  const {
    filteredNotes,
    isLoading,
    createNote,
    deleteNote,
    duplicateNote,
    togglePin,
    toggleLock,
    sortOrder,
    setSortOrder,
    searchQuery,
    setSearchQuery,
  } = useNotes();

  const sortOptions: {label: string; value: SortOrder; icon: string}[] = [
    {label: t('home.sort.recent'), value: 'updatedAt', icon: 'clock-outline'},
    {label: t('home.sort.created'), value: 'createdAt', icon: 'calendar-outline'},
    {label: t('home.sort.alpha'), value: 'alphabetical', icon: 'sort-alphabetical-ascending'},
    {label: t('home.sort.pinned'), value: 'pinned', icon: 'pin-outline'},
  ];

  const [actionSheet, setActionSheet] = useState<ActionSheetNote>({
    note: {} as Note,
    visible: false,
  });
  const [deleteModal, setDeleteModal] = useState<{
    visible: boolean;
    noteId: string;
  }>({visible: false, noteId: ''});
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showNoPinModal, setShowNoPinModal] = useState(false);
  const {isPinSet} = useAuth();

  const fabScale = useSharedValue(1);
  const fabAnim = useAnimatedStyle(() => ({
    transform: [{scale: fabScale.value}],
  }));

  const handleCreateNote = useCallback(async () => {
    hapticLight();
    fabScale.value = withSpring(0.9, {damping: 10}, () => {
      fabScale.value = withSpring(1);
    });
    const note = await createNote();
    await analytics.logNoteCreate();
    navigation.navigate('Editor', {noteId: note.id, isNew: true});
  }, [createNote, navigation, fabScale]);

  const handleNotePress = useCallback(
    (note: Note) => {
      hapticLight();
      if (note.isLocked) {
        navigation.navigate('NoteAuth', {noteId: note.id});
      } else {
        navigation.navigate('Editor', {noteId: note.id});
      }
    },
    [navigation],
  );

  const handleMenuPress = useCallback((note: Note) => {
    hapticMedium();
    setActionSheet({note, visible: true});
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    await deleteNote(deleteModal.noteId);
    await analytics.logNoteDelete(deleteModal.noteId);
    hapticLight();
  }, [deleteNote, deleteModal.noteId]);

  const listData = buildListItems(filteredNotes);

  const renderItem = useCallback(
    ({item}: {item: ListItem}) => {
      if (item.type === 'year') {
        return (
          <View style={styles.yearRow}>
            <Text style={[styles.yearText, {color: colors.textSecondary}]}>
              {item.year}
            </Text>
            <TouchableOpacity
              onPress={() => setShowSortMenu(s => !s)}
              style={styles.sortBtn}
              hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
              <Icon
                name="sort-variant"
                size={18}
                color={showSortMenu ? colors.primary : colors.textSecondary}
              />
            </TouchableOpacity>
          </View>
        );
      }
      return (
        <Animated.View entering={FadeInDown.duration(220).delay(item.idx * 25)}>
          <NoteCard
            note={item.note}
            onPress={() => handleNotePress(item.note)}
            onLongPress={() => handleMenuPress(item.note)}
            onMenuPress={() => handleMenuPress(item.note)}
            style={styles.noteCard}
          />
        </Animated.View>
      );
    },
    [handleNotePress, handleMenuPress, colors, showSortMenu],
  );

  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor="transparent"
        translucent
      />

      {/* Header */}
      <View
        style={[
          styles.header,
          {paddingTop: insets.top + spacing.xs, backgroundColor: colors.background},
        ]}>
        <View style={styles.headerRow}>
          <TouchableOpacity
            onPress={() => navigation.navigate('Settings')}
            style={styles.headerBtn}
            hitSlop={{top: 6, bottom: 6, left: 6, right: 6}}>
            <Icon name="cog-outline" size={24} color={colors.icon} />
          </TouchableOpacity>

          <Text style={[styles.headerTitle, {color: colors.text}]}>{t('home.title')}</Text>

          <TouchableOpacity
            onPress={() => {
              setShowSearch(s => !s);
              if (showSearch) setSearchQuery('');
            }}
            style={styles.headerBtn}
            hitSlop={{top: 6, bottom: 6, left: 6, right: 6}}>
            <Icon
              name={showSearch ? 'close' : 'magnify'}
              size={24}
              color={showSearch ? colors.primary : colors.icon}
            />
          </TouchableOpacity>
        </View>

        {showSearch && (
          <Animated.View entering={FadeIn.duration(180)} style={styles.searchWrap}>
            <SearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </Animated.View>
        )}
      </View>

      {/* Sort dropdown (absolute, overlays list) */}
      {showSortMenu && (
        <Animated.View
          entering={FadeIn.duration(140)}
          style={[
            styles.sortMenu,
            {
              top: insets.top + 54,
              backgroundColor: colors.card,
              borderColor: colors.cardBorder,
            },
          ]}>
          {sortOptions.map(opt => (
            <TouchableOpacity
              key={opt.value}
              onPress={() => {
                setSortOrder(opt.value);
                setShowSortMenu(false);
                hapticLight();
              }}
              style={[
                styles.sortOption,
                sortOrder === opt.value && {backgroundColor: colors.primary + '15'},
              ]}>
              <Icon
                name={opt.icon}
                size={16}
                color={sortOrder === opt.value ? colors.primary : colors.icon}
              />
              <Text
                style={[
                  typography.labelMedium,
                  {color: sortOrder === opt.value ? colors.primary : colors.text},
                ]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </Animated.View>
      )}

      {/* Notes list */}
      {!isLoading && filteredNotes.length === 0 ? (
        <EmptyState
          icon={searchQuery ? 'magnify-close' : 'note-plus-outline'}
          title={searchQuery ? t('home.noResults') : t('home.noNotes')}
          subtitle={
            searchQuery
              ? t('home.noResultsHint', {query: searchQuery})
              : t('home.noNotesHint')
          }
        />
      ) : (
        <FlatList
          data={listData}
          renderItem={renderItem}
          keyExtractor={item =>
            item.type === 'year' ? `yr-${item.year}` : item.note.id
          }
          contentContainerStyle={[
            styles.listContent,
            {paddingBottom: insets.bottom + 88},
          ]}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* FAB */}
      <Animated.View
        style={[styles.fab, {bottom: insets.bottom + spacing.xl}, fabAnim]}>
        <TouchableOpacity
          onPress={handleCreateNote}
          activeOpacity={0.85}
          style={[styles.fabTouchable, {backgroundColor: colors.primary}]}>
          <Icon name="plus" size={28} color="#FFFFFF" />
        </TouchableOpacity>
      </Animated.View>

      {/* Action sheet modal */}
      <AppModal
        visible={actionSheet.visible}
        title={actionSheet.note?.title?.trim() || t('home.noteOptions')}
        onClose={() => setActionSheet(prev => ({...prev, visible: false}))}>
        <View style={styles.actionList}>
          <ActionItem
            icon="pencil-outline"
            label={t('common.edit')}
            onPress={() => {
              setActionSheet(prev => ({...prev, visible: false}));
              navigation.navigate('Editor', {noteId: actionSheet.note.id});
            }}
            colors={colors}
          />
          <ActionItem
            icon={actionSheet.note?.isPinned ? 'pin-off-outline' : 'pin-outline'}
            label={actionSheet.note?.isPinned ? t('home.unpin') : t('home.pin')}
            onPress={async () => {
              await togglePin(actionSheet.note.id);
              await analytics.logNotePin(
                actionSheet.note.id,
                !actionSheet.note.isPinned,
              );
              hapticLight();
              setActionSheet(prev => ({...prev, visible: false}));
            }}
            colors={colors}
          />
          <ActionItem
            icon={actionSheet.note?.isLocked ? 'lock-open-outline' : 'lock-outline'}
            label={actionSheet.note?.isLocked ? t('home.unprotect') : t('home.protect')}
            onPress={async () => {
              if (!actionSheet.note.isLocked && !isPinSet) {
                setActionSheet(prev => ({...prev, visible: false}));
                setShowNoPinModal(true);
                return;
              }
              await toggleLock(actionSheet.note.id);
              await analytics.logNoteLock(
                actionSheet.note.id,
                !actionSheet.note.isLocked,
              );
              hapticLight();
              setActionSheet(prev => ({...prev, visible: false}));
            }}
            colors={colors}
          />
          <ActionItem
            icon="content-copy"
            label={t('home.duplicate')}
            onPress={async () => {
              setActionSheet(prev => ({...prev, visible: false}));
              const copy = await duplicateNote(actionSheet.note.id);
              if (copy) navigation.navigate('Editor', {noteId: copy.id});
            }}
            colors={colors}
          />
          <ActionItem
            icon="trash-can-outline"
            label={t('home.deleteNote')}
            destructive
            onPress={() => {
              setActionSheet(prev => ({...prev, visible: false}));
              setDeleteModal({visible: true, noteId: actionSheet.note.id});
            }}
            colors={colors}
          />
        </View>
      </AppModal>

      {/* No PIN configured modal */}
      <AppModal
        visible={showNoPinModal}
        title={t('home.noPinTitle')}
        message={t('home.noPinMsg')}
        confirmLabel={t('common.goSettings')}
        cancelLabel={t('common.later')}
        onClose={() => setShowNoPinModal(false)}
        onConfirm={() => {
          setShowNoPinModal(false);
          navigation.navigate('Settings');
        }}
      />

      {/* Delete confirm modal */}
      <AppModal
        visible={deleteModal.visible}
        title={t('home.deleteNoteTitle')}
        message={t('home.deleteNoteMsg')}
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
        onClose={() => setDeleteModal({visible: false, noteId: ''})}
        onConfirm={handleDeleteConfirm}
        destructive
      />
    </View>
  );
}

function ActionItem({
  icon,
  label,
  onPress,
  destructive = false,
  colors,
}: {
  icon: string;
  label: string;
  onPress: () => void;
  destructive?: boolean;
  colors: any;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.actionItem, {borderBottomColor: colors.divider}]}>
      <Icon
        name={icon}
        size={20}
        color={destructive ? colors.error : colors.icon}
      />
      <Text
        style={[
          typography.bodyMedium,
          {color: destructive ? colors.error : colors.text, fontWeight: '500'},
        ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1},
  header: {
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.sm,
    zIndex: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
  },
  headerBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  searchWrap: {
    marginBottom: spacing.sm,
  },
  yearRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    marginBottom: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  yearText: {
    fontSize: 13,
    fontWeight: '500',
    letterSpacing: 0.3,
  },
  sortBtn: {
    padding: 4,
  },
  sortMenu: {
    position: 'absolute',
    right: spacing.xl,
    borderRadius: radius.lg,
    borderWidth: 1,
    zIndex: 100,
    overflow: 'hidden',
    elevation: 10,
    shadowOffset: {width: 0, height: 4},
    shadowRadius: 12,
    shadowOpacity: 0.12,
  },
  sortOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    minWidth: 190,
  },
  listContent: {
    paddingHorizontal: spacing.base,
    paddingTop: spacing.xs,
  },
  noteCard: {
    marginBottom: spacing.sm,
  },
  fab: {
    position: 'absolute',
    right: spacing.xl,
    elevation: 6,
    shadowOffset: {width: 0, height: 3},
    shadowRadius: 8,
    shadowOpacity: 0.18,
    borderRadius: 32,
  },
  fabTouchable: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionList: {
    marginTop: -spacing.sm,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.base,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});