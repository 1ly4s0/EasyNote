import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  StatusBar,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import {StackNavigationProp} from '@react-navigation/stack';
import {useTranslation} from 'react-i18next';
import {useTheme} from '../context/ThemeContext';
import {useSettings} from '../context/SettingsContext';
import {useAuth} from '../context/AuthContext';
import {RootStackParamList} from '../types';
import {spacing, typography, radius} from '../theme';
import analytics from '../services/analytics';
import {i18n, SupportedLanguage} from '../i18n';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Settings'>;
};

export default function SettingsScreen({navigation}: Props) {
  const {colors, isDark, setTheme} = useTheme();
  const {settings, updateSettings} = useSettings();
  const {isPinSet} = useAuth();
  const insets = useSafeAreaInsets();
  const {t} = useTranslation();
  const [currentLang, setCurrentLang] = useState<SupportedLanguage>(
    i18n.language as SupportedLanguage,
  );

  React.useEffect(() => {
    analytics.logScreenView('Settings');
  }, []);

  const handleLanguage = async (lang: SupportedLanguage) => {
    await i18n.changeLanguage(lang);
    setCurrentLang(lang);
  };

  const themeOptions: {label: string; value: 'light' | 'dark' | 'system'; icon: string}[] = [
    {label: t('settings.themeLight'), value: 'light', icon: 'weather-sunny'},
    {label: t('settings.themeDark'),  value: 'dark',  icon: 'weather-night'},
    {label: t('settings.themeSystem'), value: 'system', icon: 'brightness-auto'},
  ];

  const languageOptions: {label: string; value: SupportedLanguage}[] = [
    {label: 'Español',   value: 'es'},
    {label: 'English',   value: 'en'},
    {label: 'Français',  value: 'fr'},
    {label: 'Português', value: 'pt'},
  ];

  return (
    <View style={[styles.container, {backgroundColor: colors.background}]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor="transparent"
        translucent
      />

      {/* Header */}
      <LinearGradient
        colors={[colors.primary, colors.primaryLight]}
        style={[styles.header, {paddingTop: insets.top + spacing.base}]}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.backBtn}>
          <Icon name="arrow-left" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{t('settings.title')}</Text>
      </LinearGradient>

      <ScrollView
        contentContainerStyle={[
          styles.content,
          {paddingBottom: insets.bottom + spacing.xxl},
        ]}
        showsVerticalScrollIndicator={false}>

        {/* Apariencia */}
        <SectionTitle title={t('settings.appearance')} colors={colors} />
        <View style={[styles.card, {backgroundColor: colors.card, borderColor: colors.cardBorder}]}>
          <Text style={[typography.titleMedium, {color: colors.textSecondary, marginBottom: spacing.md}]}>
            {t('settings.theme')}
          </Text>
          <View style={styles.themeOptions}>
            {themeOptions.map(opt => (
              <TouchableOpacity
                key={opt.value}
                onPress={() => {
                  setTheme(opt.value);
                  updateSettings({theme: opt.value});
                }}
                style={[
                  styles.themeOption,
                  {
                    backgroundColor:
                      settings.theme === opt.value
                        ? colors.primary
                        : colors.searchBackground,
                    borderColor:
                      settings.theme === opt.value
                        ? colors.primary
                        : colors.cardBorder,
                  },
                ]}>
                <Icon
                  name={opt.icon}
                  size={20}
                  color={settings.theme === opt.value ? '#fff' : colors.icon}
                />
                <Text
                  style={[
                    typography.labelMedium,
                    {
                      color:
                        settings.theme === opt.value ? '#fff' : colors.text,
                      marginTop: 4,
                    },
                  ]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Idioma */}
        <SectionTitle title={t('settings.language')} colors={colors} />
        <View style={[styles.card, {backgroundColor: colors.card, borderColor: colors.cardBorder}]}>
          <View style={styles.langGrid}>
            {languageOptions.map(opt => (
              <TouchableOpacity
                key={opt.value}
                onPress={() => handleLanguage(opt.value)}
                style={[
                  styles.langOption,
                  {
                    backgroundColor:
                      currentLang === opt.value
                        ? colors.primary
                        : colors.searchBackground,
                    borderColor:
                      currentLang === opt.value
                        ? colors.primary
                        : colors.cardBorder,
                  },
                ]}>
                <Text
                  style={[
                    typography.labelMedium,
                    {color: currentLang === opt.value ? '#fff' : colors.text},
                  ]}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Preferencias */}
        <SectionTitle title={t('settings.preferences')} colors={colors} />
        <View style={[styles.card, {backgroundColor: colors.card, borderColor: colors.cardBorder}]}>
          <SettingsRow
            icon="volume-high"
            label={t('settings.sounds')}
            description={t('settings.soundsDesc')}
            value={settings.soundEnabled}
            onToggle={v => updateSettings({soundEnabled: v})}
            colors={colors}
          />
          <Divider colors={colors} />
          <SettingsRow
            icon="tooltip-text-outline"
            label={t('settings.tooltips')}
            description={t('settings.tooltipsDesc')}
            value={settings.tooltipsEnabled}
            onToggle={v => updateSettings({tooltipsEnabled: v})}
            colors={colors}
          />
          <Divider colors={colors} />
          <SettingsRow
            icon="content-save-outline"
            label={t('settings.autoSave')}
            description={t('settings.autoSaveDesc')}
            value={settings.autoSave}
            onToggle={v => updateSettings({autoSave: v})}
            colors={colors}
          />
          <Divider colors={colors} />
          <SettingsRow
            icon="counter"
            label={t('settings.wordCount')}
            description={t('settings.wordCountDesc')}
            value={settings.showWordCount}
            onToggle={v => updateSettings({showWordCount: v})}
            colors={colors}
          />
        </View>

        {/* Seguridad */}
        <SectionTitle title={t('settings.security')} colors={colors} />
        <View style={[styles.card, {backgroundColor: colors.card, borderColor: colors.cardBorder}]}>
          <SettingsLink
            icon="lock-outline"
            label={isPinSet ? t('settings.changePin') : t('settings.configPin')}
            description={
              isPinSet
                ? t('settings.changePinDesc')
                : t('settings.configPinDesc')
            }
            onPress={() => navigation.navigate('PinSetup', {isChange: isPinSet})}
            colors={colors}
          />
        </View>

        {/* Legal */}
        <SectionTitle title={t('settings.legal')} colors={colors} />
        <View style={[styles.card, {backgroundColor: colors.card, borderColor: colors.cardBorder}]}>
          <SettingsLink
            icon="file-document-outline"
            label={t('settings.terms')}
            onPress={() => navigation.navigate('Terms', {fromSettings: true})}
            colors={colors}
          />
        </View>

        {/* Acerca de */}
        <SectionTitle title={t('settings.about')} colors={colors} />
        <View style={[styles.card, {backgroundColor: colors.card, borderColor: colors.cardBorder}]}>
          <SettingsLink
            icon="information-outline"
            label={t('settings.credits')}
            onPress={() => navigation.navigate('Credits')}
            colors={colors}
          />
          <Divider colors={colors} />
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              paddingVertical: spacing.md,
            }}>
            <Text style={[typography.bodyMedium, {color: colors.textSecondary}]}>
              {t('settings.version')}
            </Text>
            <Text style={[typography.bodyMedium, {color: colors.textDisabled}]}>
              1.0.0
            </Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function SectionTitle({title, colors}: {title: string; colors: any}) {
  return (
    <Text
      style={[
        typography.labelSmall,
        {
          color: colors.textSecondary,
          paddingHorizontal: spacing.sm,
          marginTop: spacing.xl,
          marginBottom: spacing.sm,
          letterSpacing: 1,
        },
      ]}>
      {title}
    </Text>
  );
}

function SettingsRow({
  icon,
  label,
  description,
  value,
  onToggle,
  colors,
}: {
  icon: string;
  label: string;
  description?: string;
  value: boolean;
  onToggle: (v: boolean) => void;
  colors: any;
}) {
  return (
    <View style={styles.settingsRow}>
      <View
        style={[
          styles.settingsIcon,
          {backgroundColor: colors.primary + '15'},
        ]}>
        <Icon name={icon} size={18} color={colors.primary} />
      </View>
      <View style={styles.settingsLabel}>
        <Text style={[typography.bodyMedium, {color: colors.text, fontWeight: '500'}]}>
          {label}
        </Text>
        {!!description && (
          <Text style={[typography.labelSmall, {color: colors.textSecondary}]}>
            {description}
          </Text>
        )}
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{false: colors.divider, true: colors.primary + '80'}}
        thumbColor={value ? colors.primary : colors.textDisabled}
      />
    </View>
  );
}

function SettingsLink({
  icon,
  label,
  description,
  onPress,
  colors,
}: {
  icon: string;
  label: string;
  description?: string;
  onPress: () => void;
  colors: any;
}) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.settingsRow} activeOpacity={0.7}>
      <View
        style={[styles.settingsIcon, {backgroundColor: colors.primary + '15'}]}>
        <Icon name={icon} size={18} color={colors.primary} />
      </View>
      <View style={styles.settingsLabel}>
        <Text style={[typography.bodyMedium, {color: colors.text, fontWeight: '500'}]}>
          {label}
        </Text>
        {!!description && (
          <Text style={[typography.labelSmall, {color: colors.textSecondary}]}>
            {description}
          </Text>
        )}
      </View>
      <Icon name="chevron-right" size={20} color={colors.textDisabled} />
    </TouchableOpacity>
  );
}

function Divider({colors}: {colors: any}) {
  return (
    <View
      style={{
        height: StyleSheet.hairlineWidth,
        backgroundColor: colors.divider,
        marginLeft: 44,
      }}
    />
  );
}

const styles = StyleSheet.create({
  container: {flex: 1},
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingBottom: spacing.xl,
    gap: spacing.sm,
  },
  backBtn: {padding: spacing.sm},
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  content: {
    paddingHorizontal: spacing.base,
  },
  card: {
    borderRadius: radius.lg,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.base,
    borderWidth: 1,
  },
  themeOptions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  themeOption: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    gap: 2,
  },
  langGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  langOption: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1.5,
    minWidth: 90,
    alignItems: 'center',
  },
  settingsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  settingsIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsLabel: {flex: 1},
});
