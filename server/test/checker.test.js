import test, { mock, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { checkService } from '../src/services/checker.js';
import { Check, Incident } from '../src/models/index.js';

// 8.8.8.8 is a public IP, so the URL safety check passes without a real DNS lookup
const URL_OK = 'http://8.8.8.8';

// a stand-in for a Mongoose service document
function fakeService(fields = {}) {
  return {
    _id: 'svc-1', url: URL_OK, status: 'up', failCount: 0, firstFailAt: undefined,
    set(values) { Object.assign(this, values); }, // behaves like Mongoose set()
    async save() {},
    ...fields,
  };
}

// pretend the website answers with this status code (no real network)
const websiteReturns = (status) =>
  mock.method(globalThis, 'fetch', async () => ({ status, body: { cancel() {} } }));

// replace every database call the checker makes
function stubDatabase({ openIncident = false } = {}) {
  mock.method(Check, 'create', async () => ({}));
  mock.method(Incident, 'exists', async () => openIncident);
  mock.method(Incident, 'create', async () => ({}));
  mock.method(Incident, 'updateMany', async () => ({}));
}

afterEach(() => mock.restoreAll()); // every test starts clean

test('an incident opens after 3 failed checks in a row', async () => {
  websiteReturns(500);
  stubDatabase();
  const service = fakeService();
  for (let i = 0; i < 3; i++) await checkService(service);

  assert.equal(service.failCount, 3);
  assert.equal(service.status, 'down');
  assert.equal(Incident.create.mock.callCount(), 1);
  const [incident] = Incident.create.mock.calls[0].arguments;
  assert.equal(incident.service, 'svc-1');
  assert.equal(incident.startedAt, service.firstFailAt); // starts at the FIRST failure
});

test('2 failed checks are not enough to open an incident', async () => {
  websiteReturns(500);
  stubDatabase();
  const service = fakeService();
  for (let i = 0; i < 2; i++) await checkService(service);

  assert.equal(service.failCount, 2);
  assert.equal(service.status, 'up');
  assert.equal(Incident.create.mock.callCount(), 0);
});

test('no second incident while one is already open', async () => {
  websiteReturns(500);
  stubDatabase({ openIncident: true });
  const service = fakeService({ failCount: 3, status: 'down', firstFailAt: new Date() });
  await checkService(service);

  assert.equal(service.failCount, 4);
  assert.equal(Incident.create.mock.callCount(), 0);
});

test('the incident resolves when the service recovers', async () => {
  websiteReturns(200);
  stubDatabase({ openIncident: true });
  const service = fakeService({ failCount: 3, status: 'down', firstFailAt: new Date() });
  await checkService(service);

  assert.equal(service.failCount, 0);
  assert.equal(service.status, 'up');
  assert.equal(Incident.updateMany.mock.callCount(), 1);
  const [filter, update] = Incident.updateMany.mock.calls[0].arguments;
  assert.deepEqual(filter, { service: 'svc-1', resolvedAt: null });
  assert.ok(update.resolvedAt instanceof Date);
});
