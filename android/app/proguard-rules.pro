# Add project specific ProGuard rules here.
-keep class com.tecnobros.easynote.** { *; }
-keep class com.facebook.react.** { *; }
-keep class com.facebook.hermes.** { *; }
-keep class com.swmansion.reanimated.** { *; }
-keep class com.swmansion.gesturehandler.** { *; }
-keep class com.th3rdwave.safeareacontext.** { *; }

# Firebase
-keep class com.google.firebase.** { *; }
-keep class com.google.android.gms.** { *; }

# React Native Vector Icons
-keep class com.oblador.vectoricons.** { *; }

# Keychain
-keep class com.oblador.keychain.** { *; }

# Biometrics
-keep class com.rnbiometrics.** { *; }

# WebView
-keep class com.reactnativecommunity.webview.** { *; }

# AsyncStorage
-keep class com.reactnativecommunity.asyncstorage.** { *; }

# React Native Track Player
-keep class com.doublesymmetry.kotlinaudio.** { *; }
-keep class com.doublesymmetry.trackplayer.** { *; }

# React Navigation / Screens
-keep class com.swmansion.rnscreens.** { *; }

# i18next / react-i18next (JS only – no native classes, but keep JSON assets)
-keepattributes SourceFile,LineNumberTable

# date-fns (pure JS – no native code)

# Suppress warnings from unused optional integrations
-dontwarn com.facebook.react.bridge.**
-dontwarn com.google.android.gms.ads.**

# Kotlin
-keep class kotlin.** { *; }
-dontwarn kotlin.**

# Coroutines
-keepclassmembers class kotlinx.coroutines.** { *; }

# Keep JS bundle assets and font files referenced by vector icons
-keepclassmembers class * {
    @com.facebook.react.bridge.ReactMethod <methods>;
}
