import { Router } from 'express';
import { Service, Check } from '../models/index.js';

const router = Router();
const DAYS = 30;

// no login needed, and the service URL is never shown
router.get('/status', async (req, res) => {
  const since = new Date(Date.now() - DAYS * 24 * 60 * 60 * 1000);
  const services = await Service.find().lean();

  const out = await Promise.all(services.map(async (s) => {
    // one row per day: how many checks, how many passed
    const perDay = await Check.aggregate([
      { $match: { service: s._id, at: { $gte: since } } },
      { $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$at' } },
        total: { $sum: 1 },
        good: { $sum: { $cond: ['$ok', 1, 0] } },
      } },
    ]);
    const byDay = Object.fromEntries(perDay.map((d) => [d._id, d]));

    // 30 boxes, oldest first. pct is null when there were no checks that day
    const bars = [];
    for (let i = DAYS - 1; i >= 0; i--) {
      const day = new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      const d = byDay[day];
      bars.push({ day, pct: d ? (100 * d.good) / d.total : null });
    }

    const total = perDay.reduce((a, d) => a + d.total, 0);
    const good = perDay.reduce((a, d) => a + d.good, 0);
    return { name: s.name, status: s.status, uptime: total ? (100 * good) / total : null, bars };
  }));

  res.json({ services: out, updatedAt: new Date().toISOString() });
});

export default router;
