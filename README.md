# G-Creative AI Studio

A Hausa-friendly AI creative workspace for writers, musicians, designers and video creators.

**Live app:** https://g-creative-ai-zts90x.v2.appdeploy.ai/

## Features

- AI Writer for posts, biographies, captions and stories
- Song Lyrics for Hausa, Gospel and Afro-inspired writing
- Music Prompt builder for Suno and music-production concepts
- Poster Ideas for flyers, cover art and promotions
- Video Script generation for short films, TikTok and YouTube
- Creative Ideas for content and business brainstorming
- Optional sign-in and a private, per-user library of saved creations

## Project structure

```
backend/
  index.ts
  realtime-subscribers.ts
  realtime.ts
src/
  App.tsx
  index.css
  main.tsx
tests/
  tests.json
index.html
package.json
postcss.config.js
tailwind.config.js
tsconfig.json
vite.config.ts
```

## Runtime requirements

This source snapshot was created for the AppDeploy hosting environment. The frontend imports `@appdeploy/client` and the backend imports `@appdeploy/sdk`; these are AppDeploy-provided runtime packages and are not included as ordinary public npm dependencies in this repository. Authentication, AI generation, and persistent saved creations depend on AppDeploy services.

Consequently, cloning this repository alone does not create a fully working standalone deployment. To run the complete application with its current backend and authentication, deploy it through the AppDeploy environment with the required SDK/runtime support. A standalone port would need replacements for those services.

## Local frontend preview

The frontend is built with React, TypeScript and Vite. A normal local Vite preview is not a substitute for the AppDeploy backend, authentication or AI services.

## Safety and service boundaries

The app currently generates text and creative briefs. It does not directly render audio, images or videos, process payments, submit government applications, or deliver airtime/data. Do not enter passwords, payment-card data, or sensitive identity information into prompts.


## Android app (APK)

The `android-app/` directory contains an Expo Android shell for the published G-Creative AI web app. It loads the live service in a native Android WebView, supports Android back navigation, and shows a retry screen when the service cannot be reached.

### Build an APK

1. Install Node.js 20.19.4 or newer.
2. Install dependencies: `cd android-app && npm install`.
3. Sign in to Expo: `npx eas-cli login`.
4. Create/link an EAS project in this directory: `npx eas-cli init` (this adds the EAS project ID to app.json).
5. Connect this GitHub repository to that EAS project.
6. Build: `npx eas-cli build --platform android --profile preview`.

The preview profile produces an installable APK. The Android app requires an internet connection and the published web service to be available; it is a native wrapper, not an offline copy of the backend. No APK has been built or uploaded yet.

## License

No license has been added. All rights remain with the respective copyright holders unless a license is added by the project owner.
