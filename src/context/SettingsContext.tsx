import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import {AppSettings} from '../types';
import {getSettings, saveSettings} from '../storage/settingsStorage';

const defaultSettings: AppSettings = {
  theme: 'system',
  sortOrder: 'updatedAt',
  soundEnabled: true,
  tooltipsEnabled: true,
  hasCompletedOnboarding: false,
  hasAcceptedTerms: false,
  autoSave: true,
  showWordCount: true,
};

interface SettingsContextType {
  settings: AppSettings;
  updateSettings: (partial: Partial<AppSettings>) => Promise<void>;
  isLoaded: boolean;
}

const SettingsContext = createContext<SettingsContextType>({
  settings: defaultSettings,
  updateSettings: async () => {},
  isLoaded: false,
});

export function SettingsProvider({children}: {children: React.ReactNode}) {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const stored = await getSettings();
      setSettings({...defaultSettings, ...stored});
      setIsLoaded(true);
    })();
  }, []);

  const updateSettings = useCallback(async (partial: Partial<AppSettings>) => {
    setSettings(prev => {
      const updated = {...prev, ...partial};
      saveSettings(updated);
      return updated;
    });
  }, []);

  return (
    <SettingsContext.Provider value={{settings, updateSettings, isLoaded}}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
