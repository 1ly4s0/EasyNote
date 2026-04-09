import React, {useState} from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
} from 'react-native';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import LinearGradient from 'react-native-linear-gradient';
import {StackNavigationProp} from '@react-navigation/stack';
import {RouteProp} from '@react-navigation/native';
import {useTranslation} from 'react-i18next';
import {RootStackParamList} from '../types';
import {useSettings} from '../context/SettingsContext';
import {useTheme} from '../context/ThemeContext';
import {Button} from '../components/common/Button';
import analytics from '../services/analytics';
import {spacing, typography, radius} from '../theme';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Terms'>;
  route: RouteProp<RootStackParamList, 'Terms'>;
};



export default function TermsScreen({navigation, route}: Props) {
  const {colors, isDark} = useTheme();
  const {settings, updateSettings} = useSettings();
  const insets = useSafeAreaInsets();
  const {t} = useTranslation();
  const fromSettings = route.params?.fromSettings ?? false;
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(fromSettings);

  type TermsSection = {title: string; content: string};
  const termsSections: TermsSection[] = t('terms.sections', {returnObjects: true});

  const handleScroll = (event: any) => {
    const {contentOffset, layoutMeasurement, contentSize} = event.nativeEvent;
    const isAtBottom =
      contentOffset.y + layoutMeasurement.height >= contentSize.height - 40;
    if (isAtBottom) setHasScrolledToBottom(true);
  };

  const handleAccept = async () => {
    await updateSettings({hasAcceptedTerms: true});
    await analytics.logTermsAccepted();
    navigation.replace('Main');
  };

  const handleBack = () => {
    if (navigation.canGoBack()) navigation.goBack();
  };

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
        {fromSettings && (
          <TouchableOpacity
            onPress={handleBack}
            style={styles.backButton}
            hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}>
            <Icon name="arrow-left" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        )}
        <Icon name="file-document-outline" size={40} color="#FFFFFF" />
        <Text style={styles.headerTitle}>{t('terms.title')}</Text>
        <Text style={styles.headerSubtitle}>{t('terms.lastUpdated')}</Text>
      </LinearGradient>

      {/* Content */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          {paddingBottom: fromSettings ? insets.bottom + 20 : insets.bottom + 120},
        ]}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}>
        <Text
          style={[typography.bodyMedium, {color: colors.textSecondary, marginBottom: spacing.xl}]}>
          {t('terms.intro')}
        </Text>

        {termsSections.map((section, idx) => (
          <View
            key={idx}
            style={[styles.section, {backgroundColor: colors.card, borderColor: colors.cardBorder}]}>
            <Text
              style={[
                typography.titleMedium,
                {color: colors.text, marginBottom: spacing.sm},
              ]}>
              {section.title}
            </Text>
            <Text
              style={[
                typography.bodyMedium,
                {color: colors.textSecondary, lineHeight: 22},
              ]}>
              {section.content}
            </Text>
          </View>
        ))}
      </ScrollView>

      {/* Accept button — only shown on first launch, absolute so scroll is never clipped */}
      {!fromSettings && (
        <View
          style={[
            styles.footer,
            {
              backgroundColor: colors.surface,
              borderTopColor: colors.divider,
              paddingBottom: insets.bottom + spacing.base,
            },
          ]}>
          {!hasScrolledToBottom && (
            <Text
              style={[
                typography.labelSmall,
                {color: colors.textSecondary, textAlign: 'center', marginBottom: spacing.sm},
              ]}>
              {t('terms.scrollHint')}
            </Text>
          )}
          <Button
            label={t('terms.acceptBtn')}
            onPress={handleAccept}
            disabled={!hasScrolledToBottom}
            fullWidth
            size="lg"
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1},
  header: {
    alignItems: 'center',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    gap: spacing.sm,
  },
  backButton: {
    position: 'absolute',
    left: spacing.base,
    top: 56,
    padding: 4,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: spacing.sm,
  },
  headerSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
  },
  scroll: {flex: 1},
  scrollContent: {
    padding: spacing.xl,
    gap: spacing.md,
  },
  section: {
    borderRadius: radius.lg,
    padding: spacing.base,
    borderWidth: 1,
    marginBottom: spacing.sm,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
    padding: spacing.xl,
  },
});
