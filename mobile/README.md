# Idle RPG Android test build

Package ID: com.darkz94.idlerpg. Capacitor 7, Node 22, Java 21, SDK 35; Android 6+ with a current WebView. Native MainActivity uses sensorLandscape (both landscape orientations, no portrait; system/device overrides may apply). Browser orientation is unchanged.

The APK bundles the existing compiled game, assets, Modern and Classic UI and local Material Icons. It never loads the live site as its primary content. Saves remain local to the app's fixed https://localhost origin; the website uses separate storage. Export in Android calls the original game export once and shares its exact text via the Android share sheet. Save the shared file to a durable location; Import uses the existing file picker. Offline access is not additional offline progression.

## Build / download

GitHub Actions > Build Android APK > Run workflow, or push a game asset change to main. Download the Idle-RPG-Android-APK artifact ZIP after a successful build, extract Idle-RPG-Android.apk and install it. A GitHub sign-in may be required. Android may require allowing installs from your file manager. Check the SHA256SUMS.txt. Test APK only, no Play Store or public release configured.

Local build from mobile/: npm install; npm test; npm run prepare:web; npx cap add android (first time); npm run android:sync; cd android; ./gradlew assembleDebug. Do not commit generated native project, www, build outputs or signing keys. Exact top-level dependency versions are fixed; CI includes its resolved lockfile with each artifact (lockfile not yet committed).

## Signing and saves

Without an optional repository Actions secret ANDROID_DEBUG_KEYSTORE_BASE64, runners use temporary debug signing keys. A subsequent build may not install over the previous APK. Export and store a backup before uninstalling. For repeatable test updates, create and securely retain your own standard Android debug keystore (alias androiddebugkey, passwords android), then set the base64 bytes as that secret. For public distribution use a dedicated release signing key instead. Never commit any private key.

## Validation still required

Successful CI build and APK verification; install on Android; rotate both landscape directions; attempt portrait; test Modern/Classic, touch tooltips, inventory, combat, offline startup, save/export/import both directions, restart and signed update. App uses Capacitor default launcher icon pending custom branding. No game balance or source changes authorized.
