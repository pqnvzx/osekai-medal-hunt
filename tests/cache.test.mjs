import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getProfile, PROFILE_TTL, CATALOGUE_TTL } from '../osekai.js';

const storage = new Map();
globalThis.localStorage = {
  getItem: key => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value)
};
const medals = [{ Medal_ID: 1, Name: 'Test', Grouping: 'Hush-Hush' }];
let now = 1700000000000;
let catalogueCalls = 0;
let profileCalls = 0;
let invalidUser = false;
const originalNow = Date.now;
const originalFetch = globalThis.fetch;
Date.now = () => now;
globalThis.fetch = async url => {
  if (url.endsWith('get_all')) {
    catalogueCalls++;
    return { ok: true, json: async () => ({ success: true, content: medals }) };
  }
  profileCalls++;
  const id = Number(url.split('/').at(-2));
  return { ok: true, json: async () => ({ success: true, content: {
    User: { id: invalidUser ? 999 : id, username: 'Test', user_achievements: [] }
  } }) };
};

test('daily catalogue, separate profile TTL, account isolation and failed-request cooldown', async () => {
  try {
    const signal = new AbortController().signal;
    await getProfile(123, signal);
    await getProfile(123, signal);
    assert.equal(catalogueCalls, 1);
    assert.equal(profileCalls, 1);
    now += PROFILE_TTL;
    await getProfile(123, signal);
    assert.equal(catalogueCalls, 1);
    assert.equal(profileCalls, 2);
    const other = await getProfile(456, signal);
    assert.equal(other.profile.user.id, 456);
    assert.equal(catalogueCalls, 1);
    assert.equal(profileCalls, 3);
    now += CATALOGUE_TTL;
    await getProfile(123, signal);
    assert.equal(catalogueCalls, 2);
    assert.equal(profileCalls, 4);
    invalidUser = true;
    await assert.rejects(getProfile(789, signal), /numeric osu/);
    await assert.rejects(getProfile(789, signal), /next retry/);
    assert.equal(profileCalls, 5);
    const cancelled = new AbortController();
    cancelled.abort();
    await assert.rejects(getProfile(123, cancelled.signal), { name: 'AbortError' });
    assert.equal(profileCalls, 5);
  } finally {
    Date.now = originalNow;
    globalThis.fetch = originalFetch;
  }
});
