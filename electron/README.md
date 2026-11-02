# Solly desktop

This desktop wrapper opens the published Solly app. Internet access is required; web app updates appear without repackaging.

Target: macOS 14 or newer, Apple Silicon (arm64). Distribute a ZIP containing Solly.app. Set LSMinimumSystemVersion to 14.0 when packaging with @electron/packager.

The package is not Apple-signed or notarized. macOS may block opening it. Only use Apple's Privacy & Security approval for this app if you trust its source; never disable Gatekeeper globally.

External links open in the default browser. Email/password sign-in is the supported desktop path; Google sign-in and other browser authorization handoffs have not been verified to return to the desktop app.

This is a hosted wrapper, not a static Vite export: do not change the website's Vite base or attempt to load its SSR output through file://.