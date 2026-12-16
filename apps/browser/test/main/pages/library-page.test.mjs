import assert from 'node:assert/strict';
import { test } from 'node:test';
import page from '../../../dist/main/pages/library-page.js';

const { renderLibrary } = page;

const media = {
  tabId: 'media-tab',
  title: 'A song',
  duration: 120,
  position: 30,
  playing: true,
  canPrevious: false,
  canNext: true,
  updatedAt: 1,
};
const download = {
  id: 'download-1',
  url: 'https://files.example/report.pdf',
  filename: 'report.pdf',
  savePath: '/tmp/report.pdf',
  state: 'completed',
  receivedBytes: 10,
  totalBytes: 10,
  startedAt: 1,
};
const archivedTab = {
  id: 'closed-1',
  url: 'https://example.com/article',
  title: 'An article',
  faviconUrl: null,
  pinnedUrl: null,
  closedAt: 1,
  history: null,
};

function source() {
  return {
    media: () => [media],
    downloads: () => [download],
    spaces: () => [{ id: 'space-1', name: 'Work <Space>', icon: null, savedAt: 1, count: 7 }],
    archived: () => [archivedTab],
  };
}

test('the library combines media, downloads, spaces and archived tabs', () => {
  const html = renderLibrary(source());
  for (const text of ['Now playing', 'Downloads', 'Browsing workspaces', 'Archived Tabs'])
    assert.ok(html.includes(text));
  assert.ok(html.includes('A song'));
  assert.ok(html.includes('report.pdf'));
  assert.ok(html.includes('Work &#60;Space&#62;'));
  assert.ok(html.includes('An article'));
  assert.ok(html.includes('archway://archive/restore?id=closed-1'));
});

test('empty library sections render a quiet empty state', () => {
  const html = renderLibrary({ media: () => [], downloads: () => [], spaces: () => [], archived: () => [] });
  assert.equal((html.match(/Nothing here yet/g) ?? []).length, 4);
});
