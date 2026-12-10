# G-Creative AI Studio — Android wrapper

This Expo app wraps the existing live G-Creative AI Studio web app. It keeps the current AppDeploy-hosted AI, sign-in, and saved-creations backend; the phone needs an internet connection.

## Build an installable APK

1. Install Node.js and the Expo/EAS CLI on a computer, or use a cloud development environment.
2. From this folder, run `npm install`.
3. Run `npx eas-cli login` and sign in to an Expo account.
4. Run `npx eas-cli build:configure` once if EAS asks to link/create the Expo project.
5. Run `npx eas-cli build --platform android --profile preview`.
6. When the cloud build finishes, download the APK from the build page and install it on Android.

The `preview` profile is configured to output an APK. The production profile outputs an Android App Bundle for Play Store submission.

## Important

- This is a native Android shell around the existing website, not a rewrite of the AppDeploy backend.
- The website's own UI and any host-injected branding still come from the live website. This wrapper cannot remove branding injected by the hosting provider.
- This app requires internet access. AI generation, authentication and saved creations continue to rely on the live AppDeploy service.
