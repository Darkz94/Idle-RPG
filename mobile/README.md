# Idle RPG Android test build

Package ID: com.darkz94.idlerpg. Capacitor 7, Node 22, Java 21, SDK 35; Android 6+ with a current WebView. Native MainActivity uses sensorLandscape (both landscape orientations, no portrait; system/device overrides may apply). The APK stages a 1024 px logical landscape viewport and WebView overview fitting so high-density phones do not enlarge and crop the game. Android-only loading-screen styles keep the title, progress, status and play controls above the footer. Native system-bar/cutout insets keep the Modern navigation outside Android's reserved touch area. Classic's original fixed canvas is proportionally fitted to the safe phone width to remove horizontal scrolling. Browser orientation and viewport are unchanged.

The APK bundles the existing compiled game, assets, Modern and Classic UI and local Material Icons. It never loads the live site as its primary content. Saves remain local to the app's fixed https://localhost origin; the website uses separate storage. Export in Android calls the original game export once and shares its exact text via the Android share sheet. Save the shared file to a durable location; Import uses the existing file picker. Offline access is not additional offline progression.

## Build / download

GitHub Actions > Build Android APK > Run workflow, or push a game asset change to main. Download the Idle-RPG-Android-APK artifact ZIP after a successful build, extract Idle-RPG-Android.apk and install it. A GitHub sign-in may be required. Android may require allowing installs from your file manager. Check the SHA256SUMS.txt. Before permanent signing is configured, test APK only. After signing is configured, verified release APKs also appear in GitHub Releases. No Play Store distribution.

Local build from mobile/: npm install; npm test; npm run prepare:web; npx cap add android (first time); npm run android:sync; cd android; ./gradlew assembleDebug. Do not commit generated native project, www, build outputs or signing keys. Exact top-level dependency versions are fixed; CI includes its resolved lockfile with each artifact (lockfile not yet committed).

## Signing and saves

Without the three release signing secrets, runners use temporary debug signing keys. Never use a debug APK as a permanent update. See the permanent-signing instructions below.

## Validation still required

Successful CI build and APK verification; install on Android; rotate both landscape directions; attempt portrait; confirm the complete loading screen and footer fit without cropping; confirm Modern top tabs respond below the system bar and its short-screen panels scroll internally; confirm Classic fits the full width without horizontal scrolling; test footer controls, touch tooltips, inventory, combat, offline startup, save/export/import both directions, restart and signed update. App uses Capacitor default launcher icon pending custom branding. No game balance or source changes authorized.

## Permanent signing and in-app updates

The first debug APK successfully built in run 46302100325. The first permanently signed release, Android build 4, was published from commit d44bbbcc on 29 November 2026. Android build 5 was published from dab3d0fe after run 46307879326 passed compilation, packaging, signing and verification. Device screenshots confirmed its loading-screen correction and exposed remaining system-bar overlap and Classic horizontal scrolling; de51ba55 implements those Android-only follow-up fixes. Export and safely store a game save before replacing any older debug installation. Subsequent same-key updates should retain app data.

On a trusted Windows PC install JDK 21 (keytool) and GitHub CLI (gh), then run gh auth login and run mobile/setup-signing.ps1 locally. The script creates a password-protected PKCS12 keystore outside the checkout, calculates the public certificate SHA-256 and uploads three repository Actions secrets directly. Back up the keystore and password securely. Never send the password or private key in chat or commit them. Reuse the original keystore forever. The connection used to edit this repository cannot create secrets directly.

The workflow builds debug-only when all release secrets are absent. With all three present, it builds a release APK, verifies certificate, package, version and landscape configuration, then publishes a versioned GitHub Release with the APK, SHA256SUMS.txt and idle-rpg-update.json. Partial secrets fail rather than silently publishing a different signer. The release version code is the workflow run number. Manual reruns of an already published run will not overwrite the release. Use a new dispatch for the next version.

Android Modern UI checks for compatible newer releases at launch and via Settings > Check for Android updates. Native download validates HTTPS hosts, checksum, byte size, package ID, version and the installed app's certificate before opening the Android installer. Android requires user approval and may require permission to install apps from this source. There is no silent install. The browser build remains unchanged. The signed pipeline and build 5 publication are verified; in-place update/save retention and the safe-area/Classic-fit revision still require physical-device validation. No unsigned APK is published as an update.
