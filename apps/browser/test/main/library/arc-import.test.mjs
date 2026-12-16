import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import bookmarks from '../../../dist/main/library/bookmarks.js';
import browserImport from '../../../dist/main/library/browser-import.js';
import favorites from '../../../dist/main/library/favorites.js';
import workspaces from '../../../dist/main/library/workspaces.js';
import i18n from '../../../dist/shared/i18n.js';

i18n.setLocale('tr');

const { BookmarkStore } = bookmarks;
const { WorkspaceStore } = workspaces;
const { FavoriteStore } = favorites;
const {
  arcSidebarSources,
  importArcSidebar,
  importBookmarkFile,
  importErrorMessage,
  importPlace,
  isArcSidebar,
  parseArcLinkRouting,
  parseArcSidebar,
} = browserImport;

const tab = (id, parentID, savedURL, title = null, savedTitle = '') => ({
  id,
  parentID,
  childrenIds: [],
  title,
  data: { tab: { savedURL, savedTitle } },
});
const list = (id, parentID, title, childrenIds) => ({ id, parentID, childrenIds, title, data: { list: {} } });
const container = (id, childrenIds) => ({ id, parentID: null, childrenIds, title: null, data: { itemContainer: {} } });

const flat = (objects) => objects.flatMap((object) => [object.id, object]);

function sidebar() {
  const items = [
    container('pin-work', ['docs', 'f-1', 'split']),
    tab('docs', 'pin-work', 'https://docs.example.com/', 'Belgeler'),
    list('f-1', 'pin-work', 'Projeler', ['gh', 'f-2']),
    tab('gh', 'f-1', 'https://github.com/', null, 'GitHub'),
    list('f-2', 'f-1', '', ['deep']),
    tab('deep', 'f-2', 'https://deep.example.com/'),
    { id: 'split', parentID: 'pin-work', childrenIds: ['left', 'right'], title: null, data: { splitView: {} } },
    tab('left', 'split', 'https://left.example.com/'),
    tab('right', 'split', 'https://docs.example.com/'),
    container('unpin-work', ['today']),
    tab('today', 'unpin-work', 'https://today.example.com/'),
    container('pin-home', ['mail', 'local', 'docs-again']),
    tab('docs-again', 'pin-home', 'https://docs.example.com/', 'Belgeler'),
    tab('mail', 'pin-home', 'https://mail.example.com/'),
    tab('local', 'pin-home', 'arc://extensions'),
    container('top', ['fav']),
    tab('fav', 'top', 'https://fav.example.com/', 'Favori'),
  ];
  const spaces = [
    {
      id: 's-1',
      title: 'İş',
      profile: { custom: { _0: { directoryBasename: 'Profile 1' } } },
      customInfo: {
        iconType: { emoji_v2: '💼', emoji: 128188 },
        windowTheme: {
          background: {
            single: {
              _0: {
                style: {
                  color: {
                    _0: {
                      blendedGradient: {
                        _0: {
                          baseColors: [
                            { red: 1, green: 0, blue: 0, alpha: 1 },
                            { red: 0, green: 0.5, blue: 1, alpha: 1 },
                          ],
                          modifiers: { noiseFactor: 0.4 },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
      newContainerIDs: [{ unpinned: {} }, 'unpin-work', { pinned: {} }, 'pin-work'],
    },
    { id: 's-2', containerIDs: ['unpinned', 'missing', 'pinned', 'pin-home'] },
  ];
  return {
    sidebar: {
      containers: [
        { littleBrowser: {} },
        { items: flat([container('little', ['l']), tab('l', 'little', 'https://little.example.com/')]), spaces: [] },
        { global: {} },
        { items: flat(items), spaces: flat(spaces), topAppsContainerIDs: [{ default: {} }, 'top'] },
      ],
    },
  };
}

test('Arc spaces, nested folders and Favorites become bookmark folders; unpinned tabs are not bookmarked', () => {
  const parsed = parseArcSidebar(sidebar());
  assert.deepEqual(
    parsed.folders.map((folder) => folder.path),
    [['İş'], ['İş', 'Projeler'], ['İş', 'Projeler', 'Yeni klasör'], ['Alan 1'], ['Arc Favorileri']],
  );
  assert.deepEqual(
    parsed.bookmarks.map(({ title, url, folderPath }) => [title, url, folderPath]),
    [
      ['Belgeler', 'https://docs.example.com/', ['İş']],
      ['GitHub', 'https://github.com/', ['İş', 'Projeler']],
      ['', 'https://deep.example.com/', ['İş', 'Projeler', 'Yeni klasör']],
      ['', 'https://left.example.com/', ['İş']],
      ['', 'https://mail.example.com/', ['Alan 1']],
      ['Favori', 'https://fav.example.com/', ['Arc Favorileri']],
    ],
  );
  assert.equal(parsed.skipped, 3);
});

test('each Arc space becomes a workspace of its pinned and unpinned tabs, repeated across spaces but not within one', () => {
  const { spaces } = parseArcSidebar(sidebar());
  assert.equal(spaces[0].icon, '💼');
  assert.equal(spaces[0].profile, 'Profile 1');
  assert.deepEqual(spaces[0].theme, {
    colors: ['#ff0000', '#0080ff'],
    intensity: 50,
    texture: 'grain',
    textureStrength: 40,
  });
  assert.deepEqual(
    spaces.map(({ name, tabs }) => [name, tabs.map(({ url, group, pinned }) => [url, group, pinned])]),
    [
      [
        'İş',
        [
          ['https://docs.example.com/', null, true],
          ['https://github.com/', 'Projeler', true],
          ['https://deep.example.com/', 'Projeler', true],
          ['https://left.example.com/', null, true],
          ['https://today.example.com/', null, false],
        ],
      ],
      [
        'Alan 1',
        [
          ['https://mail.example.com/', null, true],
          ['https://docs.example.com/', null, true],
        ],
      ],
    ],
  );
});

test('importing the sidebar saves workspace tabs once per space name', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'archway-arc-'));
  try {
    const file = path.join(dir, 'StorableSidebar.json');
    fs.writeFileSync(file, JSON.stringify(sidebar()));
    const store = new BookmarkStore(path.join(dir, 'profile'));
    const spaces = new WorkspaceStore(path.join(dir, 'profile'));
    assert.equal((await importArcSidebar(store, file, spaces)).workspaces, 2);
    assert.deepEqual(
      spaces.list().map(({ name, count }) => [name, count]),
      [
        ['Alan 1', 2],
        ['İş', 5],
      ],
    );
    const opened = spaces.open(spaces.list().find(({ name }) => name === 'İş').id);
    assert.equal(opened.tabs.filter((tab) => tab.pinnedUrl === tab.url).length, 4);
    assert.equal(opened.tabs.filter((tab) => tab.pinnedUrl === null).length, 1);
    assert.match(spaces.profile(spaces.list().find(({ name }) => name === 'İş').id) ?? '', /^[0-9a-f-]{36}$/);
    assert.equal(spaces.profile(spaces.list().find(({ name }) => name === 'Alan 1').id), null);
    assert.deepEqual(spaces.spaces().find(({ name }) => name === 'İş')?.theme?.colors, ['#ff0000', '#0080ff']);
    assert.equal((await importArcSidebar(store, file, spaces)).workspaces, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Arc top apps import into real Favorites as well as backup bookmark folders', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'archway-arc-'));
  try {
    const file = path.join(dir, 'StorableSidebar.json');
    fs.writeFileSync(file, JSON.stringify(sidebar()));
    const store = new BookmarkStore(path.join(dir, 'profile'));
    const favoriteStore = new FavoriteStore(path.join(dir, 'profile'));
    const result = await importArcSidebar(store, file, undefined, favoriteStore);
    assert.equal(result.favorites, 1);
    assert.deepEqual(
      favoriteStore.list().map((entry) => [entry.url, entry.title]),
      [['https://fav.example.com/', 'Favori']],
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('items without childrenIds are found by parentID', () => {
  const data = sidebar();
  for (const item of data.sidebar.containers[3].items) if (typeof item === 'object') delete item.childrenIds;
  const urls = parseArcSidebar(data).bookmarks.map((bookmark) => bookmark.url);
  assert.ok(urls.includes('https://github.com/'));
  assert.ok(!urls.includes('https://today.example.com/'));
});

test('a file without the Arc sidebar layout is rejected', () => {
  for (const data of [null, {}, { sidebar: { containers: [{ global: {} }] } }]) {
    assert.throws(() => parseArcSidebar(data), SyntaxError);
  }
});

test('the sidebar file is imported read-only and a half-written file asks to close Arc', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'archway-arc-'));
  try {
    const file = path.join(dir, 'Arc', 'StorableSidebar.json');
    assert.deepEqual(arcSidebarSources(importPlace('darwin', dir)), []);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const content = JSON.stringify(sidebar());
    fs.writeFileSync(file, content);
    assert.deepEqual(arcSidebarSources(importPlace('darwin', dir)), [{ label: 'Arc — Kenar çubuğu', file }]);
    assert.ok(isArcSidebar(file));

    const store = new BookmarkStore(path.join(dir, 'profile'));
    const result = await importBookmarkFile(store, file);
    assert.deepEqual(result, { bookmarks: 6, folders: 5, skipped: 3, workspaces: 0, favorites: 0 });
    assert.equal(fs.readFileSync(file, 'utf8'), content);
    assert.deepEqual((await importArcSidebar(store, file)).bookmarks, 0);

    fs.writeFileSync(file, content.slice(0, 40));
    const error = await importArcSidebar(store, file).catch((caught) => caught);
    assert.equal(importErrorMessage(error), i18n.t('browserImport.bookmarksUnreadable'));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

const routingRule = (id, operator, text, destination) => ({
  id,
  destination,
  sourceComponents: [
    {
      id: `${id}-source`,
      componentType: { urlMatch: { _0: { [operator]: {} }, _1: text } },
    },
  ],
});
const spaceDestination = (space) => ({ space: { _0: { space: { _0: space } } } });

test('Arc link routing imports URL contains and exact rules into their imported spaces', () => {
  const parsed = parseArcLinkRouting(
    {
      version: 1,
      defaultDestination: { space: { _0: { mostRecent: {} } } },
      rules: [
        routingRule('r-1', 'contains', 'github.com/acme', spaceDestination('s-1')),
        routingRule('r-2', 'equals', 'https://docs.example.com/handbook?x=1', spaceDestination('s-2')),
        routingRule('r-3', 'contains', 'gone.example', spaceDestination('missing')),
        { id: 'r-4', destination: spaceDestination('s-1'), sourceComponents: [] },
      ],
    },
    new Map([
      ['s-1', 'work'],
      ['s-2', 'home'],
    ]),
  );
  assert.deepEqual(parsed.rules, [
    { host: 'github.com/acme', path: '', space: 'work', match: 'contains' },
    { host: 'docs.example.com', path: '/handbook?x=1', space: 'home', match: 'exact' },
  ]);
  assert.equal(parsed.skipped, 2);
  assert.equal(parsed.externalLinkDefault, 'most-recent-space');
});

test('a sidebar import picks up adjacent Arc link routing and the Little Arc default', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'archway-arc-routing-'));
  try {
    const file = path.join(dir, 'StorableSidebar.json');
    fs.writeFileSync(file, JSON.stringify(sidebar()));
    fs.writeFileSync(
      path.join(dir, 'StorableLinkRouting.json'),
      JSON.stringify({
        version: 1,
        defaultDestination: { littleArc: { _0: { mostRecent: {} } } },
        rules: [routingRule('r-1', 'contains', 'github.com', spaceDestination('s-1'))],
      }),
    );
    const store = new BookmarkStore(path.join(dir, 'profile'));
    const spaces = new WorkspaceStore(path.join(dir, 'profile'));
    const result = await importArcSidebar(store, file, spaces);
    assert.equal(result.externalLinkDefault, 'little-arc');
    assert.equal(result.spaceRules.length, 1);
    assert.equal(result.spaceRules[0].host, 'github.com');
    assert.ok(spaces.list().some((space) => space.id === result.spaceRules[0].space));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('Arc sidebar imports are discovered in the Windows package data folder', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'archway-arc-win-'));
  try {
    const root = 'AppData/Local/Packages/TheBrowserCompany.Arc_ttt1ap7aakyb4/LocalCache/Local/Arc/User Data';
    const file = path.join(dir, path.dirname(root), 'StorableSidebar.json');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, '{}');
    assert.deepEqual(arcSidebarSources(importPlace('win32', dir)), [{ label: 'Arc — Kenar çubuğu', file }]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
