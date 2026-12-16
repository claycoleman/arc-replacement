# Linux packages

Distribution packages that repackage the official AppImages from GitHub Releases, for x86_64 and aarch64. The files here are templates for the latest release without an arm64 AppImage; the release workflow fills in the version and checksums.

Outside an AppImage, Archway's own updater stays off and Settings › About says that the package manager updates it.

## AUR (`aur/`)

`archway-bin` extracts the AppImage into `/opt/archway` and links `/usr/bin/archway`.

The Release (Linux) workflow publishes it after both AppImages are on the release: it reads their SHA-256 from the release, runs `aur/render.sh` to write `PKGBUILD` and `.SRCINFO` for that version, and pushes them to `ssh://aur@aur.archlinux.org/archway-bin.git`. It is skipped until the repository secret `AUR_SSH_PRIVATE_KEY` holds the private SSH key of the AUR account that maintains the package (add the public key under My Account on the AUR). The first push creates the package.

To test the package locally on Arch Linux:

```bash
packaging/aur/render.sh X.Y.Z <x64 sha256> <arm64 sha256> <LICENSE sha256> /tmp/archway-bin
cd /tmp/archway-bin && makepkg -si
```

## Flathub (`flatpak/`)

`com.claycoleman.archway.yml` builds on the Electron base app and runs Chromium's sandbox through zypak. To test locally:

```bash
flatpak-builder --user --install --force-clean build-dir com.claycoleman.archway.yml
flatpak run com.claycoleman.archway
```

Flathub hosts the manifest in its own repository (`flathub/com.claycoleman.archway`), so the first submission is a pull request to Flathub. After that, Flathub's external data checker reads the `x-checker-data` entries and opens an update pull request for every new GitHub release. With `"automerge-flathubbot-prs": true` in the Flathub repository's `flathub.json`, those pull requests merge on their own once they build.

Before submitting to Flathub:

- Replace the placeholder screenshot in the metainfo with a real PNG of the app window.
- Verify `archway.com` with Flathub, since the app ID is `com.claycoleman.archway`.
- Decide on the agent features: inside the Flatpak sandbox Archway cannot see host commands such as `claude` or `codex`, and the built-in terminal opens a shell in the sandbox, not on the host.
