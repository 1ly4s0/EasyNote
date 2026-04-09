import React, {useRef, useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  BackHandler,
  Modal as RNModal,
  TouchableWithoutFeedback,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {StackNavigationProp} from '@react-navigation/stack';
import {RouteProp, useFocusEffect} from '@react-navigation/native';
import {RichEditor} from 'react-native-pell-rich-editor';
import {useNotes} from '../context/NotesContext';
import {useTheme} from '../context/ThemeContext';
import {useSettings} from '../context/SettingsContext';
import {useAuth} from '../context/AuthContext';
import {useTranslation} from 'react-i18next';
import {Note, NoteColor, RootStackParamList} from '../types';
import {EditorToolbar} from '../components/editor/EditorToolbar';
import {AppModal} from '../components/common/AppModal';
import analytics from '../services/analytics';
import {hapticLight} from '../services/haptics';
import {spacing, typography, radius} from '../theme';
import {formatFullDate} from '../utils/dateUtils';

// Patch injected into the editor WebView: makes heading buttons toggle
// (formatBlock 'h1'/'h2' → if already in that heading → convert to 'p')
const HEADING_TOGGLE_PATCH = `(function(){
  var orig = document.execCommand.bind(document);
  document.execCommand = function(cmd, ui, val) {
    if (cmd === 'formatBlock' && val && (val.toLowerCase() === 'h1' || val.toLowerCase() === 'h2')) {
      var sel = window.getSelection();
      if (sel && sel.rangeCount > 0) {
        var node = sel.getRangeAt(0).commonAncestorContainer;
        if (node.nodeType !== 1) { node = node.parentNode; }
        while (node && node.nodeName !== 'BODY') {
          if (node.nodeName === val.toUpperCase()) {
            return orig('formatBlock', false, 'p');
          }
          node = node.parentNode;
        }
      }
    }
    return orig(cmd, ui, val);
  };
})();true;`;

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Editor'>;
  route: RouteProp<RootStackParamList, 'Editor'>;
};

export default function EditorScreen({navigation, route}: Props) {
  const {noteId} = route.params ?? {};
  const {colors, isDark} = useTheme();
  const {settings} = useSettings();
  const {getNoteById, updateNote, deleteNote, togglePin, toggleLock} = useNotes();
  const insets = useSafeAreaInsets();
  const {t} = useTranslation();
  const editorRef = useRef<any>(null);

  const [note, setNote] = useState<Note | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsaved, setHasUnsaved] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showNoPinModal, setShowNoPinModal] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkText, setLinkText] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const {isPinSet} = useAuth();
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    if (!noteId) return;
    const found = getNoteById(noteId);
    if (found) {
      setNote(found);
      setTitle(found.title);
      setDescription(found.description ?? '');
      setContent(found.content);
    }
  }, [noteId]);

  const triggerAutoSave = useCallback(
    (newTitle: string, newContent: string) => {
      if (!settings.autoSave || !note) return;
      clearTimeout(autoSaveTimer.current);
      autoSaveTimer.current = setTimeout(async () => {
        const updated: Note = {...note, title: newTitle, description, content: newContent};
        await updateNote(updated);
        setNote(updated);
        setHasUnsaved(false);
        setIsSaving(false);
      }, 800);
    },
    [settings.autoSave, note, description, updateNote],
  );

  const handleTitleChange = (text: string) => {
    setTitle(text);
    setHasUnsaved(true);
    setIsSaving(true);
    triggerAutoSave(text, content);
  };

  const handleDescriptionChange = (text: string) => {
    setDescription(text);
    setHasUnsaved(true);
    setIsSaving(true);
    triggerAutoSave(title, content);
  };

  const handleNoteColorChange = async (color: NoteColor) => {
    if (!note) return;
    const updated: Note = {...note, title, description, content, color};
    await updateNote(updated);
    setNote(updated);
    setShowColorPicker(false);
  };

  const handleInsertLink = () => {
    setLinkText('');
    setLinkUrl('');
    setShowLinkModal(true);
  };

  const handleConfirmLink = () => {
    if (!linkUrl.trim()) return;
    const safeUrl =
      linkUrl.startsWith('http://') || linkUrl.startsWith('https://')
        ? linkUrl.trim()
        : `https://${linkUrl.trim()}`;
    const display = linkText.trim() || safeUrl;
    editorRef.current?.insertHTML(
      `<a href="${safeUrl}">${display}</a>`,
    );
    setShowLinkModal(false);
  };

  const handleContentChange = (html: string) => {
    setContent(html);
    setHasUnsaved(true);
    setIsSaving(true);
    triggerAutoSave(title, html);
  };

  const handleEditorLoad = useCallback(() => {
    setTimeout(() => {
      editorRef.current?.commandDOM(HEADING_TOGGLE_PATCH);
    }, 300);
  }, []);

  const handleManualSave = async () => {
    if (!note) return;
    clearTimeout(autoSaveTimer.current);
    const updated: Note = {...note, title, description, content};
    await updateNote(updated);
    setNote(updated);
    setHasUnsaved(false);
    setIsSaving(false);
    hapticLight();
    await analytics.logNoteEdit(note.id);
  };

  const handleBack = async () => {
    if (hasUnsaved) await handleManualSave();
    navigation.goBack();
  };

  useFocusEffect(
    useCallback(() => {
      const onBack = () => {
        handleBack();
        return true;
      };
      BackHandler.addEventListener('hardwareBackPress', onBack);
      return () => BackHandler.removeEventListener('hardwareBackPress', onBack);
    }, [hasUnsaved, title, content, note]),
  );

  useEffect(() => {
    return () => clearTimeout(autoSaveTimer.current);
  }, []);

  if (!note) {
    return (
      <View style={[styles.container, {backgroundColor: colors.background}]} />
    );
  }

  return (
    <View style={[styles.container, {backgroundColor: colors.surface}]}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* Purple gradient header */}
      <LinearGradient
        colors={['#5233A8', '#7C52E8']}
        start={{x: 0, y: 0}}
        end={{x: 1, y: 1}}
        style={[styles.gradientHeader, {paddingTop: insets.top + spacing.xs}]}>

        {/* Nav bar */}
        <View style={styles.navBar}>
          <TouchableOpacity
            onPress={handleBack}
            style={styles.navBtn}
            hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
            <Icon name="arrow-left" size={24} color="#FFFFFF" />
          </TouchableOpacity>

          <Text style={styles.navTitle}>Notas</Text>

          <View style={styles.navRight}>
            {isSaving && (
              <Text style={styles.savingLabel}>Guardando</Text>
            )}
            <TouchableOpacity
              onPress={handleManualSave}
              style={styles.navBtn}
              hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
              <Icon
                name={hasUnsaved ? 'content-save-outline' : 'content-save-check-outline'}
                size={22}
                color="#FFFFFF"
              />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setShowMenu(true)}
              style={styles.navBtn}
              hitSlop={{top: 8, bottom: 8, left: 4, right: 8}}>
              <Icon name="dots-vertical" size={22} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Note title input (inside gradient) */}
        <TextInput
          value={title}
          onChangeText={handleTitleChange}
          placeholder={t('editor.titlePlaceholder')}
          placeholderTextColor="rgba(255,255,255,0.45)"
          style={styles.titleInput}
          multiline
          scrollEnabled={false}
        />

        {/* Description input */}
        <TextInput
          value={description}
          onChangeText={handleDescriptionChange}
          placeholder={t('editor.descPlaceholder')}
          placeholderTextColor="rgba(255,255,255,0.38)"
          style={styles.descriptionInput}
          multiline
          scrollEnabled={false}
        />

        {/* Date row */}
        <View style={styles.metaRow}>
          <Icon
            name="calendar-month-outline"
            size={13}
            color="rgba(255,255,255,0.75)"
          />
          <Text style={styles.metaText}>
            {formatFullDate(note.updatedAt)}
          </Text>
        </View>
      </LinearGradient>

      {/* Content */}
      <KeyboardAvoidingView
        style={{flex: 1, backgroundColor: colors.surface}}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            {paddingBottom: insets.bottom + 60},
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={{paddingHorizontal: spacing.md, paddingTop: spacing.base, minHeight: 400}}>
            <RichEditor
              ref={editorRef}
              initialContentHTML={content}
              onChange={handleContentChange}
              placeholder={t('editor.contentPlaceholder')}
              style={{backgroundColor: colors.surface, minHeight: 400}}
              editorStyle={{
                backgroundColor: colors.surface,
                color: colors.text,
                placeholderColor: colors.placeholder,
                cssText: `
                  body { background-color: ${colors.surface}; color: ${colors.text}; font-size: 16px; line-height: 1.7; padding: 4px 8px; }
                  h1 { font-size: 24px; font-weight: 700; margin: 0; }
                  h2 { font-size: 20px; font-weight: 600; margin: 0; }
                  a { color: ${colors.primary}; }
                  li { margin: 3px 0; }
                  ul, ol { padding-left: 20px; }
                `,
              }}
              useContainer
              scrollEnabled={false}
              pasteAsPlainText={false}
              onLoadEnd={handleEditorLoad}
            />
          </View>
        </ScrollView>

        <EditorToolbar editorRef={editorRef} onInsertLink={handleInsertLink} />
      </KeyboardAvoidingView>

      {/* Context menu modal */}
      <AppModal
        visible={showMenu}
        title={t('editor.options')}
        onClose={() => setShowMenu(false)}>
        <View>
          <MenuAction
            icon="palette-outline"
            label={t('editor.noteColor')}
            onPress={() => {
              setShowMenu(false);
              setShowColorPicker(true);
            }}
            colors={colors}
          />
          <MenuAction
            icon={note.isPinned ? 'pin-off-outline' : 'pin-outline'}
            label={note.isPinned ? t('editor.unpinNote') : t('editor.pinNote')}
            onPress={async () => {
              await togglePin(note.id);
              hapticLight();
              setShowMenu(false);
            }}
            colors={colors}
          />
          <MenuAction
            icon={note.isLocked ? 'lock-open-outline' : 'lock-outline'}
            label={note.isLocked ? t('editor.unprotectNote') : t('editor.protectNote')}
            onPress={async () => {
              if (!note.isLocked && !isPinSet) {
                setShowMenu(false);
                setShowNoPinModal(true);
                return;
              }
              await toggleLock(note.id);
              setShowMenu(false);
              hapticLight();
            }}
            colors={colors}
          />
          <MenuAction
            icon="trash-can-outline"
            label={t('editor.deleteNote')}
            destructive
            onPress={() => {
              setShowMenu(false);
              setShowDeleteModal(true);
            }}
            colors={colors}
          />
        </View>
      </AppModal>

      {/* No PIN configured modal */}
      <AppModal
        visible={showNoPinModal}
        title={t('editor.noPinTitle')}
        message={t('editor.noPinMsg')}
        confirmLabel={t('common.goSettings')}
        cancelLabel={t('common.later')}
        onClose={() => setShowNoPinModal(false)}
        onConfirm={() => {
          setShowNoPinModal(false);
          navigation.navigate('Settings');
        }}
      />

      {/* Note color picker */}
      <AppModal
        visible={showColorPicker}
        title={t('editor.noteColor')}
        onClose={() => setShowColorPicker(false)}>
        <View style={styles.colorGrid}>
          {NOTE_COLOR_OPTIONS.map(opt => (
            <TouchableOpacity
              key={opt.key}
              onPress={() => handleNoteColorChange(opt.key as NoteColor)}
              style={[
                styles.colorChip,
                {backgroundColor: opt.bg},
                note?.color === opt.key && {
                  borderWidth: 2,
                  borderColor: opt.accent,
                },
              ]}>
              <View style={[styles.colorDot, {backgroundColor: opt.accent}]} />
              <Text style={[styles.colorLabel, {color: opt.accent}]}>
                {t(`editor.colors.${opt.key}`)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </AppModal>

      {/* Link insertion modal */}
      <RNModal
        visible={showLinkModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowLinkModal(false)}
        statusBarTranslucent>
        <TouchableWithoutFeedback onPress={() => setShowLinkModal(false)}>
          <View style={[styles.linkOverlay, {backgroundColor: colors.overlay}]}>
            <TouchableWithoutFeedback>
              <View
                style={[
                  styles.linkBox,
                  {backgroundColor: colors.surface, borderColor: colors.cardBorder},
                ]}>
                <Text style={[styles.linkTitle, {color: colors.text}]}>
                  {t('editor.insertLink')}
                </Text>
                <TextInput
                  value={linkText}
                  onChangeText={setLinkText}
                  placeholder={t('editor.linkText')}
                  placeholderTextColor={colors.placeholder}
                  style={[
                    styles.linkInput,
                    {color: colors.text, backgroundColor: colors.inputBackground, borderColor: colors.divider},
                  ]}
                  autoCapitalize="none"
                  returnKeyType="next"
                />
                <TextInput
                  value={linkUrl}
                  onChangeText={setLinkUrl}
                  placeholder={t('editor.linkUrl')}
                  placeholderTextColor={colors.placeholder}
                  style={[
                    styles.linkInput,
                    {color: colors.text, backgroundColor: colors.inputBackground, borderColor: colors.divider},
                  ]}
                  autoCapitalize="none"
                  keyboardType="url"
                  autoCorrect={false}
                  returnKeyType="done"
                  onSubmitEditing={handleConfirmLink}
                />
                <View style={styles.linkActions}>
                  <TouchableOpacity
                    onPress={() => setShowLinkModal(false)}
                    style={[styles.linkBtn, {borderColor: colors.divider}]}>
                    <Text style={{color: colors.textSecondary, fontWeight: '600'}}>{t('common.cancel')}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={handleConfirmLink}
                    style={[styles.linkBtn, styles.linkBtnPrimary, {backgroundColor: colors.primary}]}>
                    <Text style={{color: '#FFFFFF', fontWeight: '700'}}>{t('editor.insert')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </RNModal>

      {/* Delete modal */}
      <AppModal
        visible={showDeleteModal}
        title={t('editor.deleteTitle')}
        message={t('editor.deleteMsg')}
        confirmLabel={t('common.delete')}
        cancelLabel={t('common.cancel')}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={async () => {
          await deleteNote(note.id);
          await analytics.logNoteDelete(note.id);
          navigation.goBack();
        }}
        destructive
      />
    </View>
  );
}

// ─── Note color options ─────────────────────────────────────────────────────

const NOTE_COLOR_OPTIONS = [
  {key: 'default', label: 'Predeterminado', accent: '#3B82F6', bg: '#EEF3FE'},
  {key: 'purple',  label: 'Morado',         accent: '#8B5CF6', bg: '#F3EEFF'},
  {key: 'blue',    label: 'Azul',           accent: '#3B82F6', bg: '#EEF3FE'},
  {key: 'green',   label: 'Verde',          accent: '#10B981', bg: '#EDFBF2'},
  {key: 'yellow',  label: 'Amarillo',       accent: '#F59E0B', bg: '#FFFBEB'},
  {key: 'red',     label: 'Rojo',           accent: '#EF4444', bg: '#FFF1F0'},
  {key: 'pink',    label: 'Rosa',           accent: '#EC4899', bg: '#FFF0F7'},
];

// ─── Menu action row ────────────────────────────────────────────────────────

function MenuAction({  icon,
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
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.base,
        paddingVertical: spacing.md,
        borderBottomWidth: StyleSheet.hairlineWidth,
        borderBottomColor: colors.divider,
      }}>
      <Icon
        name={icon}
        size={20}
        color={destructive ? colors.error : colors.icon}
      />
      <Text
        style={[
          typography.bodyMedium,
          {
            color: destructive ? colors.error : colors.text,
            fontWeight: '500',
          },
        ]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1},
  gradientHeader: {
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.lg,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: spacing.xs,
  },
  navBtn: {
    padding: spacing.sm,
  },
  navTitle: {
    flex: 1,
    textAlign: 'center',
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
  },
  navRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  savingLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
    marginRight: 4,
  },
  titleInput: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 30,
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
    includeFontPadding: false,
  },
  descriptionInput: {
    color: 'rgba(255,255,255,0.80)',
    fontSize: 14,
    fontStyle: 'italic',
    lineHeight: 20,
    paddingHorizontal: spacing.sm,
    paddingTop: 2,
    paddingBottom: spacing.xs,
    includeFontPadding: false,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: spacing.sm,
    marginTop: spacing.xs,
  },
  metaText: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 12,
  },
  scrollView: {flex: 1},
  scrollContent: {flexGrow: 1},
  // color picker
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    justifyContent: 'flex-start',
  },
  colorChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 6,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  colorLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  // link modal
  linkOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  linkBox: {
    width: '100%',
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
  linkTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
  },
  linkInput: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
  },
  linkActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  linkBtn: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  linkBtnPrimary: {
    borderWidth: 0,
  },
});