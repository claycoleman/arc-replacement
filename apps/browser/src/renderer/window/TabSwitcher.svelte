<script lang="ts">
  import type { TabId, TabSnapshot } from '../../shared/types';
  import { t } from '../../shared/i18n';
  import Icon from '../ui/Icon.svelte';

  const SWITCHER_MS = 1500;

  let {
    switcher,
    tabs,
  }: {
    switcher: { tabIds: TabId[]; activeTabId: TabId; at: number };
    tabs: readonly TabSnapshot[];
  } = $props();

  let visible = $state(false);
  let timer: ReturnType<typeof setTimeout> | null = null;

  const byId = $derived(new Map(tabs.map((tab) => [tab.id, tab])));
  const rows = $derived(
    switcher.tabIds.flatMap((id) => {
      const tab = byId.get(id);
      return tab ? [tab] : [];
    }),
  );

  $effect(() => {
    void switcher.at;
    visible = true;
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => (visible = false), Math.max(100, SWITCHER_MS - (Date.now() - switcher.at)));
    return () => {
      if (timer) clearTimeout(timer);
    };
  });
</script>

{#if visible && rows.length > 1}
  <div class="switcher popover-surface" role="listbox" aria-label={t('tabPanel.recentTabs')}>
    {#each rows as tab (tab.id)}
      <div
        class="tab"
        class:active={tab.id === switcher.activeTabId}
        role="option"
        aria-selected={tab.id === switcher.activeTabId}
      >
        <span class="favicon">
          {#if tab.faviconUrl}<img src={tab.faviconUrl} alt="" />{:else}<Icon name="globe" size={15} />{/if}
        </span>
        <span class="title">{tab.title}</span>
      </div>
    {/each}
  </div>
{/if}

<style>
  .switcher {
    position: absolute;
    z-index: var(--z-overlay);
    top: 68px;
    left: 50%;
    display: flex;
    max-width: min(720px, calc(100% - 48px));
    padding: 8px;
    border-radius: var(--radius-2xl);
    gap: 6px;
    transform: translateX(-50%);
    color: var(--text);
    pointer-events: none;
    animation: menu-in var(--duration-fast) var(--ease-out);
  }

  .tab {
    display: flex;
    align-items: center;
    min-width: 0;
    max-width: 170px;
    padding: 7px 10px;
    border-radius: var(--radius-xl);
    gap: 7px;
    color: var(--text-muted);
  }

  .tab.active {
    background: var(--surface-hover);
    color: var(--text);
    box-shadow: inset 0 0 0 1px var(--border);
  }

  .favicon {
    display: grid;
    flex: none;
    place-items: center;
    width: 16px;
    height: 16px;
  }

  .favicon img {
    width: 16px;
    height: 16px;
    border-radius: var(--radius-xs);
  }

  .title {
    overflow: hidden;
    font-size: var(--text-lg);
    text-overflow: ellipsis;
    white-space: nowrap;
  }
</style>
