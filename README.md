# Eon Launcher for iOS

The iOS companion app for Eon Launcher, built with Expo and React Native.

## Current status

This repository contains the first UI scaffold:
- Eon-branded welcome / sign-in screen
- Dashboard preview
- Chapter 2 Season 2 v12.60 build information card
- Clear placeholder state where an iOS game build is not yet available

Not implemented yet:
- Discord OAuth / Supabase authentication
- Account persistence
- Remote build catalogue and downloads
- Native game launching

**Important:** A Windows Fortnite `.exe` cannot run on iOS. The launcher can display build information, but playing v12.60 on iPhone requires a compatible iOS game client and a supported distribution method.

## Requirements

- Node.js 22.13 or newer
- npm

## Run the app

```sh
npm install
npx expo start
```

Install Expo Go or create a development build on your iPhone, then scan the QR code shown by Expo.

For current Expo SDK setup guidance, see the [Expo documentation](https://docs.expo.dev/versions/latest/).

## Build for iOS

An iOS archive / installable build requires Apple's signing and provisioning setup. Expo Application Services can create cloud builds; configure EAS and Apple credentials before attempting a device or TestFlight build.
