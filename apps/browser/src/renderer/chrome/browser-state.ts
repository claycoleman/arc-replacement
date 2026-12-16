import type { BrowserState } from '../../shared/types';

export function onBrowserState(listener: (next: BrowserState) => void): () => void {
  void window.archway.getState().then(listener);
  return window.archway.onState((serialized) => listener(JSON.parse(serialized) as BrowserState));
}
