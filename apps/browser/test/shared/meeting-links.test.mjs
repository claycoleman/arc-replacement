import assert from 'node:assert/strict';
import { test } from 'node:test';
import meetings from '../../dist/shared/meeting-links.js';

const { isMeetingLink } = meetings;

test('meeting links are recognised on their exact hosts and subdomains', () => {
  assert.equal(isMeetingLink('https://meet.google.com/abc-defg-hij'), true);
  assert.equal(isMeetingLink('https://company.zoom.us/j/123'), true);
  assert.equal(isMeetingLink('https://teams.microsoft.com/l/meetup-join/123'), true);
  assert.equal(isMeetingLink('https://example.com/register?next=https%3A%2F%2Fzoom.us'), false);
  assert.equal(isMeetingLink('not a url'), false);
});
