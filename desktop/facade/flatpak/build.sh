#!/usr/bin/env bash
set -euo pipefail
# Input directory: electron.zip, SHASUMS256.txt, app.asar and these packaging files.
cd "$(dirname "$0")"
version="${1:?application version required}"
runtime=26.08
app_id=ru.alfaglass.facades
grep ' [*]electron-v45.4.1-linux-x64.zip$' SHASUMS256.txt | sed 's/electron-v45.4.1-linux-x64.zip/electron.zip/' | sha256sum -c -
test ! -e build
flatpak build-init --arch=x86_64 --base=org.electronjs.Electron2.BaseApp --base-version="$runtime" build "$app_id" org.freedesktop.Sdk org.freedesktop.Platform "$runtime"
mkdir -p build/files/main build/files/bin build/files/share/applications build/files/share/icons/hicolor/scalable/apps
unzip -q electron.zip -d build/files/main
install -m 644 app.asar build/files/main/resources/app.asar
install -m 755 rf-agm build/files/bin/rf-agm
install -m 644 "$app_id.desktop" build/files/share/applications/
install -m 644 "$app_id.svg" build/files/share/icons/hicolor/scalable/apps/
flatpak build-finish --command=rf-agm --socket=x11 --socket=wayland --share=ipc --device=dri --socket=cups --filesystem=xdg-run/gvfs:ro build
flatpak build-export --disable-sandbox repo build stable
flatpak build-bundle --runtime-repo=https://dl.flathub.org/repo/flathub.flatpakrepo repo "RF-AGM-${version}-x86_64.flatpak" "$app_id" stable
sha256sum "RF-AGM-${version}-x86_64.flatpak" > SHA256SUMS
