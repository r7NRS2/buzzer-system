# Buzzer Arena on iPhone (free PWA)

This branch adds an installable Progressive Web App (PWA) experience for iPhone without Apple Developer membership, Xcode, or an IPA build.

## Install on iPhone

1. Open the deployed Buzzer Arena website in **Safari**: https://buzzer-system-r57i.onrender.com
2. Wait for the page to finish loading while online.
3. Tap **Share** in Safari.
4. Choose **Add to Home Screen**.
5. Keep the suggested name "Buzzer Arena" and tap **Add**.
6. Launch Buzzer Arena from the new Home Screen icon.

If the installation option is missing, confirm that the page is open in Safari rather than an in-app browser, then reload the page.

## What this delivers

- A standalone Home Screen launch experience with the app name, theme, and icon metadata.
- A service worker that provides a simple offline information screen if navigation fails.
- The live game continues to use the existing hosted server and Socket.IO connection.

## Important limitations

- This is a PWA, not a native iOS application and not an IPA.
- An internet connection is required for rooms, live buzzer events, and multiplayer gameplay.
- The service worker does not cache game sessions, authentication data, API responses, or Socket.IO traffic.
- It is not distributed through the App Store or TestFlight.
- The PWA uses the existing hosted service; it does not create a separate backend or change production game rules.

## Validation checklist

After deployment, verify these URLs return successfully:

- `/manifest.webmanifest`
- `/sw.js`
- `/offline.html`
- `/icons/buzzer-arena.svg`

Then install from Safari on a real iPhone and test:
- Home Screen launch opens without Safari browser chrome.
- Creating and joining a room works.
- Socket.IO reconnects after briefly switching apps.
- The offline page appears when the network is unavailable.
