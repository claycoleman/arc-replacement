export type SpaceRuleMatch = 'domain' | 'exact' | 'contains';

export interface SpaceRule {
  host: string;
  path: string;
  space: string;
  match?: SpaceRuleMatch;
}

export const MAX_SPACE_RULES = 50;
const MAX_PATH = 200;
const HOST = /^[a-z0-9-]+(\.[a-z0-9-]+)*$/;

function ruleHost(value: unknown): string | null {
  if (typeof value !== 'string' || /[\s/:@?#\\%]/.test(value.trim())) return null;
  try {
    const host = new URL(`https://${value.trim()}`).hostname.replace(/\.$/, '');
    return host.length <= 253 && HOST.test(host) ? host : null;
  } catch {
    return null;
  }
}

function rulePath(value: unknown): string | null {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') return null;
  const path = value.trim().replace(/\/+$/, '');
  if (path === '') return '';
  return path.startsWith('/') && path.length <= MAX_PATH && !/[\s?#]/.test(path) ? path : null;
}

function exactTarget(url: URL): string {
  const target = `${url.pathname}${url.search}${url.hash}`;
  return target === '/' || url.search || url.hash ? target : target.replace(/\/+$/, '');
}

function exactParts(value: unknown): { host: string; path: string } | null {
  if (typeof value !== 'string' || /\s/.test(value.trim())) return null;
  const text = value.trim();
  if (text === '') return null;
  try {
    const parsed = new URL(/^[a-z][a-z\d+\-.]*:/i.test(text) ? text : `https://${text}`);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    const host = ruleHost(parsed.hostname);
    const path = exactTarget(parsed);
    return host && path.length <= MAX_PATH ? { host, path } : null;
  } catch {
    return null;
  }
}

function containsText(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const text = value.trim().toLowerCase();
  return text !== '' && text.length <= 253 && !/\s/.test(text) ? text : null;
}

function ruleKey(rule: SpaceRule): string {
  return `${rule.match ?? 'domain'}:${rule.host}${rule.path}`;
}

export function normalizeSpaceRule(value: unknown): SpaceRule | null {
  const rule = value as Partial<Record<keyof SpaceRule, unknown>> | null;
  const space = rule?.space;
  if (typeof space !== 'string' || space.length > 128) return null;
  const match = rule?.match === 'exact' || rule?.match === 'contains' ? rule.match : 'domain';
  if (match === 'contains') {
    const text = containsText(rule?.host);
    return text ? { host: text, path: '', space, match } : null;
  }
  if (match === 'exact') {
    const exact = exactParts(rule?.host);
    return exact ? { ...exact, space, match } : null;
  }
  const host = ruleHost(rule?.host),
    path = rulePath(rule?.path);
  return host && path !== null ? { host, path, space } : null;
}

export function sanitizeSpaceRules(values: readonly unknown[]): SpaceRule[] {
  const rules = new Map<string, SpaceRule>();
  for (const value of values) {
    const rule = normalizeSpaceRule(value);
    if (rule && !rules.has(ruleKey(rule))) rules.set(ruleKey(rule), rule);
    if (rules.size === MAX_SPACE_RULES) break;
  }
  return [...rules.values()];
}

function domainMatches(rule: SpaceRule, host: string, path: string): boolean {
  const hostMatches = host === rule.host || host.endsWith(`.${rule.host}`);
  const pathMatches = rule.path === '' || path === rule.path || path.startsWith(`${rule.path}/`);
  return hostMatches && pathMatches;
}

function exactMatches(rule: SpaceRule, url: URL): boolean {
  return url.hostname.toLowerCase().replace(/\.$/, '') === rule.host && exactTarget(url) === rule.path;
}

function specificity(rule: SpaceRule): [number, number, number] {
  if (rule.match === 'exact') return [Number.MAX_SAFE_INTEGER, 0, 0];
  const length = rule.host.length + rule.path.length;
  return rule.match === 'contains' ? [length, 0, 0] : [length, 1, rule.host.length];
}

export function spaceForUrl(rules: readonly SpaceRule[], url: string, spaces: readonly string[]): string | null {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
  const host = parsed.hostname.toLowerCase().replace(/\.$/, '');
  let best: SpaceRule | null = null;
  let bestRank: [number, number, number] | null = null;
  for (const rule of rules) {
    if (!spaces.includes(rule.space)) continue;
    const matches =
      rule.match === 'exact'
        ? exactMatches(rule, parsed)
        : rule.match === 'contains'
          ? url.toLowerCase().includes(rule.host)
          : domainMatches(rule, host, parsed.pathname);
    if (!matches) continue;
    const rank = specificity(rule);
    if (
      !bestRank ||
      rank[0] > bestRank[0] ||
      (rank[0] === bestRank[0] && rank[1] > bestRank[1]) ||
      (rank[0] === bestRank[0] && rank[1] === bestRank[1] && rank[2] > bestRank[2])
    ) {
      best = rule;
      bestRank = rank;
    }
  }
  return best?.space ?? null;
}
