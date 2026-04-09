# EasyNote 📝

**EasyNote** es una aplicación de notas profesional para Android, desarrollada por **TECNO BROS**. Diseñada con un enfoque en rendimiento, privacidad y una experiencia de usuario moderna.

[![Versión](https://img.shields.io/badge/versión-1.0.0-5B4CF6)](https://github.com/1ly4s0/easynote/releases)
[![Android](https://img.shields.io/badge/Android-7.0%2B-green)](https://developer.android.com/about/versions/nougat)
[![Licencia](https://img.shields.io/badge/licencia-MIT-lightgrey)](LICENSE)

🌐 **Idiomas:** [English](README.md) · [Français](README.fr.md) · [Português](README.pt.md)

---

## Características

- **Editor de texto enriquecido** — negrita, cursiva, encabezados, listas, colores y más
- **Bloqueo con PIN y biometría** — protege notas individuales con huella digital o PIN
- **Tema oscuro / claro / sistema** — se adapta a las preferencias del dispositivo
- **Búsqueda instantánea** — filtra tus notas en tiempo real
- **Papelera** — recupera notas eliminadas antes de borrarlas definitivamente
- **Auto-guardado** — nunca pierdas un cambio
- **Firebase Analytics** — métricas de uso anónimas y respetuosas con la privacidad
- **Onboarding guiado** — primera experiencia fluida para nuevos usuarios
- **100% sin publicidad** — experiencia limpia y sin distracciones

---

## Stack Tecnológico

| Categoría             | Tecnología       | Versión          |
| --------------------- | ---------------- | ---------------- |
| Framework             | React Native CLI | 0.73.6           |
| Lenguaje              | TypeScript       | 5.0.4            |
| Android Gradle Plugin | AGP              | 8.6.0            |
| Gradle                | Gradle Wrapper   | 8.9              |
| SDK mínima            | Android API      | 24 (Android 7.0) |
| SDK objetivo          | Android API      | 34 (Android 14)  |

---

## Instalación

### Requisitos previos

- [Node.js](https://nodejs.org/) >= 18
- [JDK 17](https://adoptium.net/)
- [Android Studio](https://developer.android.com/studio) con Android SDK

### 1. Clonar el repositorio

```bash
git clone https://github.com/1ly4s0/easynote.git
cd easynote
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar Firebase

1. Crea un proyecto en [Firebase Console](https://console.firebase.google.com/)
2. Registra la app con el paquete `com.tecnobros.easynote`
3. Descarga `google-services.json` y colócalo en `android/app/`

### 4. Ejecutar en Android (Debug)

```bash
npm start
# En otra terminal:
npm run android
```

---

## Build de Producción

### Generar el Keystore

```bash
keytool -genkeypair -v \
  -keystore android/app/easynote-release.keystore \
  -alias easynote \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

Añade en `android/gradle.properties` (excluido de Git):

```properties
MYAPP_UPLOAD_STORE_FILE=easynote-release.keystore
MYAPP_UPLOAD_KEY_ALIAS=easynote
MYAPP_UPLOAD_STORE_PASSWORD=TU_CONTRASEÑA
MYAPP_UPLOAD_KEY_PASSWORD=TU_CONTRASEÑA
```

### AAB para Google Play

```bash
cd android && ./gradlew bundleRelease
```

---

## Contribuir

Consulta [CONTRIBUTING.md](.github/CONTRIBUTING.md) para las directrices de contribución.

---

## Licencia

Licencia MIT — consulta [LICENSE](LICENSE) para más detalles.

---

## Créditos

Desarrollado por **TECNO BROS**, estudio especializado en software y experiencias digitales.

**Desarrollo principal:** Ilyas / [1ly4s0](https://github.com/1ly4s0)

---

_© 2026 TECNO BROS. Todos los derechos reservados._
