import assert from 'node:assert/strict';
import { test } from 'node:test';
import navigation from '../../../dist/main/pages/internal-navigation.js';

const { internalNavigation, isAllowedFrom } = navigation;

test('web and plain internal addresses are left to load', () => {
  assert.equal(internalNavigation('https://example.com/'), null);
  assert.equal(internalNavigation('archway://history/?q=x'), null);
  assert.equal(internalNavigation('archway://bookmarks/'), null);
  assert.equal(internalNavigation('archway://newtab/'), null);
});

test('command addresses are recognised with their arguments', () => {
  assert.deepEqual(internalNavigation('archway://proceed-http/abc'), { type: 'proceed-http', token: 'abc' });
  assert.deepEqual(internalNavigation('archway://proceed/abc'), { type: 'proceed-certificate', token: 'abc' });
  assert.deepEqual(internalNavigation('archway://history/delete?id=7'), { type: 'history-delete', id: '7' });
  assert.deepEqual(internalNavigation('archway://history/clear'), { type: 'history-clear' });
  assert.deepEqual(internalNavigation('archway://archive/restore?id=a%20b'), { type: 'archive-restore', id: 'a b' });
  assert.deepEqual(internalNavigation('archway://library/media?id=tab%201'), { type: 'library-media', id: 'tab 1' });
  assert.deepEqual(internalNavigation('archway://library/space?id=space%201'), {
    type: 'library-space',
    id: 'space 1',
  });
  assert.equal(internalNavigation('archway://archive/'), null);
  assert.deepEqual(internalNavigation('archway://newtab/search?q=%C3%A7ay'), { type: 'new-tab-search', query: 'çay' });
  assert.deepEqual(internalNavigation('archway://newtab/search'), { type: 'new-tab-search', query: '' });
  assert.deepEqual(internalNavigation('archway://newtab/search?q=hi&engine=chatgpt'), {
    type: 'new-tab-search',
    query: 'hi',
    engine: 'chatgpt',
  });
  assert.deepEqual(internalNavigation('archway://newtab/search?q=hi&engine=evil'), {
    type: 'new-tab-search',
    query: 'hi',
  });
  assert.equal(internalNavigation('archway://newtab/forget?url=https%3A%2F%2Fa.com%2F'), null);
  assert.deepEqual(internalNavigation('archway://newtab/repo?action=star'), { type: 'new-tab-repo', action: 'star' });
  assert.equal(internalNavigation('archway://newtab/repo?action=bogus'), null);
  assert.equal(internalNavigation('archway://newtab/announcement?action=try'), null);
  assert.equal(internalNavigation('archway://newtab/feedback?action=open'), null);
  assert.deepEqual(internalNavigation('archway://newtab/update?action=install'), {
    type: 'new-tab-update',
    action: 'install',
  });
  assert.equal(internalNavigation('archway://newtab/update?action=bogus'), null);
  assert.deepEqual(internalNavigation('archway://newtab/default-browser?action=make'), {
    type: 'new-tab-default-browser',
    action: 'make',
  });
  assert.equal(internalNavigation('archway://newtab/default-browser?action=bogus'), null);
  const command = internalNavigation('archway://bookmarks/rename?id=1&title=A');
  assert.equal(command.type, 'page-command');
  assert.equal(command.page, 'bookmarks');
  assert.equal(command.name, 'rename');
  assert.equal(command.params.get('title'), 'A');
});

test('commands only run from the page that offers them', () => {
  const remove = internalNavigation('archway://bookmarks/remove?id=1');
  assert.equal(isAllowedFrom(remove, 'archway://bookmarks/'), true);
  assert.equal(isAllowedFrom(remove, 'archway://library/'), false);
  assert.equal(isAllowedFrom(remove, 'archway://downloads/'), false);
  const openDownload = internalNavigation('archway://downloads/open?id=1');
  assert.equal(isAllowedFrom(openDownload, 'archway://library/'), true);
  assert.equal(isAllowedFrom(remove, 'https://evil.example/'), false);
  const clear = internalNavigation('archway://history/clear');
  assert.equal(isAllowedFrom(clear, 'archway://history/confirm-clear'), true);
  assert.equal(isAllowedFrom(clear, 'https://evil.example/'), false);
  const search = internalNavigation('archway://newtab/search?q=x');
  assert.equal(isAllowedFrom(search, 'archway://newtab/'), true);
  assert.equal(isAllowedFrom(search, 'archway://history/'), false);
  assert.equal(isAllowedFrom(internalNavigation('archway://proceed/t'), 'https://expired.example/'), true);
});

test('archived tabs can be restored from the archive or library page', () => {
  const restore = internalNavigation('archway://archive/restore?id=a');
  assert.equal(isAllowedFrom(restore, 'archway://archive/'), true);
  assert.equal(isAllowedFrom(restore, 'archway://library/'), true);
  assert.equal(isAllowedFrom(restore, 'archway://history/'), false);
  assert.equal(isAllowedFrom(restore, 'https://example.com/'), false);
});

test('library media and space actions only run from the library', () => {
  assert.equal(isAllowedFrom(internalNavigation('archway://library/media?id=t'), 'archway://library/'), true);
  assert.equal(isAllowedFrom(internalNavigation('archway://library/space?id=s'), 'archway://library/'), true);
  assert.equal(isAllowedFrom(internalNavigation('archway://library/media?id=t'), 'archway://history/'), false);
});
