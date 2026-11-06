# Solly desktop

This desktop wrapper opens the published Solly app. Internet access is required; web app updates appear without repackaging.

Target: macOS 14 or newer, Apple Silicon (arm64). Distribute a ZIP containing Solly.app. Set LSMinimumSystemVersion to 14.0 when packaging with @electron/packager.

The package is not Apple-signed or notarized. macOS may block opening it. Only use Apple's Privacy & Security approval for this app if you trust its source; never disable Gatekeeper globally.

External links open in the default browser. Email/password sign-in is the supported desktop path; Google sign-in and other browser authorization handoffs have not been verified to return to the desktop app.

This is a hosted wrapper, not a static Vite export: do not change the website's Vite base or attempt to load its SSR output through file://.

## Verified package

- ZIP integrity passed; 275 entries, including Solly.app and the Electron runtime.
- Main executable is Mach-O ARM64 and keeps executable permissions.
- Info.plist declares macOS 14.0 as the minimum.
- app.asar contains the desktop entry point and package metadata, not an unbuilt source tree.
- Framework symlinks are preserved in the ZIP.
- Revised download includes a custom Solly icon in Resources/solly.icns, referenced by CFBundleIconFile. Icon appearance in Finder and the Dock still needs checking on macOS.

## Still needs testing on macOS 14

- Extract with Archive Utility, move to Applications, and launch on an M1 or newer Mac.
- Check Gatekeeper/quarantine behavior; production distribution needs Apple Developer signing and notarization from macOS.
- Email/password sign-in, session persistence after quit, sign-out, and account switching.
- Google sign-in return path, Discord bot installation, Stripe checkout and payout links. Browser handoffs are not implemented as desktop callbacks.
- Membership creation, AI attachments, publishing, clipboard copy, downloads and avatar uploads.
- Menu shortcuts, resizing, full screen, accessibility, sleep/wake and reconnect after network loss.
- Confirm current Electron framework signatures; Linux packaging could not restore signing after ASAR-integrity changes.