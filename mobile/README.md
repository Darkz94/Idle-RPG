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

## Permanent signing and in-app updates

The first debug APK successfully built in run 46302100325. It is not signed with the permanent release key. Export and safely store your game save before replacing that test installation. The first permanently signed version will normally require uninstalling the debug copy, installing the release APK, then importing the backup. Subsequent same-key updates should retain app data.

On a trusted Windows PC install JDK 21 (keytool) and GitHub CLI (gh), then run gh auth login and run mobile/setup-signing.ps1 locally. The script creates a password-protected PKCS12 keystore outside the checkout, calculates the public certificate SHA-256 and uploads three repository Actions secrets directly. Back up the keystore and password securely. Never send the password or private key in chat or commit them. Reuse the original keystore forever. The connection used to edit this repository cannot create secrets directly.

The workflow builds debug-only when all release secrets are absent. With all three present, it builds a release APK, verifies certificate, package, version and landscape configuration, then publishes a versioned GitHub Release with the APK, SHA256SUMS.txt and idle-rpg-update.json. Partial secrets fail rather than silently publishing a different signer. The release version code is the workflow run number. Manual reruns of an already published run will not overwrite the release. Use a new dispatch for the next version.

Android Modern UI checks for compatible newer releases at launch and via Settings > Check for Android updates. Native download validates HTTPS hosts, checksum, byte size, package ID, version and the installed app's certificate before opening the Android installer. Android requires user approval and may require permission to install apps from this source. There is no silent install. Classic and browser UI remain unchanged. Physical-device tests and first signed build are pending; no unsigned APK is published as an update.
