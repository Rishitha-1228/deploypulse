import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../src/app.js';
import { isPrivate } from '../src/services/safeUrl.js';

test('private addresses are blocked', () => {
  assert.equal(isPrivate('127.0.0.1'), true);
  assert.equal(isPrivate('192.168.1.5'), true);
  assert.equal(isPrivate('8.8.8.8'), false);
});

test('health works and dashboard needs login', async () => {
  const server = app.listen(0);
  const base = `http://localhost:${server.address().port}/api`;
  assert.equal((await fetch(`${base}/health`)).status, 200);
  assert.equal((await fetch(`${base}/dashboard`)).status, 401);
  server.close();
});
