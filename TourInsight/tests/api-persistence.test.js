import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { once } from 'node:events';
import bcrypt from 'bcryptjs';

// A dedicated fixture database prevents this suite touching any real account.
const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'tourinsight-api-test-'));
const database = path.join(directory, 'database.json');
process.env.DATA_FILE = database;
process.env.JWT_SECRET = 'fixture-only-secret-never-used-for-deployment';
const { app } = await import('../backend/server.js');
const password = 'fixture-password';
const password_hash = await bcrypt.hash(password, 4);
const users = [
  { id: 'fixture-owner', email: 'owner@example.test', verified: true, role: 'user', password_hash },
  { id: 'fixture-other', email: 'other@example.test', verified: true, role: 'user', password_hash },
];
let server, base;
let ownerToken, otherToken;

async function api(method, route, body, token) {
  return fetch(base + route, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    signal: AbortSignal.timeout(10000),
  });
}
async function login(email) {
  const response = await api('POST', '/api/auth/login', { email, password });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.ok(body.access_token);
  assert.equal(body.user.password_hash, undefined);
  return body.access_token;
}

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}`;
});
beforeEach(async () => {
  await fs.writeFile(database, JSON.stringify({ User: users, Trip: [] }));
  ownerToken = await login(users[0].email);
  otherToken = await login(users[1].email);
});
after(async () => {
  if (server) {
    server.closeAllConnections();
    await new Promise(resolve => server.close(resolve));
  }
  await fs.rm(directory, { recursive: true, force: true });
});

test('parallel authenticated trip creates preserve all unique records', async () => {
  const count = 15;
  const created = await Promise.all(Array.from({ length: count }, (_, i) =>
    api('POST', '/api/entities/Trip', { destination: `Trip ${i}` }, ownerToken)));
  assert.deepEqual(created.map(r => r.status), Array(count).fill(201));
  const rows = await Promise.all(created.map(r => r.json()));
  assert.equal(new Set(rows.map(r => r.id)).size, count);
  const result = await api('GET', '/api/entities/Trip', undefined, ownerToken);
  assert.equal(result.status, 200);
  assert.equal((await result.json()).length, count);
  const stored = JSON.parse(await fs.readFile(database, 'utf8'));
  assert.equal(stored.Trip.length, count);
});

test('private trips cannot be listed, read, updated or deleted by another account', async () => {
  const created = await api('POST', '/api/entities/Trip', { destination: 'Vizag' }, ownerToken);
  assert.equal(created.status, 201);
  const trip = await created.json();
  const collection = await api('GET', '/api/entities/Trip', undefined, otherToken);
  assert.deepEqual(await collection.json(), []);
  const url = '/api/entities/Trip/' + trip.id;
  assert.equal((await api('GET', url, undefined, otherToken)).status, 404);
  assert.equal((await api('PATCH', url, { destination: 'Changed' }, otherToken)).status, 403);
  assert.equal((await api('DELETE', url, undefined, otherToken)).status, 403);
  assert.equal((await api('POST', '/api/entities/Trip', { destination: 'Unauthenticated' })).status, 401);
});

test('a rejected bulk update rolls back earlier changes and later writes still succeed', async () => {
  const create = await api('POST', '/api/entities/Trip', { destination: 'Before' }, ownerToken);
  const trip = await create.json();
  const result = await api('PATCH', '/api/entities/Trip/bulk-update', { records: [
    { id: trip.id, destination: 'Should not persist' },
    { id: 'missing', destination: 'Invalid record' },
  ] }, ownerToken);
  assert.equal(result.status, 404);
  const unchanged = await api('GET', '/api/entities/Trip/' + trip.id, undefined, ownerToken);
  assert.equal((await unchanged.json()).destination, 'Before');
  const later = await api('PATCH', '/api/entities/Trip/' + trip.id, { destination: 'After' }, ownerToken);
  assert.equal(later.status, 200);
  assert.equal((await later.json()).destination, 'After');
});

test('invalid stored data fails closed, preserves bytes and recovers after repair', async () => {
  for (const invalid of ['{"User":', JSON.stringify({ User: {} })]) {
    await fs.writeFile(database, invalid);
    const result = await api('POST', '/api/entities/Trip', { destination: 'Never persisted' }, ownerToken);
    assert.equal(result.status, 500);
    assert.deepEqual(await result.json(), { error: 'Internal server error' });
    assert.equal(await fs.readFile(database, 'utf8'), invalid);
    assert.equal((await api('GET', '/api/health')).status, 200);
  }
  await fs.writeFile(database, JSON.stringify({ User: users, Trip: [] }));
  assert.equal((await api('POST', '/api/entities/Trip', { destination: 'Recovered' }, ownerToken)).status, 201);
});

test('malformed JSON gets a client error rather than crashing or writing data', async () => {
  const response = await fetch(base + '/api/entities/Trip', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
    body: '{"destination":',
    signal: AbortSignal.timeout(10000),
  });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { error: 'Invalid request body' });
  const stored = JSON.parse(await fs.readFile(database, 'utf8'));
  assert.deepEqual(stored.Trip, []);
});
