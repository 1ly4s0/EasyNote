import React, {useEffect} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {
  createStackNavigator,
  CardStyleInterpolators,
} from '@react-navigation/stack';
import {useSettings} from '../context/SettingsContext';
import {RootStackParamList} from '../types';

// Screens
import SplashScreen from '../screens/SplashScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import TermsScreen from '../screens/TermsScreen';
import HomeScreen from '../screens/HomeScreen';
import EditorScreen from '../screens/EditorScreen';
import SettingsScreen from '../screens/SettingsScreen';
import CreditsScreen from '../screens/CreditsScreen';
import PinSetupScreen from '../screens/PinSetupScreen';
import NoteAuthScreen from '../screens/NoteAuthScreen';
import TrashScreen from '../screens/TrashScreen';

const Stack = createStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const {settings, isLoaded} = useSettings();

  if (!isLoaded) {
    return null;
  }

  const initialRoute = !settings.hasCompletedOnboarding
    ? 'Onboarding'
    : 'Main';

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={initialRoute}
        screenOptions={{
          headerShown: false,
          cardStyle: {backgroundColor: 'transparent'},
          cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
          gestureEnabled: true,
        }}>
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen
          name="Terms"
          component={TermsScreen}
          options={{
            cardStyleInterpolator: CardStyleInterpolators.forModalPresentationIOS,
            gestureDirection: 'vertical',
            gestureEnabled: false,
          }}
        />
        <Stack.Screen name="Main" component={HomeScreen} />
        <Stack.Screen
          name="Editor"
          component={EditorScreen}
          options={{
            gestureEnabled: true,
          }}
        />
        <Stack.Screen
          name="NoteAuth"
          component={NoteAuthScreen}
          options={{
            cardStyleInterpolator: CardStyleInterpolators.forModalPresentationIOS,
            gestureDirection: 'vertical',
          }}
        />
        <Stack.Screen
          name="PinSetup"
          component={PinSetupScreen}
          options={{
            cardStyleInterpolator: CardStyleInterpolators.forModalPresentationIOS,
          }}
        />
        <Stack.Screen name="Settings" component={SettingsScreen} />
        <Stack.Screen name="Credits" component={CreditsScreen} />
        <Stack.Screen name="Trash" component={TrashScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
