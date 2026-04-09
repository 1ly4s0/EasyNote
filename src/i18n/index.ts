import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import {NativeModules, Platform} from 'react-native';
import es from './locales/es';
import en from './locales/en';
import fr from './locales/fr';
import pt from './locales/pt';

export type SupportedLanguage = 'es' | 'en' | 'fr' | 'pt';

/** Detect the device locale and return the closest supported language. */
function detectDeviceLanguage(): SupportedLanguage {
  try {
    let locale: string | undefined;
    if (Platform.OS === 'android') {
      locale = NativeModules.I18nManager?.localeIdentifier;
    } else {
      locale =
        NativeModules.SettingsManager?.settings?.AppleLocale ||
        NativeModules.SettingsManager?.settings?.AppleLanguages?.[0];
    }
    // Fallback: Intl API (works in Hermes)
    if (!locale) {
      locale = Intl.DateTimeFormat().resolvedOptions().locale;
    }
    const code = (locale ?? '').split(/[-_]/)[0].toLowerCase() as SupportedLanguage;
    if (['es', 'en', 'fr', 'pt'].includes(code)) return code;
  } catch {
    // ignore
  }
  return 'es'; // default
}

i18n.use(initReactI18next).init({
  compatibilityJSON: 'v3',
  lng: detectDeviceLanguage(),
  fallbackLng: 'es',
  resources: {
    es: {translation: es},
    en: {translation: en},
    fr: {translation: fr},
    pt: {translation: pt},
  },
  interpolation: {
    escapeValue: false,
  },
});

export {i18n};
export default i18n;
