import React, {
  forwardRef,
  useImperativeHandle,
  useRef,
} from 'react';
import {StyleSheet, View} from 'react-native';
import {RichEditor as PellRichEditor} from 'react-native-pell-rich-editor';
import {useTheme} from '../../context/ThemeContext';

interface RichEditorProps {
  initialContent?: string;
  onChange: (html: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  placeholder?: string;
  minHeight?: number;
}

export interface RichEditorRef {
  focus: () => void;
  blur: () => void;
  setContent: (html: string) => void;
  getContent: () => string;
  insertText: (text: string) => void;
}

export const RichEditorComponent = forwardRef<RichEditorRef, RichEditorProps>(
  ({initialContent = '', onChange, onFocus, onBlur, placeholder, minHeight = 300}, ref) => {
    const editorRef = useRef<any>(null);
    const {colors, isDark} = useTheme();

    useImperativeHandle(ref, () => ({
      focus: () => editorRef.current?.focusContentEditor(),
      blur: () => editorRef.current?.blurContentEditor(),
      setContent: (html: string) =>
        editorRef.current?.setContentHTML(html),
      getContent: () => editorRef.current?.getContentHtml() ?? '',
      insertText: (text: string) =>
        editorRef.current?.insertText(text),
    }));

    const editorStyle = `
      body {
        background-color: ${colors.surface};
        color: ${colors.text};
        font-family: -apple-system, system-ui, sans-serif;
        font-size: 16px;
        line-height: 1.6;
        padding: 8px 4px;
        min-height: ${minHeight}px;
      }
      h1 { font-size: 24px; font-weight: 700; color: ${colors.text}; }
      h2 { font-size: 20px; font-weight: 600; color: ${colors.text}; }
      a { color: ${colors.primary}; }
      li { margin: 2px 0; }
      ul, ol { padding-left: 20px; }
      input[type=checkbox] { margin-right: 8px; }
      ::placeholder { color: ${colors.placeholder}; }
    `;

    return (
      <PellRichEditor
        ref={editorRef}
        initialContentHTML={initialContent}
        onChange={onChange}
        onFocus={onFocus}
        onBlur={onBlur}
        placeholder={placeholder ?? 'Empieza a escribir…'}
        style={{
          flex: 1,
          backgroundColor: colors.surface,
        }}
        editorStyle={{
          backgroundColor: colors.surface,
          color: colors.text,
          placeholderColor: colors.placeholder,
          cssText: editorStyle,
          contentCSSText: 'font-size: 16px; line-height: 1.6;',
        }}
        useContainer
        scrollEnabled={false}
        pasteAsPlainText={false}
        initialFocus={false}
      />
    );
  },
);

RichEditorComponent.displayName = 'RichEditor';
