# Arc parity status

Last updated: 2026-12-16.

This file is the working parity ledger for Archway. `ARC_SPEC.md` remains the itemized acceptance specification; this document summarizes implementation confidence by feature area so gaps stay visible instead of being hidden behind a vertical-tabs demo.

## Legend

- **Working**: implemented and covered by unit or Electron runtime checks, or directly verified in the running shell.
- **Partial**: a useful implementation exists, but one or more Arc behaviors are missing or unverified.
- **Missing**: no credible implementation yet.
- **Extra**: Archway intentionally keeps a non-Arc capability; not a parity blocker.

## Feature areas

| Area | Status | Current position |
| --- | --- | --- |
| Chromium foundation | **Working** | Electron `WebContentsView` shell builds and launches on Linux; sandboxed preloads, sessions, navigation, downloads, extensions, permissions, reader mode, privacy controls and internal pages are inherited and covered by many runtime checks. |
| Vertical sidebar | **Working** | Spaces, pinned tiles, unpinned rows, folders, selection, drag reorder, hover previews, media control and context menus exist. |
| Pinned tabs | **Partial** | Ctrl/Cmd+D pins, pinned tabs are per-Space and stay on their site, offsite links Peek/open correctly, slash state and reset-by-click/reset command are implemented, folders pin correctly. Pinned URL editing and replace-with-current-page exist through the context menu and command bar. Still missing: complete pinned collapse semantics. |
| Today tabs, clear and archive | **Partial** | Clear, close-selected, auto-archive defaults, archive page, original-Space restore, closed-tab history and media/loading/form protections exist. Arc's no-off archive behavior and per-profile schedules are implemented, and browser undo now restores cleared tabs including split relationships. Download archiving and every route-aware restore edge need work. |
| Favorites | **Partial** | Favorites have Arc's 12-item cap, top-row UI, reset behavior and Peek routing; Arc import now imports top apps as real Favorites. Dragging between Favorites/pinned/unpinned and exact visual behavior need verification. |
| Folders | **Working core / partial edges** | Nested folders, renaming, moving, collapsing, session persistence and Arc-style pin-into-new-folder are implemented. Folder command-bar suggestions and every drag edge remain open. |
| Spaces | **Working core / partial edges** | Per-Space tabs/pins/folders/themes/profiles, direct and relative space shortcuts, command-bar switch and move-to-space actions exist. Trackpad/mouse-button switching, full Space manager behavior and every drag interaction need verification. |
| Profiles | **Partial** | Persistent profile partitions, per-Space assignment and per-profile auto-archive timing exist. Arc-grade separation of every setting/archive/extension/password behavior is not proven. |
| Command bar | **Partial** | Ctrl/Cmd+T opens an Arc-style centered overlay in new-tab mode; Ctrl/Cmd+L opens edit mode; repeated shortcuts close it; `/` or Tab lists browser actions; ordinary typing includes actions, tabs, history, bookmarks, Spaces, folders and move-to-space; paste-and-go, history-suggestion deletion, site search, calculations and engine selection exist. Missing or incomplete: full dynamic command coverage, exact ranking/UX, some profile refresh behavior. |
| Windows | **Partial** | Session restore, pinned-only startup, shared tab mirroring across windows, drag-out merge, fullscreen inheritance and multi-window focus handling exist. Independent blank windows exist through the command bar and macOS Ctrl+Cmd+N, persist their independent tab set and stay out of shared-window synchronization. Edge lifecycle behavior still needs verification. |
| Keyboard shortcuts | **Partial** | Sidebar focus and row keyboard navigation now exist; a five-tab visual switcher now appears during recent-tab cycling. Major Arc mappings now exist: pin, sidebar, address toolbar, tab/space movement, split add/close, history, back/forward, copy URL/Markdown, paste-and-go, reopen, clear and reload. Held-Ctrl visual switching, sidebar order undo, page-first double-press Cmd/Ctrl+Z browser undo and cleared-tab undo are implemented and real-UI verified. Several modifier-click behaviors remain. Number shortcuts now count pinned items and have Arc-style ninth-tab/Favorites settings. |
| Peek | **Working core / partial edges** | Pinned/favorite offsite links, shift-click/configured Peek behavior, promote, close, split conversion and popup handling have runtime coverage. Meeting-link and ATC edge cases need verification. |
| Split View | **Partial** | Multi-pane split, drag creation, resize, sidebar merged rows, add/close shortcuts, command actions, next-pane focus and split-unit pinning exist. Directional top/bottom splits, orientation switching and floating hidden-toolbar controls are implemented and real-UI verified. Several modifier-click behaviors remain. |
| Little Arc / mini windows | **Partial** | External links can open mini windows, Ctrl/Cmd+Alt+N is registered globally, one mini window is reused, closing or the 6-hour timeout archives its page, ATC rules bypass mini windows, normal/split promotion shortcuts exist, and Alt+O offers a Space picker. Little Arc uses the active Space profile session, promoted pages are not archived, and Cmd/Ctrl+Alt-clicking sidebar tabs opens them in Little Arc. Centered and header search-first navigation are implemented, and promoting a page can remember a custom profile per domain. Fullscreen layering and per-domain memory need end-to-end verification. |
| Air Traffic Control | **Partial** | Domain/path prefix, exact URL and URL-contains routing to Spaces exist and external links consult them. The default dropdown can choose Little Arc or Most Recent Space, and rules for removed Spaces are cleaned up. |
| Mini Player / media | **Partial** | Sidebar audio controls, media keyboard actions and runtime media tests exist; mini-player setting now defaults on. Video mini-player resizing/zoom, manual PiP, per-site controls and Meet automation are incomplete or unverified. |
| Library and downloads | **Partial** | Downloads UI, archive, history, bookmarks, reading list and workspace pages exist, and a unified Library page now combines Media, Downloads, Spaces and Archived sections. Last-used section memory and complete visual parity are missing. |
| Boosts | **Partial** | Boost infrastructure, site darkening, CSS/JS injection and management pages exist. Arc visual/editor parity and import of Arc Boosts need systematic verification. |
| Easels | **Partial** | Easel pages/capture entry points exist. Drawing/editor fidelity, gallery behavior and import are unverified. |
| Extensions | **Working core** | Chromium extension loading, popups, side panels, updating, permissions and many runtime API tests exist. Arc-specific placement/import UX remains incomplete. |
| Arc import | **Partial** | Sidebar import preserves Spaces as workspaces, pinned and unpinned tabs, nested folders, and imports top apps as real Favorites while keeping bookmark backups. History/bookmark import exists. Missing: cookies, passwords, extensions, themes, Boosts, Easels and link rules. |
| Sync/portability | **Partial** | Folder-based sync and Space export/import exist. Arc-account-like seamless multi-machine sync is out of scope initially and unproven. |
| Packaging/release | **Missing for production** | Linux development shell works. macOS arm64 builds, tests, ad-hoc-signed DMG/ZIP packaging and live smoke tests pass; Developer ID/notarization credentials, Windows installers, update channels, provenance and full release validation are not ready. |

## Verification snapshot

- TypeScript and Svelte checks pass.
- Focused unit coverage for Spaces, move-to-space, command actions, shortcuts, Arc import, Favorites, folders and settings passes.
- The inherited Electron runtime suite mostly passes on Linux. Its autofill/password files fail in this VM because encrypted OS keychain storage is unavailable; this is an environment limitation rather than evidence of a browser-regression by itself.
- Real UI validation now covers command-bar basics, visual Ctrl+Tab switching, browser undo, Little Arc search, split orientation controls, split-preserving undo and live sidebar resizing. macOS packaged smoke validation passes on arm64.

## Highest-value remaining work

1. Validate the new command-bar interactions in the running shell and fix focus/keyboard edge cases.
2. Deepen the unified Library with direct actions, section memory and Arc visual parity.
3. Verify Little Arc per-domain profile memory and fullscreen behavior end to end.
4. Complete remaining Split View modifier-click and drag-edge behavior.
5. Deepen Air Traffic Control lifecycle UX and per-profile routing behavior.
6. Finish exact pinned collapse and drag/drop section behavior.
7. Extend Arc import into cookies/passwords where safely decryptable, extensions and Boosts/Easels.
8. Produce signed macOS and Windows releases and validate them on real systems.
