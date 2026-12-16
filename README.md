# Archway

An open-source, Arc-style browser built on Chromium through Electron.

Archway is being built as a practical replacement for Arc's daily workflow: a vertical sidebar, Spaces, per-space browsing state, Favorites, pinned tabs and folders, Today tabs with archiving, a command bar, Split View, Peek, Little-arc-style mini windows, link routing, Boosts, Easels, Chrome extensions, and Arc import.

> Status: early fork/prototype. The Chromium/Electron foundation already builds and launches on Linux. Feature parity is tracked against `docs/ARC_SPEC.md`; inherited features still need systematic verification before being called complete.

## Why Electron/Chromium

Electron embeds Chromium and ships it cross-platform. That gives real Chromium page rendering, extensions, sandboxing, media, password/passkey plumbing, and a fast security-update path without maintaining a full Chromium fork. The browser shell is TypeScript/Svelte in the main, preload, and renderer processes.

## Run from source

Requires Node.js 24.

```sh
cd apps/browser
npm ci
npm start
```

Useful checks:

```sh
npm run typecheck
npm test
npm run package:linux
```

## Separate personal and work browsers

Archway can run fully independent browser identities from one installed binary by giving each instance its own Chromium user-data directory. Cookies, sign-ins, extensions, history, settings, passwords and local browser state stay in that directory.

```sh
# macOS
open -n /Applications/Archway.app --args --user-data-dir="$HOME/Library/Application Support/Archway Personal"
open -n /Applications/Archway.app --args --user-data-dir="$HOME/Library/Application Support/Archway Work"

# Linux
archway --user-data-dir="$HOME/.config/archway-personal"
archway --user-data-dir="$HOME/.config/archway-work"
```

These are independent processes, not merely separate Spaces. OS-level identities such as the bundle identifier, notification permission, camera/microphone permission and default-browser registration remain shared on macOS.

## Scope and parity

- `docs/ARC_PARITY_SCOPE.md` — product scope, architecture, security requirements, and delivery tiers.
- `docs/ARC_SPEC.md` — 143 checkable Arc behaviors plus inferred behaviors, collected from Arc documentation and release notes.

## Provenance

Archway started from the MIT-licensed Yalqen browser and uses Meridian's MIT-licensed Arc behavior inventory as an acceptance specification. See `NOTICE.md` and `LICENSE`. This project is not affiliated with The Browser Company, Arc, or Dia.
