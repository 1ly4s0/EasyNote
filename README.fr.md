# EasyNote 📝

**EasyNote** est une application de prise de notes professionnelle pour Android, développée par **TECNO BROS**. Conçue autour de la performance, la confidentialité et une expérience utilisateur moderne.

[![Version](https://img.shields.io/badge/version-1.0.0-5B4CF6)](https://github.com/1ly4s0/easynote/releases)
[![Android](https://img.shields.io/badge/Android-7.0%2B-green)](https://developer.android.com/about/versions/nougat)
[![Licence](https://img.shields.io/badge/licence-MIT-lightgrey)](LICENSE)

🌐 **Langues :** [English](README.md) · [Español](README.es.md) · [Português](README.pt.md)

---

## Fonctionnalités

- **Éditeur de texte enrichi** — gras, italique, titres, listes, couleurs et plus encore
- **Verrouillage par PIN et biométrie** — protège les notes individuelles par empreinte digitale ou PIN
- **Thème sombre / clair / système** — s'adapte aux préférences de l'appareil
- **Recherche instantanée** — filtre les notes en temps réel
- **Corbeille** — récupère les notes supprimées avant leur suppression définitive
- **Sauvegarde automatique** — aucune modification n'est perdue
- **Firebase Analytics** — métriques d'utilisation anonymes et respectueuses de la vie privée
- **Onboarding guidé** — première expérience fluide pour les nouveaux utilisateurs
- **100% sans publicité** — expérience propre et sans distractions

---

## Stack Technique

| Catégorie             | Technologie      | Version          |
| --------------------- | ---------------- | ---------------- |
| Framework             | React Native CLI | 0.73.6           |
| Langage               | TypeScript       | 5.0.4            |
| Android Gradle Plugin | AGP              | 8.6.0            |
| SDK minimum           | Android API      | 24 (Android 7.0) |
| SDK cible             | Android API      | 34 (Android 14)  |

---

## Installation

### Prérequis

- [Node.js](https://nodejs.org/) >= 18
- [JDK 17](https://adoptium.net/)
- [Android Studio](https://developer.android.com/studio) avec le SDK Android

### 1. Cloner le dépôt

```bash
git clone https://github.com/1ly4s0/easynote.git
cd easynote
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configurer Firebase

1. Créez un projet sur [Firebase Console](https://console.firebase.google.com/)
2. Enregistrez l'application avec le package `com.tecnobros.easynote`
3. Téléchargez `google-services.json` et placez-le dans `android/app/`

### 4. Lancer sur Android (Debug)

```bash
npm start
# Dans un autre terminal :
npm run android
```

---

## Build de Production

### Générer le Keystore

```bash
keytool -genkeypair -v \
  -keystore android/app/easynote-release.keystore \
  -alias easynote \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

Ajoutez dans `android/gradle.properties` (exclu de Git) :

```properties
MYAPP_UPLOAD_STORE_FILE=easynote-release.keystore
MYAPP_UPLOAD_KEY_ALIAS=easynote
MYAPP_UPLOAD_STORE_PASSWORD=VOTRE_MOT_DE_PASSE
MYAPP_UPLOAD_KEY_PASSWORD=VOTRE_MOT_DE_PASSE
```

### AAB pour Google Play

```bash
cd android && ./gradlew bundleRelease
```

---

## Contribuer

Consultez [CONTRIBUTING.md](.github/CONTRIBUTING.md) pour les directives de contribution.

---

## Licence

Licence MIT — consultez [LICENSE](LICENSE) pour plus de détails.

---

## Crédits

Développé par **TECNO BROS**, studio spécialisé en logiciels et expériences numériques.

**Développeur principal :** Ilyas / [1ly4s0](https://github.com/1ly4s0)

---

_© 2026 TECNO BROS. Tous droits réservés._
