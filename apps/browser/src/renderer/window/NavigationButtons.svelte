<script lang="ts">
  import type { TabSnapshot } from '../../shared/types';
  import { t } from '../../shared/i18n';
  import IconButton from '../ui/IconButton.svelte';

  let { tab }: { tab: TabSnapshot | null } = $props();

  const send = window.archway.send;

  function historyClick(event: MouseEvent, direction: 'back' | 'forward'): void {
    send({ type: direction === 'back' ? 'go-back' : 'go-forward', newTab: event.metaKey || event.ctrlKey });
  }

  function historyAuxClick(event: MouseEvent, direction: 'back' | 'forward'): void {
    if (event.button !== 1) return;
    event.preventDefault();
    send({ type: direction === 'back' ? 'go-back' : 'go-forward', newTab: true });
  }

  function reloadClick(event: MouseEvent): void {
    send({ type: 'reload', duplicate: event.metaKey || event.ctrlKey });
  }
</script>

<IconButton
  size="lg"
  variant="surface"
  icon="nav-back"
  label={t('toolbar.back')}
  disabled={!tab?.canGoBack}
  onclick={(event) => historyClick(event, 'back')}
  onauxclick={(event) => historyAuxClick(event, 'back')}
/>
<IconButton
  size="lg"
  variant="surface"
  icon="nav-forward"
  label={t('toolbar.forward')}
  disabled={!tab?.canGoForward}
  onclick={(event) => historyClick(event, 'forward')}
  onauxclick={(event) => historyAuxClick(event, 'forward')}
/>
{#if tab?.loading}
  <IconButton
    size="lg"
    variant="surface"
    icon="close"
    label={t('toolbar.stop')}
    title={t('toolbar.stopTitle')}
    onclick={() => send({ type: 'stop' })}
  />
{:else}
  <IconButton
    size="lg"
    variant="surface"
    icon="nav-reload"
    label={t('toolbar.reload')}
    title={t('toolbar.reloadTitle')}
    onclick={reloadClick}
  />
{/if}
