import type {
  CommandBarApi,
  ConfirmApi,
  SitePromptApi,
  FindBarApi,
  ImportApi,
  AutofillPickerApi,
  PeekApi,
  SettingsApi,
  ArchwayApi,
} from '../shared/types';

interface WindowControlsOverlay extends EventTarget {
  readonly visible: boolean;
  getTitlebarAreaRect(): DOMRect;
}

declare global {
  const __ARCHWAY_PLATFORM__: string;

  interface Window {
    archway: ArchwayApi;
    archwaySettings: SettingsApi;
    archwayCommand: CommandBarApi;
    archwayFind: FindBarApi;
    archwayPeek: PeekApi;
    archwayConfirm: ConfirmApi;
    archwaySitePrompt: SitePromptApi;
    archwayImport: ImportApi;
    archwayAutofillPicker: AutofillPickerApi;
  }

  interface Navigator {
    readonly windowControlsOverlay?: WindowControlsOverlay;
  }
}
