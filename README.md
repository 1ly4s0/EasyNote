# EasyNote 📝

**EasyNote** is a professional note-taking app for Android, built by **TECNO BROS**. Designed around performance, privacy, and a modern user experience.

[![Version](https://img.shields.io/badge/version-1.0.0-5B4CF6)](https://github.com/1ly4s0/easynote/releases)
[![Android](https://img.shields.io/badge/Android-7.0%2B-green)](https://developer.android.com/about/versions/nougat)
[![React Native](https://img.shields.io/badge/React%20Native-0.73.6-blue)](https://reactnative.dev)
[![License](https://img.shields.io/badge/license-MIT-lightgrey)](LICENSE)

🌐 **Translations:** [Español](README.es.md) · [Français](README.fr.md) · [Português](README.pt.md)

---

## Features

- **Rich text editor** — bold, italic, headings, lists, colors, and more
- **PIN & biometric lock** — protect individual notes with fingerprint or PIN
- **Dark / Light / System theme** — adapts to device preferences
- **Instant search** — filter notes in real time
- **Trash bin** — recover deleted notes before permanent removal
- **Auto-save** — changes are never lost
- **Firebase Analytics** — anonymous, privacy-respecting usage metrics
- **Guided onboarding** — smooth first-run experience for new users
- **100% ad-free** — clean, distraction-free experience

---

## Tech Stack

| Category              | Technology                    | Version          |
| --------------------- | ----------------------------- | ---------------- |
| Framework             | React Native CLI              | 0.73.6           |
| Language              | TypeScript                    | 5.0.4            |
| Android Gradle Plugin | AGP                           | 8.6.0            |
| Gradle                | Gradle Wrapper                | 8.9              |
| Min SDK               | Android API                   | 24 (Android 7.0) |
| Target SDK            | Android API                   | 34 (Android 14)  |
| Navigation            | React Navigation Stack        | ^6.3.29          |
| Storage               | AsyncStorage                  | ^1.21.0          |
| Secure storage        | react-native-keychain         | ^8.1.2           |
| Editor                | react-native-pell-rich-editor | ^1.8.7           |
| Biometrics            | react-native-biometrics       | ^3.0.1           |
| Animations            | react-native-reanimated       | 3.6.1            |
| Gestures              | react-native-gesture-handler  | 2.14.1           |
| Icons                 | react-native-vector-icons     | ^10.0.3          |
| Gradients             | react-native-linear-gradient  | ^2.8.3           |
| Firebase              | @react-native-firebase        | ^18.7.3          |
| Dates                 | date-fns                      | ^3.3.1           |

---

## Project Structure

```
EasyNote/
├── android/                        # Native Android configuration
│   ├── app/
│   │   ├── src/main/
│   │   │   ├── java/com/tecnobros/easynote/
│   │   │   ├── res/               # Resources (icons, colors, strings)
│   │   │   └── AndroidManifest.xml
│   │   └── build.gradle
│   └── settings.gradle
├── src/
│   ├── components/
│   ├── context/                   # AuthContext, NotesContext, ThemeContext, SettingsContext
│   ├── navigation/
│   ├── screens/
│   ├── services/
│   ├── storage/
│   ├── theme/
│   ├── types/
│   └── utils/
├── App.tsx
├── index.js
└── package.json
```

---

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) >= 18
- [JDK 17](https://adoptium.net/)
- [Android Studio](https://developer.android.com/studio) with Android SDK
- Android emulator or physical device with USB debugging enabled

### 1. Clone the Repository

```bash
git clone https://github.com/1ly4s0/easynote.git
cd easynote
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Firebase

1. Create a project at [Firebase Console](https://console.firebase.google.com/)
2. Register the app with package `com.tecnobros.easynote`
3. Download `google-services.json` and place it in `android/app/`
4. Enable **Firebase Analytics** in the console

### 4. Run on Android (Debug)

```bash
npm start
# In a separate terminal:
npm run android
```

---

## Production Build

### Generate a Release Keystore

> Run once. Store the keystore securely — **never commit it to Git**.

```bash
keytool -genkeypair -v \
  -keystore android/app/easynote-release.keystore \
  -alias easynote \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

Add to `android/gradle.properties` (git-ignored):

```properties
MYAPP_UPLOAD_STORE_FILE=easynote-release.keystore
MYAPP_UPLOAD_KEY_ALIAS=easynote
MYAPP_UPLOAD_STORE_PASSWORD=YOUR_STORE_PASSWORD
MYAPP_UPLOAD_KEY_PASSWORD=YOUR_KEY_PASSWORD
```

### AAB for Google Play (Recommended)

```bash
cd android && ./gradlew bundleRelease
```

Output: `android/app/build/outputs/bundle/release/app-release.aab`

### APK for direct distribution

```bash
cd android && ./gradlew assembleRelease
```

---

## Android Permissions

| Permission        | Purpose                                |
| ----------------- | -------------------------------------- |
| `INTERNET`        | Firebase Analytics                     |
| `USE_BIOMETRIC`   | Fingerprint authentication             |
| `USE_FINGERPRINT` | Compatibility with Android 6–8 devices |
| `VIBRATE`         | Haptic feedback                        |

---

## Architecture

The app uses **Context API + Hooks** for state management:

```
App.tsx
└── GestureHandlerRootView
    └── SafeAreaProvider
        └── SettingsProvider
            └── ThemeProvider
                └── AuthProvider
                    └── NotesProvider
                        └── AppNavigator
```

---

## Contributing

See [CONTRIBUTING.md](.github/CONTRIBUTING.md) for guidelines.

---

## Security

See [SECURITY.md](.github/SECURITY.md) to report vulnerabilities responsibly.

---

## License

MIT License — see [LICENSE](LICENSE) for details.

---

## Credits

Developed by **TECNO BROS**, a studio specializing in software and digital experiences.

**Lead developer:** Ilyas / [1ly4s0](https://github.com/1ly4s0)

---

_© 2026 TECNO BROS. All rights reserved._
