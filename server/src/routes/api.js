import mongoose from 'mongoose';
import { Router } from 'express';
import { Service, Check, Incident, Deployment } from '../models/index.js';
import { requireLogin, requireAdmin } from '../middleware/auth.js';
import { assertSafeUrl } from '../services/safeUrl.js';
import { checkService } from '../services/checker.js';

const router = Router();
router.use(requireLogin);

const { isValidObjectId } = mongoose;

function requireId(req, res, next) {
  if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });
  next();
}

// everything the dashboard needs, in one call
router.get('/dashboard', async (req, res) => {
  const services = await Service.find().lean();
  const withStats = await Promise.all(services.map(async (s) => {
    const checks = await Check.find({ service: s._id }).sort({ at: -1 }).limit(1440).lean();
    const uptime = checks.length ? (100 * checks.filter((c) => c.ok).length) / checks.length : null;
    const beats = checks.slice(0, 30).reverse().map((c) => ({ ok: c.ok, ms: c.ms, at: c.at }));
    const deployments = await Deployment.find({ service: s._id }).sort({ at: -1 }).limit(3).lean();
    return { ...s, uptime, beats, deployments };
  }));

  const incidents = await Incident.find().sort({ startedAt: -1 }).limit(10).populate('service', 'name').lean();
  // suspects: deployments of that service in the 30 minutes before it broke
  for (const i of incidents) {
    i.suspects = i.service ? await Deployment.find({
      service: i.service._id,
      at: { $gte: new Date(i.startedAt - 30 * 60_000), $lte: i.startedAt },
    }).sort({ at: -1 }).lean() : [];
  }
  res.json({ services: withStats, incidents });
});

router.post('/services', requireAdmin, async (req, res) => {
  const { name, url } = req.body ?? {};
  if (!name || String(name).trim().length === 0) return res.status(400).json({ message: 'Service name is required' });
  const existingName = await Service.exists({ name });
  const existingUrl = await Service.exists({ url });
  if (existingName || existingUrl) return res.status(409).json({ message: 'Service already exists' });
  await assertSafeUrl(url);
  try {
    const service = await Service.create({ name, url });
    await checkService(service);
    res.status(201).json(service);
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'Service already exists' });
    console.error(err);
    return res.status(500).json({ message: 'Failed to create service' });
  }
});

router.delete('/services/:id', requireAdmin, requireId, async (req, res) => {
  try {
    const service = await Service.findByIdAndDelete(req.params.id);
    if (!service) return res.status(404).json({ message: 'Service not found' });
    await Promise.all([Check, Incident, Deployment].map((m) => m.deleteMany({ service: service._id })));
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to delete service' });
  }
});

router.post('/services/:id/deployments', requireAdmin, requireId, async (req, res) => {
  try {
    if (!(await Service.exists({ _id: req.params.id }))) return res.status(404).json({ message: 'Service not found' });
    const deployment = await Deployment.create({ service: req.params.id, version: req.body?.version, by: req.user.email });
    res.status(201).json(deployment);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to create deployment' });
  }
});

router.patch('/incidents/:id', requireAdmin, requireId, async (req, res) => {
  try {
    const note = String(req.body?.note ?? '').trim();
    const incident = await Incident.findByIdAndUpdate(req.params.id, { note }, { new: true, runValidators: true });
    if (!incident) return res.status(404).json({ message: 'Incident not found' });
    res.json(incident);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: 'Failed to update incident' });
  }
});

export default router;
