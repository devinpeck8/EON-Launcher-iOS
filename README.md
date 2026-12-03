# Eon Launcher for iOS

The iOS companion app for Eon Launcher, built with Expo and React Native. The app uses the **same original Eon icon artwork** as the Windows launcher; it does not depend on Windows to run.

## Current status

- Eon-branded welcome and dashboard preview
- Original Eon purple-gradient icon and matching in-app mark
- Chapter 2 Season 2 v12.60 information card

Not implemented yet: Discord OAuth / Supabase authentication, account persistence, remote build catalogue and downloads, and native game launching.

**Important:** A Windows Fortnite `.exe` cannot run on iOS. Playing v12.60 on iPhone requires a compatible iOS game client and supported distribution method.

## Run the app

Requirements: Node.js 22+ and npm.

```sh
npm install
npm start
```

The Expo config generates `assets/eon-icon.png` from the checked-in original Eon SVG before Expo starts. Open Expo Go on your iPhone and scan the QR code.

## Build for iOS

An installable iOS build requires Apple signing and provisioning. Configure Expo Application Services (EAS) and Apple credentials before creating a device or TestFlight build.
