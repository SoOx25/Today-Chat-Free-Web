'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const script = fs.readFileSync(path.join(__dirname, '..', 'guest-session.js'), 'utf8');

function setup(session, fetchResult = Promise.resolve({ ok: true }), restore = false) {
  const entries = new Map();
  if (restore) {
    entries.set('auth', JSON.stringify(session));
    entries.set('room', 'saved-room');
  }
  const events = {};
  const calls = [];
  const warnings = [];
  let reloads = 0;
  const window = {
    TODAY_CHAT_CONFIG: { url: 'https://example.test/', anonKey: 'public-key' },
    addEventListener(name, callback) { events[name] = callback; },
    location: { reload() { reloads++; } },
  };
  const sessionStorage = {
    getItem: key => entries.get(key) ?? null,
    removeItem: key => entries.delete(key),
  };
  vm.runInNewContext(script, {
    window, sessionStorage,
    fetch(url, options) { calls.push({ url, options }); return fetchResult; },
    console: { warn(...args) { warnings.push(args); } },
  });
  window.installGuestPageCleanup('auth', 'room');
  if (!restore) {
    entries.set('auth', JSON.stringify(session));
    entries.set('room', 'saved-room');
  }
  return { entries, events, calls, warnings, get reloads() { return reloads; } };
}

test('a copied or restored guest session is discarded without deleting another tab user', () => {
  const env = setup({ access_token: 'guest-token', user: { is_anonymous: true } }, undefined, true);
  assert.equal(env.entries.has('auth'), false);
  assert.equal(env.entries.has('room'), false);
  assert.equal(env.calls.length, 0);
});

test('closing a guest page clears local state and requests deletion of that user', () => {
  const env = setup({ access_token: 'guest-token', user: { is_anonymous: true } });
  env.events.pagehide();
  assert.equal(env.entries.has('auth'), false);
  assert.equal(env.entries.has('room'), false);
  assert.equal(env.calls.length, 1);
  assert.equal(env.calls[0].url, 'https://example.test/functions/v1/cleanup-guest');
  assert.equal(env.calls[0].options.headers.Authorization, 'Bearer guest-token');
  assert.equal(env.calls[0].options.headers.apikey, 'public-key');
  assert.equal(env.calls[0].options.keepalive, true);
  env.events.pageshow({ persisted: true });
  assert.equal(env.reloads, 1);
});

test('closing a registered account leaves its session and room untouched', () => {
  const env = setup({ access_token: 'account-token', user: { is_anonymous: false } });
  env.events.pagehide();
  env.events.pageshow({ persisted: true });
  assert.equal(env.entries.has('auth'), true);
  assert.equal(env.entries.has('room'), true);
  assert.equal(env.calls.length, 0);
  assert.equal(env.reloads, 0);
});

test('a failed server cleanup is reported without restoring the guest session', async () => {
  const env = setup({ access_token: 'guest-token', user: { is_anonymous: true } }, Promise.resolve({ ok: false, status: 500 }));
  env.events.pagehide();
  await Promise.resolve();
  assert.equal(env.entries.has('auth'), false);
  assert.equal(env.warnings.length, 1);
});

test('a guest without an access token is cleared locally and reports the failure', () => {
  const env = setup({ user: { is_anonymous: true } });
  env.events.pagehide();
  assert.equal(env.entries.has('auth'), false);
  assert.equal(env.entries.has('room'), false);
  assert.equal(env.calls.length, 0);
  assert.equal(env.warnings.length, 1);
});
