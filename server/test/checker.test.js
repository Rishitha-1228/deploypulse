import test from 'node:test';
import assert from 'node:assert/strict';
import { checkService } from '../src/services/checker.js';
import { Service, Check, Incident } from '../src/models/index.js';

// Replace the real global fetch so no network request ever goes out.
global.fetch = async () => ({
  status: 200,
  body: { cancel: () => {} },
});

function makeService(base = {}) {
  const service = {
    _id: 'svc-1',
    name: 'svc-1',
    url: 'http://example.com',
    failCount: base.failCount ?? 0,
    status: base.status ?? 'up',
    firstFailAt: base.firstFailAt ?? undefined,
    save: () => {},
  };
  // set mutates the service object, exactly as Mongoose would.
  service.set = (fields) => Object.assign(service, fields);
  return service;
}

test('an incident opens after 3 failed checks in a row', async () => {
  // Every check below fails: fetch returns a 500 status.
  global.fetch = async () => ({
    status: 500,
    body: { cancel: () => {} },
  });

  const service = makeService({ failCount: 2 });
  Service.find = test.mock.fn(() => Promise.resolve([service]));
  Check.create = test.mock.fn(() => Promise.resolve({}));
  Incident.exists = test.mock.fn(() => Promise.resolve(false));
  Incident.create = test.mock.fn(() => Promise.resolve(undefined));

  // call checkService once — this is the 3rd consecutive failure,
  // which triggers the incident.
  await checkService(service);

  // After three failures the service is marked down with failCount 3.
  assert.strictEqual(service.failCount, 3);
  assert.strictEqual(service.status, 'down');
  assert.ok(service.firstFailAt);

  // A new incident was created, keyed to this service and starting at the
  // first failure time, and only once.
  assert.strictEqual(Incident.create.mock.callCount(), 1);
  const [incident] = Incident.create.mock.calls[0].arguments;
  assert.strictEqual(incident.service, service._id);
  assert.strictEqual(incident.startedAt.getTime(), service.firstFailAt.getTime());
});

test('a third failure does not create a second incident when one is open', async () => {
  global.fetch = async () => ({
    status: 500,
    body: { cancel: () => {} },
  });

  const service = makeService({ failCount: 3 });
  Service.find = test.mock.fn(() => Promise.resolve([service]));
  Check.create = test.mock.fn(() => Promise.resolve({}));
  Incident.exists = test.mock.fn(() => Promise.resolve(true)); // an incident already open
  Incident.create = test.mock.fn(() => Promise.resolve(undefined));

  await checkService(service);

  assert.strictEqual(service.failCount, 4);
  assert.strictEqual(service.status, 'down');
  // No new incident is created while an existing one is still open.
  assert.strictEqual(Incident.create.mock.callCount(), 0);
});

test('an incident resolves when the service recovers', async () => {
  global.fetch = async () => ({
    status: 200,
    body: { cancel: () => {} },
  });

  const service = makeService({
    failCount: 3,
    status: 'down',
    firstFailAt: new Date('2026-01-01T00:00:00Z'),
  });
  Service.find = test.mock.fn(() => Promise.resolve([service]));
  Check.create = test.mock.fn(() => Promise.resolve({}));
  Incident.exists = test.mock.fn(() => Promise.resolve(true));
  Incident.updateMany = test.mock.fn(() => Promise.resolve());

  await checkService(service);

  // Recovery resets the failure counter and marks the service up.
  assert.strictEqual(service.failCount, 0);
  assert.strictEqual(service.status, 'up');

  // Every open incident for this service is resolved.
  assert.strictEqual(Incident.updateMany.mock.callCount(), 1);
  const [filter, update] = Incident.updateMany.mock.calls[0].arguments;
  assert.strictEqual(filter.service, service._id);
  assert.strictEqual(filter.resolvedAt, null);
  assert.ok(update.resolvedAt instanceof Date);
});

test('a single failed check does not open an incident', async () => {
  global.fetch = async () => ({
    status: 500,
    body: { cancel: () => {} },
  });

  const service = makeService({ failCount: 0 });
  Service.find = test.mock.fn(() => Promise.resolve([service]));
  Check.create = test.mock.fn(() => Promise.resolve({}));
  Incident.exists = test.mock.fn(() => Promise.resolve(false));

  await checkService(service);

  assert.strictEqual(service.failCount, 1);
  assert.strictEqual(service.status, 'up'); // still up — not down yet
  assert.strictEqual(Incident.create.mock.callCount(), 0);
});