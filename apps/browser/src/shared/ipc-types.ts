import type {
  AgentChatImage,
  AgentChatSession,
  AgentChatSettings,
  AgentChatSnapshot,
  AgentProviderId,
  AgentRewindPreview,
  AgentSessionState,
  AgentTerminalOutput,
  AgentTerminalSize,
  AgentTerminalSnapshot,
} from './agent.js';
import type { AnchorRect, BrowserState, ChromeLayout, SidebarFooterItem } from './chrome-types.js';
import type { SidebarMenuKind } from './command-bar-types.js';
import type { DevCommandId } from './page-override-types.js';
import type { ResponsiveScanApi } from './responsive-scan.js';
import type { TabId } from './tab-types.js';
import type { VisualComparisonApi } from './visual-comparison.js';

export type UiAction =
  | { type: 'new-tab'; url?: string }
  | { type: 'open-chat-link'; url: string }
  | { type: 'activate-tab'; id: TabId; animate?: boolean }
  | { type: 'alt-open-tab'; id: TabId }
  | { type: 'open-mini-tab'; id: TabId }
  | { type: 'reset-pinned-tab'; id: TabId }
  | { type: 'reset-pin-and-open'; id: TabId }
  | { type: 'select-tab'; id: TabId; mode: 'toggle' | 'range' }
  | { type: 'resize-sidebar'; width: number }
  | { type: 'begin-sidebar-resize'; x: number }
  | { type: 'sidebar-resize-move'; x: number }
  | { type: 'sidebar-resize-end'; x: number }
  | { type: 'clear-tab-selection' }
  | { type: 'clean-tabs' }
  | { type: 'organize-tabs' }
  | { type: 'undo-organize-tabs' }
  | { type: 'rename-tab-group'; name: string; next: string }
  | { type: 'toggle-tab-group'; name: string }
  | { type: 'move-tab-to-group'; id: TabId; name: string | null }
  | { type: 'move-tab-group'; name: string; parent: string | null }
  | { type: 'reorder-tab-group'; name: string; target: string; after: boolean }
  | { type: 'open-folder-menu'; name: string }
  | { type: 'add-live-folder'; kind: import('./live-folders').LiveFolderKind; input: string }
  | { type: 'toggle-live-folder'; id: string }
  | { type: 'refresh-live-folder'; id: string }
  | { type: 'open-live-folder-menu'; id: string }
  | { type: 'open-live-item'; id: string; itemId: string }
  | { type: 'switch-space'; id: string }
  | { type: 'create-space' }
  | { type: 'import-space' }
  | { type: 'export-spaces' }
  | { type: 'open-space-menu'; id: string }
  | { type: 'open-sidebar-context-menu' }
  | { type: 'close-tab'; id: TabId }
  | { type: 'detach-tab'; id: TabId }
  | { type: 'open-favorite'; url: string }
  | { type: 'open-favorite-menu'; url: string }
  | { type: 'toggle-mute'; id: TabId }
  | { type: 'toggle-media'; id: TabId }
  | { type: 'show-tooltip'; tooltip: import('./tooltip').TooltipRequest }
  | { type: 'hide-tooltip' }
  | { type: 'show-preview'; preview: import('./previews').PreviewRequest }
  | { type: 'leave-preview' }
  | { type: 'hide-preview' }
  | { type: 'seek-media'; id: TabId; seconds: number }
  | { type: 'skip-media'; id: TabId; direction: import('./sidebar-widgets').MediaSkip }
  | { type: 'open-tab-menu'; id: TabId }
  | { type: 'move-tab'; id: TabId; toIndex: number }
  | { type: 'move-row'; id: TabId; target: TabId; after: boolean }
  | { type: 'preview-split'; id: TabId | null; side: 'left' | 'right' | 'top' | 'bottom' }
  | { type: 'split-tab'; id: TabId; side: 'left' | 'right' | 'top' | 'bottom' }
  | { type: 'split-new-tab' }
  | { type: 'split-into'; id: TabId; target: TabId }
  | { type: 'navigate'; input: string }
  | { type: 'go-home' }
  | { type: 'go-back'; newTab?: boolean }
  | { type: 'go-forward'; newTab?: boolean }
  | { type: 'reload'; duplicate?: boolean }
  | { type: 'resize-devtools'; position: number }
  | { type: 'resize-split'; index: number; x: number; y?: number }
  | { type: 'open-dev-menu' }
  | { type: 'dev-command'; id: DevCommandId }
  | { type: 'resize-device'; width: number; height: number }
  | { type: 'set-device-scale-factor'; value: number }
  | { type: 'set-titlebar-tone'; tone: 'light' | 'dark' | null }
  | { type: 'stop' }
  | { type: 'reset-zoom' }
  | { type: 'open-site-info'; anchor?: AnchorRect }
  | { type: 'set-tab-mode'; mode: import('./tab-modes').TabMode }
  | { type: 'open-blocked-popups' }
  | { type: 'toggle-bookmark' }
  | { type: 'toggle-site-dark' }
  | { type: 'open-bookmarks-menu' }
  | { type: 'toggle-bookmarks-panel' }
  | { type: 'open-bookmark'; url: string }
  | { type: 'edit-bookmark'; id: string; title: string; url: string }
  | { type: 'rename-bookmark-folder'; id: string; title: string }
  | { type: 'open-bookmarks-page' }
  | { type: 'toggle-panel' }
  | { type: 'toggle-pinned-section' }
  | { type: 'toggle-agent-panel' }
  | { type: 'set-agent-floating'; floating: boolean }
  | { type: 'move-floating-chat'; dx: number; dy: number }
  | { type: 'window-control'; control: 'close' | 'exit-full-screen' | 'minimize' | 'toggle-maximize' }
  | { type: 'open-address' }
  | { type: 'open-profile-menu' }
  | { type: 'browser-undo' }
  | { type: 'open-create-menu'; anchor: AnchorRect }
  | { type: 'open-sidebar-menu'; kind: SidebarMenuKind; anchor: AnchorRect; footer?: AnchorRect }
  | { type: 'set-sidebar-footer-items'; items: SidebarFooterItem[] }
  | { type: 'install-update' }
  | { type: 'open-extensions-menu'; anchor: AnchorRect }
  | { type: 'open-site-prompt'; anchor: AnchorRect; auto: boolean }
  | { type: 'close-site-prompt' }
  | { type: 'open-history' }
  | { type: 'toggle-translation' }
  | { type: 'open-app-menu' }
  | { type: 'open-settings' };

export const PageChannel = {
  newTabMarkColor: 'archway:new-tab-mark-color',
  tabTransition: 'archway:tab-transition',
  swipe: 'archway:page-swipe',
  pointerDown: 'archway:page-pointer-down',
  credentialSubmitted: 'archway:credential-submitted',
  credentialAccepted: 'archway:credential-accepted',
  generatePassword: 'archway:generate-password',
  savedLogins: 'archway:saved-logins',
  fillSavedLogin: 'archway:fill-saved-login',
  chooseSavedLogin: 'archway:choose-saved-login',
  pickerKey: 'archway:picker-key',
  pickerFilter: 'archway:picker-filter',
  pickerAccent: 'archway:picker-accent',
  autofillAvailable: 'archway:autofill-available',
  chooseAutofill: 'archway:choose-autofill',
  oneTimeCodeAvailable: 'archway:one-time-code-available',
  chooseOneTimeCode: 'archway:choose-one-time-code',
} as const;

export interface SubmittedCredential {
  username: string;
  password: string;
}

export const IpcChannel = {
  getState: 'archway:get-state',
  sidebarPeekHeld: 'archway:sidebar-peek-held',
  state: 'archway:state',
  setLayout: 'archway:set-layout',
  action: 'archway:action',
  agentDraft: 'archway:agent-draft',
  agentDraftUpdate: 'archway:agent-draft-update',
  agentSnapshot: 'archway:agent-snapshot',
  agentSelectDirectory: 'archway:agent-select-directory',
  agentStart: 'archway:agent-start',
  agentStop: 'archway:agent-stop',
  agentInput: 'archway:agent-input',
  agentResize: 'archway:agent-resize',
  agentOutput: 'archway:agent-output',
  agentChatSnapshot: 'archway:agent-chat-snapshot',
  agentChatSend: 'archway:agent-chat-send',
  visualComparisonGet: 'archway:visual-comparison-get',
  visualComparisonCapture: 'archway:visual-comparison-capture',
  visualComparisonClear: 'archway:visual-comparison-clear',
  visualComparisonReview: 'archway:visual-comparison-review',
  responsiveScanGet: 'archway:responsive-scan-get',
  responsiveScanRun: 'archway:responsive-scan-run',
  responsiveScanCancel: 'archway:responsive-scan-cancel',
  responsiveScanClear: 'archway:responsive-scan-clear',
  responsiveScanReview: 'archway:responsive-scan-review',
  agentChatFix: 'archway:agent-chat-fix',
  agentChatInterrupt: 'archway:agent-chat-interrupt',
  agentChatSignIn: 'archway:agent-chat-sign-in',
  agentChatSignOut: 'archway:agent-chat-sign-out',
  agentChatNew: 'archway:agent-chat-new',
  agentChatShowBackground: 'archway:agent-chat-show-background',
  agentChatDismissBackground: 'archway:agent-chat-dismiss-background',
  pagePress: 'archway:page-press',
  focusSidebar: 'archway:focus-sidebar',
  addLiveFolder: 'archway:add-live-folder',
  tabsOrganized: 'archway:tabs-organized',
  agentChatOpenBackground: 'archway:agent-chat-open-background',
  agentChatContinueBackground: 'archway:agent-chat-continue-background',
  agentChatPermission: 'archway:agent-chat-permission',
  agentChatConfigure: 'archway:agent-chat-configure',
  agentChatRewind: 'archway:agent-chat-rewind',
  agentChatOpenFile: 'archway:agent-chat-open-file',
  agentChatHistory: 'archway:agent-chat-history',
  agentChatOpen: 'archway:agent-chat-open',
  agentChatDelete: 'archway:agent-chat-delete',
  agentChatFiles: 'archway:agent-chat-files',
  agentChatProvider: 'archway:agent-chat-provider',
  agentChatCancelQueued: 'archway:agent-chat-cancel-queued',
  agentChatUpdate: 'archway:agent-chat-update',
  agentElementRemove: 'archway:agent-element-remove',
  agentElementHighlight: 'archway:agent-element-highlight',
  projectRunStart: 'archway:project-run-start',
  projectRunStop: 'archway:project-run-stop',
} as const;

export interface ArchwayApi extends VisualComparisonApi, ResponsiveScanApi {
  getState(): Promise<BrowserState>;
  sidebarPeekHeld(): Promise<boolean>;
  onState(listener: (serializedState: string) => void): () => void;
  setLayout(layout: ChromeLayout): void;
  send(action: UiAction): void;
  getAgentDraft(projectId: string, id: string): Promise<import('./agent-panel').AgentChatComposer | null>;
  updateAgentDraft(projectId: string, id: string, patch: Partial<import('./agent-panel').AgentChatComposer>): void;
  getAgentTerminal(): Promise<AgentTerminalSnapshot | null>;
  selectAgentDirectory(): Promise<AgentSessionState | null>;
  startAgentSession(size: AgentTerminalSize): Promise<AgentSessionState | null>;
  stopAgentSession(sessionId: string): Promise<void>;
  writeAgentTerminal(sessionId: string, data: string): void;
  resizeAgentTerminal(sessionId: string, size: AgentTerminalSize): void;
  onAgentOutput(listener: (output: AgentTerminalOutput) => void): () => void;
  removeAgentElement(id: string): Promise<void>;
  highlightAgentElement(id: string): Promise<boolean>;
  startProjectRun(): Promise<boolean>;
  stopProjectRun(): Promise<void>;
  getAgentChat(): Promise<AgentChatSnapshot | null>;
  sendAgentChat(
    sessionId: string | null,
    text: string,
    tabIds: TabId | TabId[] | null,
    images?: AgentChatImage[],
  ): Promise<boolean>;
  fixAgentEpisode(tabId: TabId): Promise<boolean>;
  interruptAgentChat(sessionId: string): Promise<void>;
  signInAgent(): Promise<boolean>;
  newAgentChat(): Promise<void>;
  showBackgroundAgentChat(id: string): Promise<boolean>;
  dismissBackgroundAgentChat(id: string): Promise<boolean>;
  openBackgroundAgentChatInTab(id: string): Promise<boolean>;
  continueAgentChatInProject(id: string): Promise<boolean>;
  signOutAgent(): Promise<boolean>;
  respondAgentChat(
    sessionId: string,
    requestId: string,
    allow: boolean,
    answers?: Record<string, string>,
    always?: boolean,
  ): Promise<void>;
  configureAgentChat(sessionId: string | null, settings: AgentChatSettings): Promise<void>;
  rewindAgentChat(sessionId: string, messageId: string, dryRun: boolean): Promise<AgentRewindPreview | null>;
  openAgentFile(path: string): Promise<boolean>;
  listAgentChats(): Promise<AgentChatSession[]>;
  openAgentChat(sessionId: string, fork: boolean): Promise<boolean>;
  deleteAgentChat(sessionId: string): Promise<boolean>;
  searchAgentFiles(query: string): Promise<string[]>;
  selectAgentProvider(provider: AgentProviderId): Promise<boolean>;
  cancelQueuedAgentChat(sessionId: string, messageId: string): Promise<void>;
  onAgentChat(listener: (serializedSnapshot: string) => void): () => void;
  onPagePress(listener: () => void): () => void;
  onFocusSidebar(listener: () => void): () => void;
  onAddLiveFolder(listener: (kind: import('./live-folders').LiveFolderKind | undefined) => void): () => void;
  onTabsOrganized(listener: (motion: import('./tab-organize').OrganizeMotion) => void): () => void;
}
