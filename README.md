# Topon-Hair-Dresser-Mobile-App

React Native (Expo) mobile application featuring a dedicated WebView component (`ToponAdminWebView`) that opens the **Topon Hair Dresser Admin** dashboard (`https://toponhair.vercel.app/admin`).

## Direct Android Install (APK)

Download and install the latest Android APK directly:

- **Direct APK Link (Latest):** https://github.com/arbinzaman/Topon-Hair-Dresser-Mobile-App/releases/latest/download/Topon-Hair-Dresser-Admin.apk
- **Releases Page:** https://github.com/arbinzaman/Topon-Hair-Dresser-Mobile-App/releases

### How to install on Android
1. Tap the direct APK link above on your Android phone.
2. Open the downloaded `Topon-Hair-Dresser-Admin.apk` file.
3. If prompted, allow **Install unknown apps** for your browser.
4. Tap **Install** and open **Topon Hair Admin**.

## WebView Component

The reusable WebView component lives at [`src/components/ToponAdminWebView.tsx`](./src/components/ToponAdminWebView.tsx) and renders `https://toponhair.vercel.app/admin` with:

- Android hardware Back button history navigation
- Pull-to-refresh and top loading progress indicator
- Branded dark theme (`#141413`) with zero white flash on startup
- Offline / network error recovery screen with Retry and Admin Home actions
- Persistent cookies & DOM storage (`localStorage`/`sessionStorage`) for admin login sessions
- Automatic external app handoff for `tel:`, `mailto:`, `sms:`, and WhatsApp links

## Development

```bash
npm install
npx expo start
```

### Verification

```bash
npx expo lint
npx tsc --noEmit
npx expo-doctor
```

### Cloud Builds

- **GitHub Actions:** Every push to `main` automatically builds a signed release APK (`Topon-Hair-Dresser-Admin.apk`) and publishes it to GitHub Releases.
- **EAS Build (optional):** `npx eas-cli@latest build --platform android --profile preview`
