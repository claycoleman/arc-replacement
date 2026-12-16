import {
  AUTO_RELOAD_SECONDS,
  NETWORK_PRESETS,
  USER_AGENT_PRESETS,
  type AddressSuggestion,
  type AutoReloadSeconds,
  type DevCommandId,
  type PageOverrides,
} from '../../shared/types.js';
import { NETWORK_CONDITIONS, NO_OVERRIDES, USER_AGENTS } from './page-overrides.js';
import { getLocale, t } from '../../shared/i18n.js';

const DEV_COMMAND_PREFIX = '>';
const ACTION_COMMAND_PREFIX = '/';
const ACTION_COMMAND_IDS = new Set([
  'pin-tab',
  'collapse-pinned',
  'expand-pinned',
  'reset-tab',
  'edit-pinned-url',
  'replace-pinned-url',
  'favorite-tab',
  'duplicate-tab',
  'split-view',
  'split-right',
  'split-left',
  'split-top',
  'split-bottom',
  'toggle-split-orientation',
  'close-split-view',
  'open-library',
  'view-archive',
  'clear-archive',
  'clean-tabs',
  'reopen-closed-tab',
  'new-blank-window',
  'new-space',
  'manage-spaces',
  'open-link-preferences',
  'new-folder',
  'open-settings',
  'toggle-sidebar',
  'copy-address',
  'copy-markdown',
]);

interface DevCommand {
  id: DevCommandId;
  title: string;
  shortcut?: string;
  keywords: string;
}

function autoReloadLabel(seconds: AutoReloadSeconds): string {
  return seconds < 60
    ? t('devCommands.intervalSeconds', { seconds })
    : t('devCommands.intervalMinutes', { minutes: seconds / 60 });
}

export function devCommands(): readonly DevCommand[] {
  return [
    { id: 'pin-tab', title: 'Pin or unpin this tab', shortcut: '⌘D', keywords: 'pin pinned current tab' },
    { id: 'collapse-pinned', title: 'Collapse pinned tabs', keywords: 'collapse pinned section tabs' },
    { id: 'expand-pinned', title: 'Expand pinned tabs', keywords: 'expand pinned section tabs' },
    { id: 'reset-tab', title: 'Reset this pinned tab', keywords: 'reset pinned tab original home url slash' },
    { id: 'edit-pinned-url', title: 'Edit pinned tab URL', keywords: 'edit change pinned tab url home' },
    {
      id: 'replace-pinned-url',
      title: 'Replace pinned URL with current page',
      keywords: 'replace pinned tab url current page home',
    },
    { id: 'favorite-tab', title: 'Move this tab to Favorites', keywords: 'favorite favourites top tab move' },
    { id: 'duplicate-tab', title: 'Duplicate this tab', keywords: 'duplicate copy tab' },
    { id: 'split-view', title: 'Add Split View', shortcut: '⌃⇧=', keywords: 'split view right pane new tab' },
    { id: 'split-right', title: 'Add Right Split', keywords: 'add right split view pane' },
    { id: 'split-left', title: 'Add Left Split', keywords: 'add left split view pane' },
    { id: 'split-top', title: 'Add Top Split', keywords: 'add top bottom horizontal split view pane' },
    { id: 'split-bottom', title: 'Add Bottom Split', keywords: 'add bottom top horizontal split view pane' },
    {
      id: 'toggle-split-orientation',
      title: 'Switch Split Direction',
      keywords: 'split controls direction side side top bottom vertical horizontal',
    },
    { id: 'close-split-view', title: 'Close Split View', shortcut: '⌃⇧-', keywords: 'close split view separate pane' },
    { id: 'open-library', title: 'Open Library', keywords: 'open library media downloads spaces archived tabs' },
    { id: 'view-archive', title: 'View Archive', keywords: 'archive archived closed tabs library' },
    { id: 'clear-archive', title: 'Clear Archive', keywords: 'clear delete archive archived closed tabs' },
    {
      id: 'clean-tabs',
      title: 'Clear today’s tabs',
      shortcut: '⇧⌘K',
      keywords: 'clear clean close today unpinned tabs',
    },
    {
      id: 'reopen-closed-tab',
      title: 'Reopen closed tab',
      shortcut: '⇧⌘T',
      keywords: 'reopen restore closed tab archive',
    },
    { id: 'new-blank-window', title: 'New blank window', keywords: 'new blank separate window tabs not shared' },
    { id: 'new-space', title: 'New Space', keywords: 'new create space profile' },
    { id: 'manage-spaces', title: 'Manage Spaces', keywords: 'manage edit reorder spaces workspaces library' },
    {
      id: 'open-link-preferences',
      title: 'Open Link Preferences',
      keywords: 'open link preferences air traffic control routing settings',
    },
    { id: 'new-folder', title: 'New Folder', keywords: 'new create folder group pinned tabs' },
    { id: 'open-settings', title: 'Open Settings', shortcut: '⌘,', keywords: 'settings preferences' },
    {
      id: 'toggle-sidebar',
      title: 'Hide or show the sidebar',
      shortcut: '⌘S',
      keywords: 'hide show toggle sidebar panel',
    },
    {
      id: 'hard-reload',
      title: t('devCommands.hardReload'),
      shortcut: '⇧⌘R',
      keywords: t('devCommands.hardReloadKeywords'),
    },
    { id: 'toggle-cache', title: t('devCommands.toggleCache'), keywords: t('devCommands.toggleCacheKeywords') },
    ...AUTO_RELOAD_SECONDS.map((seconds): DevCommand => ({
      id: `auto-reload-${seconds}`,
      title: t('devCommands.autoReload', { interval: autoReloadLabel(seconds) }),
      keywords: t('devCommands.autoReloadKeywords'),
    })),
    { id: 'auto-reload-off', title: t('devCommands.autoReloadOff'), keywords: t('devCommands.autoReloadOffKeywords') },
    ...NETWORK_PRESETS.map((preset): DevCommand => ({
      id: `network-${preset}`,
      title: t('devCommands.network', { label: NETWORK_CONDITIONS[preset].label }),
      keywords: t('devCommands.networkKeywords'),
    })),
    { id: 'network-online', title: t('devCommands.networkOnline'), keywords: t('devCommands.networkOnlineKeywords') },
    {
      id: 'color-scheme-dark',
      title: t('devCommands.colorSchemeDark'),
      keywords: t('devCommands.colorSchemeDarkKeywords'),
    },
    {
      id: 'color-scheme-light',
      title: t('devCommands.colorSchemeLight'),
      keywords: t('devCommands.colorSchemeLightKeywords'),
    },
    {
      id: 'color-scheme-auto',
      title: t('devCommands.colorSchemeAuto'),
      keywords: t('devCommands.colorSchemeAutoKeywords'),
    },
    {
      id: 'toggle-reduced-motion',
      title: t('devCommands.toggleReducedMotion'),
      keywords: t('devCommands.toggleReducedMotionKeywords'),
    },
    {
      id: 'toggle-print-media',
      title: t('devCommands.togglePrintMedia'),
      keywords: t('devCommands.togglePrintMediaKeywords'),
    },
    ...USER_AGENT_PRESETS.map((preset): DevCommand => ({
      id: `user-agent-${preset}`,
      title: t('devCommands.userAgent', { label: USER_AGENTS[preset].label }),
      keywords: t('devCommands.userAgentKeywords'),
    })),
    {
      id: 'user-agent-default',
      title: t('devCommands.userAgentDefault'),
      keywords: t('devCommands.userAgentDefaultKeywords'),
    },
    {
      id: 'developer-window',
      title: t('devCommands.developerWindow'),
      keywords: t('devCommands.developerWindowKeywords'),
    },
    {
      id: 'toggle-request-rules',
      title: t('devCommands.toggleRequestRules'),
      keywords: t('devCommands.toggleRequestRulesKeywords'),
    },
    {
      id: 'edit-request-rules',
      title: t('devCommands.editRequestRules'),
      keywords: t('devCommands.editRequestRulesKeywords'),
    },
    {
      id: 'reset-overrides',
      title: t('devCommands.resetOverrides'),
      keywords: t('devCommands.resetOverridesKeywords'),
    },
    {
      id: 'devtools',
      title: t('devCommands.devtools'),
      shortcut: '⌥⌘I',
      keywords: t('devCommands.devtoolsKeywords'),
    },
    {
      id: 'pick-element',
      title: t('devCommands.pickElement'),
      shortcut: '⌥⌘P',
      keywords: t('devCommands.pickElementKeywords'),
    },
    {
      id: 'view-source',
      title: t('devCommands.viewSource'),
      shortcut: '⌥⌘U',
      keywords: t('devCommands.viewSourceKeywords'),
    },
    { id: 'device', title: t('devCommands.device'), shortcut: '⌥⌘M', keywords: t('devCommands.deviceKeywords') },
    { id: 'responsive', title: t('devCommands.responsive'), keywords: t('devCommands.responsiveKeywords') },
    {
      id: 'rotate-device',
      title: t('devCommands.rotateDevice'),
      shortcut: '⇧⌥⌘M',
      keywords: t('devCommands.rotateDeviceKeywords'),
    },
    { id: 'screenshot', title: t('devCommands.screenshot'), keywords: t('devCommands.screenshotKeywords') },
    {
      id: 'full-page-screenshot',
      title: t('devCommands.fullPageScreenshot'),
      shortcut: '⌥⌘S',
      keywords: t('devCommands.fullPageScreenshotKeywords'),
    },
    {
      id: 'capture-area',
      title: t('devCommands.captureArea'),
      shortcut: '⇧⌘X',
      keywords: t('devCommands.captureAreaKeywords'),
    },
    { id: 'copy-address', title: t('devCommands.copyAddress'), keywords: t('devCommands.copyAddressKeywords') },
    { id: 'copy-markdown', title: t('devCommands.copyMarkdown'), keywords: t('devCommands.copyMarkdownKeywords') },
    { id: 'copy-curl', title: t('devCommands.copyCurl'), keywords: t('devCommands.copyCurlKeywords') },
    { id: 'clear-cache', title: t('devCommands.clearCache'), keywords: t('devCommands.clearCacheKeywords') },
    { id: 'clear-site-data', title: t('devCommands.clearSiteData'), keywords: t('devCommands.clearSiteDataKeywords') },
  ];
}

function browserActionScore(input: string, title: string, keywords: string, locale: string): number {
  const term = input.trim().toLocaleLowerCase(locale);
  const name = title.toLocaleLowerCase(locale);
  const words = name.split(/\s+/);
  const keys = keywords.toLocaleLowerCase(locale);
  if (!term) return 0;
  let score = name === term ? 100 : name.startsWith(term) ? 60 : name.includes(term) ? 25 : 0;
  for (const part of term.split(/\s+/).filter(Boolean)) {
    if (words.some((word) => word.startsWith(part))) score += 12;
    else if (name.includes(part)) score += 8;
    else if (keys.includes(part)) score += 1;
  }
  return score;
}

export function matchBrowserActions(input: string): AddressSuggestion[] {
  const terms = input.trim().toLocaleLowerCase(getLocale()).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return devCommands()
    .filter((command) => {
      if (!ACTION_COMMAND_IDS.has(command.id)) return false;
      const text = `${command.title} ${command.keywords}`.toLocaleLowerCase(getLocale());
      return terms.every((term) => text.includes(term));
    })
    .map((command, index) => ({
      command,
      index,
      score: browserActionScore(input, command.title, command.keywords, getLocale()),
    }))
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map(({ command }) => ({
      kind: 'command' as const,
      title: command.title,
      url: `${ACTION_COMMAND_PREFIX}${command.id}`,
      commandId: command.id,
      ...(command.shortcut ? { hint: command.shortcut } : {}),
    }));
}

export function isDevCommandInput(input: string): boolean {
  const trimmed = input.trimStart();
  return trimmed.startsWith(DEV_COMMAND_PREFIX) || trimmed.startsWith(ACTION_COMMAND_PREFIX);
}

export function autoReloadSeconds(id: DevCommandId): AutoReloadSeconds | null {
  return AUTO_RELOAD_SECONDS.find((seconds) => id === `auto-reload-${seconds}`) ?? null;
}

export function overridePatch(id: DevCommandId, current: PageOverrides): Partial<PageOverrides> | null {
  const network = NETWORK_PRESETS.find((preset) => id === `network-${preset}`);
  if (network) return { network };
  const userAgent = USER_AGENT_PRESETS.find((preset) => id === `user-agent-${preset}`);
  if (userAgent) return { userAgent };
  switch (id) {
    case 'toggle-cache':
      return { cacheDisabled: !current.cacheDisabled };
    case 'network-online':
      return { network: null };
    case 'color-scheme-dark':
      return { colorScheme: 'dark' };
    case 'color-scheme-light':
      return { colorScheme: 'light' };
    case 'color-scheme-auto':
      return { colorScheme: null };
    case 'toggle-reduced-motion':
      return { reducedMotion: !current.reducedMotion };
    case 'toggle-print-media':
      return { printMedia: !current.printMedia };
    case 'user-agent-default':
      return { userAgent: null };
    case 'toggle-request-rules':
      return { requestRules: !current.requestRules };
    case 'reset-overrides':
      return NO_OVERRIDES;
    default:
      return null;
  }
}

export function isDevCommandId(value: unknown): value is DevCommandId {
  return devCommands().some((command) => command.id === value);
}

export function matchDevCommands(input: string): AddressSuggestion[] {
  const terms = input
    .trimStart()
    .slice(DEV_COMMAND_PREFIX.length)
    .toLocaleLowerCase(getLocale())
    .split(/\s+/)
    .filter(Boolean);
  const actionsOnly = input.trimStart().startsWith(ACTION_COMMAND_PREFIX);
  return devCommands()
    .filter((command) => {
      if (actionsOnly && !ACTION_COMMAND_IDS.has(command.id)) return false;
      const text = `${command.title} ${command.keywords}`.toLocaleLowerCase(getLocale());
      return terms.every((term) => text.includes(term));
    })
    .map((command) => ({
      kind: 'command',
      title: command.title,
      url: `${DEV_COMMAND_PREFIX}${command.id}`,
      commandId: command.id,
      ...(command.shortcut ? { hint: command.shortcut } : {}),
    }));
}
