import AsyncStorage from '@react-native-async-storage/async-storage';
import {AppSettings} from '../types';

const SETTINGS_KEY = '@easynote_settings';

const defaults: AppSettings = {
  theme: 'system',
  sortOrder: 'updatedAt',
  soundEnabled: true,
  tooltipsEnabled: true,
  hasCompletedOnboarding: false,
  hasAcceptedTerms: false,
  autoSave: true,
  showWordCount: true,
};

export async function getSettings(): Promise<AppSettings> {
  try {
    const raw = await AsyncStorage.getItem(SETTINGS_KEY);
    if (!raw) return defaults;
    return {...defaults, ...JSON.parse(raw)};
  } catch {
    return defaults;
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}
