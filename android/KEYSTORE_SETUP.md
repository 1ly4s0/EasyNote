# Keystore Setup for Release Signing

> **This file is for local developer reference only. Never commit keystores, passwords, or `gradle.properties` to Git.**

---

## 1. Generate the Keystore (run once)

```bash
keytool -genkeypair -v \
  -keystore android/app/easynote-release.keystore \
  -alias easynote \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000
```

You will be prompted for:

- Keystore password (remember this)
- Key password (can be same as keystore password)
- Distinguished name (CN=, OU=, O=, L=, ST=, C=)

**Store the `.keystore` file and passwords in a secure password manager. If you lose them you cannot update the app on Google Play.**

---

## 2. Configure `android/gradle.properties`

This file is git-ignored. Create or edit it:

```properties
MYAPP_UPLOAD_STORE_FILE=easynote-release.keystore
MYAPP_UPLOAD_KEY_ALIAS=easynote
MYAPP_UPLOAD_STORE_PASSWORD=<your-store-password>
MYAPP_UPLOAD_KEY_PASSWORD=<your-key-password>
```

The file path in `MYAPP_UPLOAD_STORE_FILE` is relative to `android/app/`.

---

## 3. Build the AAB

```powershell
Push-Location android
.\gradlew.bat bundleRelease --no-daemon
Pop-Location
```

Output: `android/app/build/outputs/bundle/release/app-release.aab`

---

## 4. Verify the signing

```bash
# macOS/Linux
jarsigner -verify -verbose -certs \
  android/app/build/outputs/bundle/release/app-release.aab

# Windows PowerShell
& "$env:JAVA_HOME\bin\jarsigner.exe" -verify -verbose -certs `
  android\app\build\outputs\bundle\release\app-release.aab
```

---

## 5. Upload to Google Play

1. Go to [Google Play Console](https://play.google.com/console)
2. Create the app (package: `com.tecnobros.easynote`)
3. Go to **Release → Production → Create release**
4. Upload `app-release.aab`
5. Fill in release notes and submit for review

---

## CI/CD Notes

For automated builds, store secrets as environment variables:

| Secret name                   | Maps to gradle.properties key   |
| ----------------------------- | ------------------------------- |
| `KEYSTORE_B64`                | Base64-encoded `.keystore` file |
| `MYAPP_UPLOAD_KEY_ALIAS`      | `MYAPP_UPLOAD_KEY_ALIAS`        |
| `MYAPP_UPLOAD_STORE_PASSWORD` | `MYAPP_UPLOAD_STORE_PASSWORD`   |
| `MYAPP_UPLOAD_KEY_PASSWORD`   | `MYAPP_UPLOAD_KEY_PASSWORD`     |
