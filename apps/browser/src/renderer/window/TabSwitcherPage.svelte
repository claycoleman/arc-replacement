<script lang="ts">
  import { onMount } from 'svelte';
  import type { BrowserState } from '../../shared/types';
  import TabSwitcher from './TabSwitcher.svelte';

  let browser = $state<BrowserState | null>(null);

  onMount(() => {
    void window.archway.getState().then((state) => (browser = state));
    return window.archway.onState((serialized) => {
      try {
        browser = JSON.parse(serialized) as BrowserState;
      } catch {
        // Ignore a partial state message; the next state push repaints the switcher.
      }
    });
  });
</script>

{#if browser?.tabSwitcher}
  <TabSwitcher switcher={browser.tabSwitcher} tabs={browser.tabs} />
{/if}

<style>
  :global(html),
  :global(body),
  :global(#app) {
    width: 100%;
    height: 100%;
    margin: 0;
    background: transparent;
    overflow: hidden;
    pointer-events: none;
  }
</style>
