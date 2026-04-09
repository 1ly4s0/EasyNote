# EasyNote 📝

**EasyNote** é um aplicativo profissional de notas para Android, desenvolvido pela **TECNO BROS**. Criado com foco em desempenho, privacidade e uma experiência de usuário moderna.

[![Versão](https://img.shields.io/badge/versão-1.0.0-5B4CF6)](https://github.com/1ly4s0/easynote/releases)
[![Android](https://img.shields.io/badge/Android-7.0%2B-green)](https://developer.android.com/about/versions/nougat)
[![Licença](https://img.shields.io/badge/licença-MIT-lightgrey)](LICENSE)

🌐 **Idiomas:** [English](README.md) · [Español](README.es.md) · [Français](README.fr.md)

---

## Funcionalidades

- **Editor de texto enriquecido** — negrito, itálico, títulos, listas, cores e mais
- **Bloqueio por PIN e biometria** — protege notas individuais com impressão digital ou PIN
- **Tema escuro / claro / sistema** — adapta-se às preferências do dispositivo
- **Pesquisa instantânea** — filtra notas em tempo real
- **Lixeira** — recupera notas excluídas antes da remoção permanente
- **Salvamento automático** — nenhuma alteração é perdida
- **Firebase Analytics** — métricas de uso anônimas e respeitosas à privacidade
- **Onboarding guiado** — primeira experiência fluida para novos usuários
- **100% sem anúncios** — experiência limpa e sem distrações

---

## Stack Tecnológico

| Categoria             | Tecnologia       | Versão           |
| --------------------- | ---------------- | ---------------- |
| Framework             | React Native CLI | 0.73.6           |
| Linguagem             | TypeScript       | 5.0.4            |
| Android Gradle Plugin | AGP              | 8.6.0            |
| SDK mínimo            | Android API      | 24 (Android 7.0) |
| SDK alvo              | Android API      | 34 (Android 14)  |

---

## Instalação

### Pré-requisitos

- [Node.js](https://nodejs.org/) >= 18
- [JDK 17](https://adoptium.net/)
- [Android Studio](https://developer.android.com/studio) com Android SDK

### 1. Clonar o repositório

```bash
git clone https://github.com/1ly4s0/easynote.git
cd easynote
```

### 2. Instalar dependências

```bash
npm install
```

### 3. Configurar o Firebase

1. Crie um projeto no [Firebase Console](https://console.firebase.google.com/)
2. Registre o app com o pacote `com.tecnobros.easynote`
3. Baixe `google-services.json` e coloque em `android/app/`

### 4. Executar no Android (Debug)

```bash
npm start
# Em outro terminal:
npm run android
```

---

## Build de Produção

### Gerar o Keystore

```bash
keytool -genkeypair -v \
  -keystore android/app/easynote-release.keystore \
  -alias easynote \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

Adicione no `android/gradle.properties` (ignorado pelo Git):

```properties
MYAPP_UPLOAD_STORE_FILE=easynote-release.keystore
MYAPP_UPLOAD_KEY_ALIAS=easynote
MYAPP_UPLOAD_STORE_PASSWORD=SUA_SENHA
MYAPP_UPLOAD_KEY_PASSWORD=SUA_SENHA
```

### AAB para Google Play

```bash
cd android && ./gradlew bundleRelease
```

---

## Contribuir

Consulte [CONTRIBUTING.md](.github/CONTRIBUTING.md) para as diretrizes de contribuição.

---

## Licença

Licença MIT — consulte [LICENSE](LICENSE) para mais detalhes.

---

## Créditos

Desenvolvido pela **TECNO BROS**, estúdio especializado em software e experiências digitais.

**Desenvolvimento principal:** Ilyas / [1ly4s0](https://github.com/1ly4s0)

---

_© 2026 TECNO BROS. Todos os direitos reservados._
