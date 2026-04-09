/**
 * EasyNote - Entry Point
 */
import './src/i18n'; // initialise i18n before any component renders
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
