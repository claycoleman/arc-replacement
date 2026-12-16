import { BaseWindow, type WebContentsView } from 'electron';
import { PEEK_HEADER } from '../../shared/link-peek.js';
import type { PeekColors } from '../../shared/types.js';
import { IS_MAC } from '../platform.js';
import { LinkPeek, type PeekedPage, type WindowOpener } from './link-peek.js';
import { themeNativeTitleBar } from './native-title-bar.js';

const WIDTH = 480;
const HEIGHT = 680;
const AUTO_ARCHIVE_MS = 6 * 60 * 60 * 1000;

export interface MiniWindowHost {
  page: string;
  icon: string;
  colors: () => PeekColors;
  createPageView: () => WebContentsView;
  createOverlay: () => WebContentsView;
  upgradeHttp: (url: string) => string | null;
  resolveInput?: (input: string) => string;
  onPromote: (page: PeekedPage, split?: boolean, chooseSpace?: boolean) => WindowOpener;
  onArchive: (page: { url: string; title: string }) => void;
}

let activeMini: { window: BaseWindow; peek: LinkPeek } | null = null;
let archiveTimer: NodeJS.Timeout | null = null;

function scheduleArchive(window: BaseWindow): void {
  if (archiveTimer) clearTimeout(archiveTimer);
  archiveTimer = setTimeout(() => {
    if (!window.isDestroyed()) window.close();
  }, AUTO_ARCHIVE_MS);
}

export function openMiniWindow(url: string, host: MiniWindowHost): void {
  const active = activeMini;
  if (active && !active.window.isDestroyed()) {
    active.window.focus();
    active.peek.open(url, false, { tabId: null, url });
    scheduleArchive(active.window);
    return;
  }
  let promoted = false;
  const window = new BaseWindow({
    width: WIDTH,
    height: HEIGHT,
    minWidth: 320,
    minHeight: 400,
    title: 'Archway',
    icon: host.icon,
    ...(IS_MAC && { titleBarStyle: 'hidden', trafficLightPosition: { x: 14, y: (PEEK_HEADER - 14) / 2 } }),
  });
  themeNativeTitleBar(window);
  if (IS_MAC) {
    window.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
    window.setAlwaysOnTop(true, 'floating');
  } else {
    window.setMenuBarVisibility(false);
  }
  // Opened from another app, the window must be key, or activation raises the last main window over it.
  window.focus();
  const mini = { window, peek: undefined as unknown as LinkPeek };
  const peek = new LinkPeek({
    window,
    page: host.page,
    docked: true,
    colors: host.colors,
    area: () => {
      const { width, height } = window.getContentBounds();
      return { x: 0, y: 0, width, height };
    },
    createOverlay: host.createOverlay,
    createPageView: () => {
      const view = host.createPageView();
      view.webContents.on('before-input-event', (event, input) => {
        const modifier = process.platform === 'darwin' ? input.meta : input.control;
        if (window.isDestroyed() || input.type !== 'keyDown' || !modifier || input.key.toLowerCase() !== 'w') return;
        event.preventDefault();
        window.close();
      });
      return view;
    },
    upgradeHttp: host.upgradeHttp,
    resolveInput: host.resolveInput,
    onPromote: (page, _split, chooseSpace) => {
      promoted = true;
      const openWindow = host.onPromote(page, false, chooseSpace);
      window.close();
      return openWindow;
    },
    onClosed: () => {
      if (!window.isDestroyed()) window.close();
    },
  });
  window.on('resize', () => peek.relayout());
  window.once('close', () => {
    const page = peek.snapshot();
    if (page && !promoted) host.onArchive(page);
  });
  window.once('closed', () => {
    if (archiveTimer) clearTimeout(archiveTimer);
    archiveTimer = null;
    if (activeMini?.window === window) activeMini = null;
    peek.close();
  });
  mini.peek = peek;
  activeMini = mini;
  peek.open(url, false, { tabId: null, url });
  scheduleArchive(window);
}
