# Arc replacement scope

## Confirmed sunset position

Arc's official site says Arc for macOS and Windows stops working on December 22, 2026. New accounts stopped on October 22, mobile AI features stopped November 23, and Arc accounts/services are deactivated at the desktop shutdown. The Browser Company directs users to Dia, but Dia does **not** include every Arc feature: its own FAQ says Boosts, Easels, Little Arc, TypeTravel, and Instant Links are not available.

Sources:

- <https://arc.net/>
- <https://resources.arc.net/hc/en-us/articles/44412972248471-Arc-Sunset-Key-Dates-and-What-to-Expect>
- <https://resources.arc.net/hc/en-us/articles/44413577819159-Arc-Sunset-Frequently-Asked-Questions>

## Product goal

Build a browser that feels like Arc for daily use, not merely a browser with vertical tabs. The acceptance bar is behavioral parity: the same spatial model, keyboard flow, tab lifecycle, link triage, and per-context identity separation. `docs/ARC_SPEC.md` breaks that into 143 checkable behaviors.

## Required feature surface

### Tier 0 — browser foundation

- Current Chromium engine, sandboxed renderer processes, site isolation, HTTPS, WebRTC, media codecs, printing, DevTools, accessibility, spellcheck, zoom, find-in-page, downloads, history, bookmarks, passwords/passkeys, cookies, certificates, permissions.
- Chrome Web Store extension installation and execution, including extension popups, content scripts, declarative net request, side panels where feasible, and native messaging where platform support allows.
- OS integration: default-browser registration, external-link handling, notifications, file handlers, keychain/credential storage, signed auto-updates, crash reporting with explicit consent.
- Import from Arc before shutdown: spaces, favorites, pinned tabs, folders, open tabs, tab groups, themes, link rules, boosts where export formats permit, history, bookmarks, passwords, cookies/logins, and extensions.

### Tier 1 — Arc's daily workflow

- Vertical sidebar with Favorites, per-Space pinned tabs, folders/nested folders, Today/unpinned tabs, drag-and-drop organization, multi-select, close/reopen/duplicate, and pinned-tab reset behavior.
- Spaces with names, colors/icons, per-space tab state, independent or shared profiles/cookies, fast keyboard switching, themes, and workspace synchronization.
- Command bar: URL/search, open-tab switching, history, archive, commands, extensions, folders/spaces, paste-and-go, site search, and configurable keyboard shortcuts.
- Tab lifecycle: automatic archiving, manual clear/archive, restore, media/dirty-form protection, cross-window tab visibility, blank windows, private windows, and session restore.
- Split View: two to four panes, drag creation, directional split commands, focus shortcuts, resize/orientation controls, and treating a split as one sidebar unit.
- Peek: shift-click and pinned-tab off-site preview, expand to tab/split, close/reopen behavior, and interaction with link routing.
- Little-Arc-style mini windows for external links and quick searches, promote-to-main-window behavior, deduplication, archive behavior, and per-domain profile memory.
- Air Traffic Control/link routing by domain, exact URL, prefix, or contains-rule into the right Space/profile.
- Mini player/media continuity: picture-in-picture on tab switch, sidebar audio controls, per-site/global disabling, resizing, and meeting-call behavior where Chromium permits.

### Tier 2 — creation and personalization

- Boosts: per-site visual changes, dark mode, font/color controls, element hiding/zapping, custom CSS/JavaScript with explicit trust controls, import/export.
- Easels/captures: clipping page regions/images/text into local canvases, back-links to sources, sharing/export, and optional collaboration later.
- Themes per Space/profile, sidebar position and visibility, compact modes, custom shortcuts, reading list/reader mode, translation, and web apps.
- Sync: end-to-end encrypted account-backed sync eventually; file/folder sync can be an interim local-first mechanism.

### Explicit non-goals for the first replacement

- Reimplementing Arc Max/AI features as mandatory browser dependencies.
- Arc Notes, which Arc itself deprecated in 2024.
- Mobile browser parity.
- A centralized account requirement for basic browsing.

## Architecture decision

Use **Electron's Chromium** rather than a Chromium source fork.

| Option | Benefit | Cost | Decision |
|---|---|---|---|
| Electron `WebContentsView` | Real Chromium, cross-platform shell, much faster iteration, Electron version bumps track Chromium security releases | Some Chrome-only APIs and OS-native browser behaviors need shims | **Use** |
| Chromium Embedded Framework | Closer embedding control | More C++ integration work and smaller app-framework ecosystem | Reject for now |
| Full Chromium fork | Closest possible Arc/native fidelity and control | Very large build, security backport, signing, update, and maintenance burden | Reject unless Electron proves insufficient |

Current shape:

- `src/main`: windows, sessions, tabs, spaces/profiles, persistence, extensions, privacy, import, library, downloads, internal pages.
- `src/renderer/window`: Svelte browser chrome: sidebar, toolbar, tabs, spaces, split UI.
- `src/preload`: tightly scoped bridges; web pages remain sandboxed.
- `src/shared`: state/types/commands/localization shared across processes.
- Persistent state: atomic JSON files plus SQLite where indexing/concurrency requires it.
- Per-space/per-profile isolation: Chromium session partitions and profile registry.

## Security and operability requirements

A browser is security-critical infrastructure. Parity is not enough without these ongoing mechanisms:

1. Chromium/Electron security updates within days of upstream stable releases.
2. Signed and notarized macOS builds, signed Windows builds, reproducible or attestable release artifacts, and signed auto-update metadata.
3. Sandbox enabled, no `--no-sandbox` production path, strict process privilege separation, narrow preload APIs, CSP for internal pages, and no Node integration in web content.
4. Extension install transparency, permission prompts, update review, and a kill-switch/blocklist mechanism.
5. Local encryption for cookies/passwords through the OS keychain where available.
6. Private browsing that does not write durable history/cookies; clear-data controls per profile/site.
7. Minimal telemetry, off by default or strictly opt-in; no account required for local browser functionality.
8. Supply-chain controls: dependency pinning, lockfiles, audit review, CI, code signing, release provenance, and reproducible packaging where practical.

## Delivery tiers

### Replacement MVP

A person can move from Arc and browse daily:

- Arc sidebar import, spaces, pinned/favorites/folders, open tabs.
- Command bar, split view, peek, mini window, archive/restore, link routing.
- Chromium extensions, passwords/passkeys, downloads/history, private windows.
- Linux/macOS/Windows development builds; signed release packaging may lag.

### Behavioral parity

`docs/ARC_SPEC.md` items pass as automated or documented manual acceptance tests, including edge cases around pinned reset, tab lifecycle, focus, keyboard shortcuts, multi-window behavior, profiles, Peek, Split View, Little Arc, and media.

### Production successor

- Signed/notarized installers and auto-update for macOS/Windows/Linux.
- Complete Arc import including cookies/passwords/extensions where technically and legally permitted.
- Encrypted sync, collaboration/sharing for Easels, polished migration/onboarding.
- Sustained Chromium security-update train and incident-response process.

## Realistic effort shape

The browser shell is not the hard part; durable browser security, OS integration, edge-case parity, migration, packaging, and updates are. Reusing a permissively licensed Chromium/Electron foundation removes months of commodity work, but full Arc polish is still an ongoing product program rather than a one-shot scaffold. The correct execution loop is:

1. Preserve a booting Chromium shell.
2. Import the Arc behavior inventory as acceptance tests.
3. Verify inherited features one behavior at a time.
4. Fix gaps behind the real keyboard/mouse/window path, not only unit-level handlers.
5. Package and migrate users before Arc's shutdown deadline.
6. Keep Chromium current forever.

## Immediate parity backlog

These are the first gaps to verify or close in the Electron foundation:

1. Convert `docs/ARC_SPEC.md` into an explicit feature matrix with pass/fail/manual status.
2. Verify pinned-tab reset/slash behavior and command-bar pinned commands.
3. Verify Peek coverage for pinned off-site links, Shift-click, expand, split, close, and reopen.
4. Verify mini-window parity against Little Arc behaviors 119–128.
5. Verify link-routing parity against Air Traffic Control behaviors 129–133.
6. Verify auto-archive, clear, restore, media-protection, and per-profile timing behaviors.
7. Verify split-view keyboard/mouse behaviors and treatment as one sidebar unit.
8. Extend Arc import beyond sidebar/bookmarks/history into cookies, passwords, extensions, themes, boosts, and link rules where export formats permit.
9. Replace all inherited brand assets and release/update endpoints.
10. Add signed release packaging and update provenance.
