# EON Launcher for iOS

EON's iOS companion app, built with Expo and React Native.

## Implemented
- EON-branded Discord sign-in using Supabase OAuth and the iOS deep-link callback `eonlauncher://auth/callback`
- PKCE authorization-code exchange
- Encrypted on-device session persistence with Expo SecureStore
- Restores an existing session when the app is reopened
- Shows the signed-in Discord profile name and avatar
- EON dashboard identifies Fortnite v12.41 / CL 12905909

## Supabase setup
In **Supabase → Authentication → URL Configuration → Redirect URLs**, add this exact URI:

`eonlauncher://auth/callback`

The Discord OAuth redirect URI configured in the Discord Developer Portal must remain the Supabase provider callback:

`https://psliqrenbdbwhdymaddr.supabase.co/auth/v1/callback`

In the Supabase Discord provider settings, ensure Discord OAuth is enabled and its client ID/secret are configured. The app's public Supabase publishable key is not a Discord client secret.

## Important platform limitation
The Windows Fortnite v12.41 executable cannot run on iOS. This app currently provides EON account sign-in and a companion dashboard; it does not claim to install or launch a Windows game build on iPhone.

## Run
```sh
npm install
npx expo install expo-secure-store expo-web-browser
npm run typecheck
npm start
```

## iOS distribution
An installable iPhone IPA requires a valid iOS signing/provisioning method. EAS internal distribution or TestFlight requires the corresponding Apple signing credentials.
