import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import {actions, RichToolbar} from 'react-native-pell-rich-editor';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import {useTheme} from '../../context/ThemeContext';
import {spacing, radius} from '../../theme';

interface EditorToolbarProps {
  editorRef: React.RefObject<any>;
  onInsertLink: () => void;
}

const TEXT_COLORS = [
  {key: 'red',    color: '#EF4444'},
  {key: 'orange', color: '#F97316'},
  {key: 'yellow', color: '#F59E0B'},
  {key: 'green',  color: '#10B981'},
  {key: 'blue',   color: '#3B82F6'},
  {key: 'purple', color: '#8B5CF6'},
  {key: 'pink',   color: '#EC4899'},
];

export function EditorToolbar({editorRef, onInsertLink}: EditorToolbarProps) {
  const {colors} = useTheme();

  const toolbarActions = [
    actions.setBold,
    actions.setItalic,
    actions.setUnderline,
    actions.heading1,
    actions.heading2,
    actions.insertBulletsList,
    actions.insertOrderedList,
    actions.checkboxList,
    actions.insertHorizontalRule,
    actions.undo,
    actions.redo,
  ];

  const iconMap = {
    [actions.setBold]: ({tintColor}: {tintColor: string}) => (
      <Icon name="format-bold" size={20} color={tintColor} />
    ),
    [actions.setItalic]: ({tintColor}: {tintColor: string}) => (
      <Icon name="format-italic" size={20} color={tintColor} />
    ),
    [actions.setUnderline]: ({tintColor}: {tintColor: string}) => (
      <Icon name="format-underline" size={20} color={tintColor} />
    ),
    [actions.heading1]: ({tintColor}: {tintColor: string}) => (
      <Text style={{color: tintColor, fontWeight: '700', fontSize: 14}}>H1</Text>
    ),
    [actions.heading2]: ({tintColor}: {tintColor: string}) => (
      <Text style={{color: tintColor, fontWeight: '700', fontSize: 13}}>H2</Text>
    ),
    [actions.insertBulletsList]: ({tintColor}: {tintColor: string}) => (
      <Icon name="format-list-bulleted" size={20} color={tintColor} />
    ),
    [actions.insertOrderedList]: ({tintColor}: {tintColor: string}) => (
      <Icon name="format-list-numbered" size={20} color={tintColor} />
    ),
    [actions.checkboxList]: ({tintColor}: {tintColor: string}) => (
      <Icon name="checkbox-marked-outline" size={20} color={tintColor} />
    ),
    [actions.insertHorizontalRule]: ({tintColor}: {tintColor: string}) => (
      <Icon name="minus" size={20} color={tintColor} />
    ),
    [actions.undo]: ({tintColor}: {tintColor: string}) => (
      <Icon name="undo" size={20} color={tintColor} />
    ),
    [actions.redo]: ({tintColor}: {tintColor: string}) => (
      <Icon name="redo" size={20} color={tintColor} />
    ),
  };

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: colors.toolbar,
          borderTopColor: colors.divider,
        },
      ]}>
      {/* Row 1 – standard formatting actions */}
      <RichToolbar
        editor={editorRef}
        actions={toolbarActions}
        iconMap={iconMap}
        style={[styles.richToolbar, {backgroundColor: colors.toolbar}]}
        iconTint={colors.icon}
        selectedIconTint={colors.primary}
        selectedButtonStyle={{
          backgroundColor: colors.primary + '20',
          borderRadius: radius.sm,
        }}
      />

      {/* Row 2 – text color palette + link */}
      <View
        style={[styles.colorRow, {borderTopColor: colors.divider}]}>
        <Icon
          name="format-color-text"
          size={17}
          color={colors.textSecondary}
          style={styles.colorIcon}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.swatchList}>
          {/* Reset to default */}
          <TouchableOpacity
            onPress={() => editorRef.current?.setForeColor(colors.text)}
            style={[
              styles.swatchReset,
              {borderColor: colors.divider, backgroundColor: colors.surface},
            ]}>
            <Text style={[styles.swatchResetLabel, {color: colors.text}]}>A</Text>
          </TouchableOpacity>

          {TEXT_COLORS.map(item => (
            <TouchableOpacity
              key={item.key}
              onPress={() => editorRef.current?.setForeColor(item.color)}
              style={[styles.swatch, {backgroundColor: item.color}]}
            />
          ))}
        </ScrollView>

        {/* Separator */}
        <View style={[styles.sep, {backgroundColor: colors.divider}]} />

        {/* Link button */}
        <TouchableOpacity
          onPress={onInsertLink}
          style={styles.linkBtn}
          hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
          <Icon name="link-variant" size={20} color={colors.icon} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  richToolbar: {
    paddingHorizontal: spacing.sm,
    height: 44,
  },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 7,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  colorIcon: {
    marginRight: 6,
  },
  swatchList: {
    alignItems: 'center',
    paddingRight: 4,
  },
  swatch: {
    width: 22,
    height: 22,
    borderRadius: 11,
    marginRight: 7,
  },
  swatchReset: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    marginRight: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchResetLabel: {
    fontSize: 11,
    fontWeight: '800',
    lineHeight: 14,
  },
  sep: {
    width: 1,
    height: 20,
    marginHorizontal: 8,
  },
  linkBtn: {
    padding: 2,
  },
});
