import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import {ColorSchemeName} from 'react-native';
import {lightColors, darkColors} from '../theme/colors';
import {ColorScheme, ThemeContextType} from '../types';
import {getSettings, saveSettings} from '../storage/settingsStorage';

const ThemeContext = createContext<ThemeContextType>({
  isDark: false,
  colors: lightColors,
  toggleTheme: () => {},
  setTheme: () => {},
});

interface Props {
  children: React.ReactNode;
  systemScheme: ColorSchemeName;
}

export function ThemeProvider({children, systemScheme}: Props) {
  const [themePreference, setThemePreference] = useState<
    'light' | 'dark' | 'system'
  >('system');

  useEffect(() => {
    (async () => {
      const settings = await getSettings();
      setThemePreference(settings.theme ?? 'system');
    })();
  }, []);

  const isDark =
    themePreference === 'system'
      ? systemScheme === 'dark'
      : themePreference === 'dark';

  const colors: ColorScheme = isDark ? darkColors : lightColors;

  const setTheme = useCallback(
    async (theme: 'light' | 'dark' | 'system') => {
      setThemePreference(theme);
      const settings = await getSettings();
      await saveSettings({...settings, theme});
    },
    [],
  );

  const toggleTheme = useCallback(() => {
    setTheme(isDark ? 'light' : 'dark');
  }, [isDark, setTheme]);

  return (
    <ThemeContext.Provider value={{isDark, colors, toggleTheme, setTheme}}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextType {
  return useContext(ThemeContext);
}
