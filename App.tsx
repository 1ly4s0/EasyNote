import React, {useEffect, useState} from 'react';
import {StatusBar, useColorScheme} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import SplashScreen from 'react-native-splash-screen';

import {ThemeProvider} from './src/context/ThemeContext';
import {NotesProvider} from './src/context/NotesContext';
import {SettingsProvider} from './src/context/SettingsContext';
import {AuthProvider} from './src/context/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import analytics from './src/services/analytics';

function App(): React.JSX.Element {
  const systemScheme = useColorScheme();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        await analytics.init();
        await analytics.logAppOpen();
      } catch (e) {
        // analytics non-blocking
      } finally {
        setIsReady(true);
        SplashScreen.hide();
      }
    };
    init();
  }, []);

  if (!isReady) {
    return <></>;
  }

  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <SafeAreaProvider>
        <SettingsProvider>
          <ThemeProvider systemScheme={systemScheme}>
            <AuthProvider>
              <NotesProvider>
                <StatusBar translucent backgroundColor="transparent" />
                <AppNavigator />
              </NotesProvider>
            </AuthProvider>
          </ThemeProvider>
        </SettingsProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default App;
