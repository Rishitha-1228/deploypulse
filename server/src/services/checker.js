import { Service, Check, Incident } from '../models/index.js';
import { assertSafeUrl } from './safeUrl.js';

export async function checkService(service) {
  const start = Date.now();
  let ok = false;
  try {
    await assertSafeUrl(service.url);
    // redirects are not followed, so they cannot lead to a private address
    const res = await fetch(service.url, { redirect: 'manual', signal: AbortSignal.timeout(8000) });
    ok = res.status < 400;
    await res.body?.cancel();
  } catch { ok = false; }

  await Check.create({ service: service._id, ok, ms: Date.now() - start });

  if (ok) {
    service.set({ status: 'up', failCount: 0, firstFailAt: undefined });
    await Incident.updateMany({ service: service._id, resolvedAt: null }, { resolvedAt: new Date() });
  } else {
    service.failCount += 1;
    service.firstFailAt ??= new Date(start);
    // 3 failures in a row means it is really down
    if (service.failCount >= 3) {
      service.status = 'down';
      const open = await Incident.exists({ service: service._id, resolvedAt: null });
      if (!open) await Incident.create({ service: service._id, startedAt: service.firstFailAt });
    }
  }
  await service.save();
}

export function startChecker() {
  let running = false;
  setInterval(async () => {
    if (running) return; // never overlap two rounds
    running = true;
    try {
      const services = await Service.find();
      await Promise.allSettled(services.map(checkService));
    } catch (err) {
      console.error('Check round failed:', err.message);
    } finally {
      running = false;
    }
  }, 60_000);
}
