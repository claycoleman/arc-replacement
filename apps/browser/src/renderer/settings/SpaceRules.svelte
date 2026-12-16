<script lang="ts">
  import type { SettingsValues, SettingsView } from '../../shared/types';
  import { t } from '../../shared/i18n';
  import { MAX_SPACE_RULES, normalizeSpaceRule, type SpaceRule, type SpaceRuleMatch } from '../../shared/space-rules';
  import Button from '../ui/Button.svelte';
  import IconButton from '../ui/IconButton.svelte';
  import Select from '../ui/Select.svelte';
  import TextField from '../ui/TextField.svelte';

  let { view, update }: { view: SettingsView; update: (patch: Partial<SettingsValues>) => Promise<void> } = $props();

  let host = $state('');
  let path = $state('');
  let space = $state('');
  let match = $state<SpaceRuleMatch>('domain');

  const rules = $derived(view.values.spaceRules);
  const names = $derived(new Map(view.spaces.map((item) => [item.id, item.name])));
  const options = $derived(view.spaces.map((item) => ({ value: item.id, label: item.name })));
  const defaultOptions = [
    { value: 'little-arc' as const, label: t('airTraffic.defaultLittleArc') },
    { value: 'most-recent-space' as const, label: t('airTraffic.defaultRecentSpace') },
  ];
  const matchOptions = $derived([
    { value: 'domain' as const, label: t('airTraffic.domain') },
    { value: 'exact' as const, label: t('airTraffic.exact') },
    { value: 'contains' as const, label: t('airTraffic.contains') },
  ]);
  const draft = $derived(normalizeSpaceRule({ host, path: match === 'domain' ? path : '', space, match }));
  const invalid = $derived((host !== '' || path !== '') && !draft);

  function add(): void {
    if (!draft || rules.length >= MAX_SPACE_RULES) return;
    void update({
      spaceRules: [
        ...rules.filter(
          (rule) =>
            (rule.match ?? 'domain') !== (draft.match ?? 'domain') ||
            rule.host !== draft.host ||
            rule.path !== draft.path,
        ),
        draft,
      ],
    });
    host = '';
    path = '';
    match = 'domain';
  }

  function target(rule: SpaceRule): string {
    return rule.match === 'contains' ? rule.host : `${rule.host}${rule.path}`;
  }

  function matchLabel(rule: SpaceRule): string {
    if (rule.match === 'exact') return t('airTraffic.exact');
    if (rule.match === 'contains') return t('airTraffic.contains');
    return t('airTraffic.domain');
  }

  function remove(index: number): void {
    void update({ spaceRules: rules.filter((_, position) => position !== index) });
  }
</script>

<h2>{t('airTraffic.title')}</h2>

<div class="rule default-rule">
  <span class="hint">{t('airTraffic.defaultRule')}</span>
  <Select
    options={defaultOptions}
    value={view.values.externalLinkDefault}
    controlled
    onchange={(value) => void update({ externalLinkDefault: value })}
    aria-label={t('airTraffic.defaultRule')}
  />
</div>

{#each rules as rule, index ((rule.match ?? 'domain') + rule.host + rule.path)}
  <div class="rule">
    <span class="target">{target(rule)}</span>
    <span class="hint">
      {matchLabel(rule)} → {names.get(rule.space) ?? t('airTraffic.missingSpace')}
    </span>
    <IconButton
      icon="close"
      tone="muted"
      label={t('airTraffic.remove', { host: target(rule) })}
      onclick={() => remove(index)}
    />
  </div>
{/each}

<form
  class="rule"
  onsubmit={(event) => {
    event.preventDefault();
    add();
  }}
>
  <Select options={matchOptions} bind:value={match} aria-label={t('airTraffic.match')} />
  <TextField
    class="host"
    bind:value={host}
    spellcheck="false"
    autocomplete="off"
    placeholder={match === 'exact'
      ? t('airTraffic.exactPlaceholder')
      : match === 'contains'
        ? t('airTraffic.containsPlaceholder')
        : t('airTraffic.host')}
    aria-label={t('airTraffic.host')}
    {invalid}
  />
  {#if match === 'domain'}
    <TextField
      class="path"
      bind:value={path}
      spellcheck="false"
      autocomplete="off"
      placeholder="/org"
      aria-label={t('airTraffic.path')}
      {invalid}
    />
  {/if}
  <Select {options} bind:value={space} aria-label={t('airTraffic.space')} />
  <Button variant="tonal" icon="plus" type="submit" disabled={!draft}>{t('airTraffic.add')}</Button>
</form>
{#if invalid}<p class="hint error" role="alert">{t('airTraffic.invalid')}</p>{/if}

<style>
  .rule {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-top: 8px;
    padding: 10px 12px;
    border-radius: var(--radius-xl);
    background: var(--surface);
  }

  .target {
    flex: none;
    font-weight: var(--weight-medium);
  }

  .rule > :global(.host) {
    flex: 2;
  }

  .rule > :global(.path) {
    flex: 1;
  }

  .rule > .hint {
    flex: 1;
  }
</style>
