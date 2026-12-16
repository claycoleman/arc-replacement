import assert from 'node:assert/strict';
import { test } from 'node:test';
import keyword from '../../../dist/shared/search-keyword.js';
import search from '../../../dist/main/address-bar/search.js';

const { matchSearchKeyword } = keyword;
const { SEARCH_ENGINES, resolveSearchEngine } = search;

test('a site name matches its search engine', () => {
  assert.equal(matchSearchKeyword('bing', SEARCH_ENGINES)?.id, 'bing');
  assert.equal(matchSearchKeyword('  DuckDuckGo ', SEARCH_ENGINES)?.id, 'duckduckgo');
  assert.equal(matchSearchKeyword('Brave Search', SEARCH_ENGINES)?.id, 'brave');
});

test('other text does not match', () => {
  assert.equal(matchSearchKeyword('', SEARCH_ENGINES), undefined);
  assert.equal(matchSearchKeyword('goo', SEARCH_ENGINES), undefined);
  assert.equal(matchSearchKeyword('google cats', SEARCH_ENGINES), undefined);
  assert.equal(matchSearchKeyword('custom', SEARCH_ENGINES), undefined);
});

test('site search keywords resolve dedicated site engines', () => {
  assert.equal(resolveSearchEngine('yt', null).template, 'https://www.youtube.com/results?search_query=%s');
  assert.equal(resolveSearchEngine('gh', null).label, 'GitHub');
  assert.equal(resolveSearchEngine('wiki', null).label, 'Wikipedia');
});
