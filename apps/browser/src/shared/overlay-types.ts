import type { AnchorRect } from './chrome-types.js';
import type { PeekFrame } from './link-peek.js';
export interface ConfirmRequest {
  icon: 'extensions' | 'trash' | 'close' | 'folder';
  image?: string;
  title: string;
  message?: string;
  items: string[];
  confirmLabel: string;
  cancelLabel: string;
  danger?: boolean;
  // Adds an "always" button and makes Enter confirm instead of cancel.
  alwaysLabel?: string;
}

export type ConfirmAnswer = boolean | 'always';

export interface ConfirmOpen extends ConfirmRequest {
  accent: string;
  tint: string | null;
}

export const ConfirmChannel = {
  open: 'archway-confirm:open',
  answer: 'archway-confirm:answer',
} as const;

export interface ConfirmApi {
  onOpen(listener: (open: ConfirmOpen) => void): () => void;
  answer(answer: ConfirmAnswer): void;
}

export interface PickerItem {
  id: string;
  title: string;
  detail?: string;
  icon?: 'card' | 'home' | 'key';
  muted?: boolean;
}

export interface PickerRequest {
  title: string;
  items: PickerItem[];
  emptyLabel?: string;
  manageLabel?: string;
  // Starting text for lists that narrow as the user types.
  filter?: string;
  // The card takes keyboard focus and handles keys itself instead of the page forwarding them.
  focus?: boolean;
}

export interface AutofillPickerOpen extends PickerRequest {
  token: number;
  accent: string;
  tint: string | null;
}

export type PickerKey = 'ArrowUp' | 'ArrowDown' | 'Enter' | 'Escape';

export const AutofillPickerChannel = {
  open: 'archway-autofill-picker:open',
  key: 'archway-autofill-picker:key',
  filter: 'archway-autofill-picker:filter',
  size: 'archway-autofill-picker:size',
  answer: 'archway-autofill-picker:answer',
  manage: 'archway-autofill-picker:manage',
} as const;

export interface AutofillPickerApi {
  onOpen(listener: (open: AutofillPickerOpen) => void): () => void;
  onKey(listener: (key: PickerKey) => void): () => void;
  onFilter(listener: (text: string) => void): () => void;
  size(token: number, width: number, height: number): void;
  answer(token: number, id: string | null): void;
  manage(token: number): void;
}

export interface BrowserImportResult {
  bookmarks: number;
  visits: number;
  workspaces: number;
  error: string | null;
}

export const ImportChannel = {
  open: 'archway-import:open',
  run: 'archway-import:run',
  close: 'archway-import:close',
  area: 'archway-import:area',
} as const;

export interface ImportApi {
  onOpen(listener: (browsers: string[]) => void): () => void;
  onArea(listener: (area: AnchorRect) => void): () => void;
  run(name: string): Promise<BrowserImportResult>;
  close(): void;
}

export interface FindResult {
  active: number;
  matches: number;
}

export type FindBarAction = { type: 'find'; text: string; forward: boolean; next: boolean } | { type: 'close' };

export const FindBarChannel = {
  open: 'archway-find:open',
  result: 'archway-find:result',
  action: 'archway-find:action',
} as const;

export interface FindBarApi {
  onOpen(listener: (tint: string | null) => void): () => void;
  onResult(listener: (result: FindResult) => void): () => void;
  send(action: FindBarAction): void;
}

export const PeekChannel = {
  update: 'archway-peek:update',
  action: 'archway-peek:action',
  frame: 'archway-peek:frame',
} as const;

export interface PeekColors {
  accent: string;
  tint: string | null;
}

export interface PeekState extends PeekColors {
  title: string;
  url: string;
  loading: boolean;
  canGoBack: boolean;
  canGoForward: boolean;
  canSplit: boolean;
  closing: boolean;
}

export type PeekAction =
  | 'back'
  | 'forward'
  | 'reload'
  | 'split'
  | 'promote'
  | 'close'
  | 'opened'
  | 'closed'
  | { type: 'navigate'; input: string };

export interface PeekApi {
  onUpdate(listener: (state: PeekState) => void): () => void;
  send(action: PeekAction): void;
  setFrame(frame: PeekFrame): void;
}

export type SitePromptIcon =
  | 'check'
  | 'clock'
  | 'block'
  | 'close'
  | 'external'
  | 'shield'
  | 'camera'
  | 'microphone'
  | 'globe'
  | 'bell'
  | 'warning'
  | 'key'
  | 'profile'
  | 'back'
  | 'forward'
  | 'plus'
  | 'trash'
  | 'sparkle'
  | 'extensions';

interface SitePromptAction {
  id: string;
  label: string;
  icon: SitePromptIcon;
}

export interface SitePromptRequest {
  title: string;
  detail?: string;
  badge: SitePromptIcon[];
  actions: SitePromptAction[];
  // Closing the bubble answers with this action instead of leaving the request waiting behind its chip.
  dismissAs?: string;
  keepOnNavigation?: boolean;
  userStarted?: boolean;
  siteSettings?: boolean;
}

export interface SitePromptBadge {
  id: number;
  icons: SitePromptIcon[];
  open: boolean;
}

export interface SitePromptOpen extends SitePromptRequest {
  anchor: AnchorRect;
  favicon: string | null;
  tint: string | null;
  settingsLabel: string | null;
}

export const SitePromptChannel = {
  open: 'archway-site-prompt:open',
  answer: 'archway-site-prompt:answer',
  dismiss: 'archway-site-prompt:dismiss',
  settings: 'archway-site-prompt:settings',
  menu: 'archway-site-prompt:menu',
  pick: 'archway-site-prompt:pick',
} as const;

export interface CardMenuRow {
  id: number;
  label: string;
  type: 'normal' | 'checkbox' | 'radio' | 'separator' | 'submenu';
  enabled: boolean;
  checked?: boolean;
  items?: CardMenuRow[];
}

export interface CardMenuOpen {
  anchor: AnchorRect;
  tint: string | null;
  items: CardMenuRow[];
}

export interface SitePromptApi {
  onOpen(listener: (open: SitePromptOpen) => void): () => void;
  onMenu(listener: (open: CardMenuOpen) => void): () => void;
  pick(id: number): void;
  answer(action: string): void;
  dismiss(): void;
  openSettings(): void;
}
