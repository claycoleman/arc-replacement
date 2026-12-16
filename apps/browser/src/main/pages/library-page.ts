import { displayHost } from '../../shared/hosts.js';
import { t } from '../../shared/i18n.js';
import type { MediaInfo } from '../../shared/sidebar-widgets.js';
import { ARCHIVE_URL, DOWNLOADS_URL, LIBRARY_URL } from '../../shared/types.js';
import { WORKSPACES_URL, type WorkspaceSummary } from '../../shared/workspaces.js';
import type { DownloadEntry } from '../library/downloads.js';
import { downloadCommands, downloadStatus } from '../library/downloads.js';
import type { SavedTab } from '../tabs/persistence.js';
import { escapeHtml, fillSlot } from './html.js';
import { PAGE_CSP, htmlResponse, notFound } from './responses.js';

const LIBRARY_MARKER = '__ARCHWAY_LIBRARY_SLOT__';
const ROWS = 5;

export interface LibraryPageAssets {
  template: string;
}

export interface LibraryPageSource {
  media: () => readonly MediaInfo[];
  downloads: () => readonly DownloadEntry[];
  spaces: () => readonly WorkspaceSummary[];
  archived: () => readonly SavedTab[];
}

function row(title: string, detail: string, href?: string): string {
  const content = `<strong>${escapeHtml(title)}</strong><span>${escapeHtml(detail)}</span>`;
  return `<li>${href ? `<a href="${escapeHtml(href)}">${content}</a>` : `<div class="row">${content}</div>`}</li>`;
}

function section(title: string, count: number, rows: string, moreHref?: string): string {
  const more = moreHref ? `<a class="more" href="${moreHref}">${t('library.viewAll')}</a>` : '';
  const body = rows ? `<ol>${rows}</ol>` : `<p class="empty">${t('library.empty')}</p>`;
  return `<section><div class="section-head"><strong>${escapeHtml(title)}</strong><span>${count}</span>${more}</div>${body}</section>`;
}

export function renderLibrary({ media, downloads, spaces, archived }: LibraryPageSource): string {
  const mediaRows = media()
    .slice(0, ROWS)
    .map((item) =>
      row(
        item.title,
        item.playing ? t('library.playing') : t('library.paused'),
        `${LIBRARY_URL}media?id=${encodeURIComponent(item.tabId)}`,
      ),
    )
    .join('');
  const downloadEntries = downloads();
  const downloadRows = downloadEntries
    .slice(0, ROWS)
    .map((entry) => {
      const action = downloadCommands(entry)[0]?.[0];
      return row(
        entry.filename,
        `${downloadStatus(entry)} · ${displayHost(entry.url)}`,
        action ? `${DOWNLOADS_URL}${action}?id=${encodeURIComponent(entry.id)}` : DOWNLOADS_URL,
      );
    })
    .join('');
  const spaceEntries = spaces();
  const spaceRows = spaceEntries
    .slice(0, ROWS)
    .map((space) =>
      row(
        space.name,
        t('library.spaceCount', { count: space.count }),
        `${LIBRARY_URL}space?id=${encodeURIComponent(space.id)}`,
      ),
    )
    .join('');
  const archivedEntries = archived();
  const archivedRows = archivedEntries
    .toReversed()
    .slice(0, ROWS)
    .map((tab) =>
      row(
        tab.title || displayHost(tab.url),
        displayHost(tab.url),
        `${ARCHIVE_URL}restore?id=${encodeURIComponent(tab.id)}`,
      ),
    )
    .join('');
  return `<div class="library-grid">${[
    section(t('widgets.media'), media().length, mediaRows),
    section(t('downloadsPage.title'), downloadEntries.length, downloadRows, DOWNLOADS_URL),
    section(t('workspaces.title'), spaceEntries.length, spaceRows, WORKSPACES_URL),
    section(t('archivePage.title'), archivedEntries.length, archivedRows, ARCHIVE_URL),
  ].join('')}</div>`;
}

export function serveLibrary(url: URL, assets: LibraryPageAssets, sources: LibraryPageSource): Response {
  if (url.pathname !== '/') return notFound();
  return htmlResponse(fillSlot(assets.template, LIBRARY_MARKER, renderLibrary(sources)), PAGE_CSP);
}
