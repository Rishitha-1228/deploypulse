import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';

const router = Router();
const session = (user) => ({
  token: jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' }),
  user: { email: user.email, role: user.role },
});

router.post('/register', async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');
  if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 8)
    return res.status(400).json({ message: 'Enter a valid email and a password of 8+ characters' });
  if (await User.findOne({ email })) return res.status(409).json({ message: 'Email already registered' });

  // the very first account becomes the admin
  const role = (await User.countDocuments()) === 0 ? 'admin' : 'viewer';
  const user = await User.create({ email, role, password: await bcrypt.hash(password, 10) });
  res.status(201).json(session(user));
});

router.post('/login', async (req, res) => {
  const user = await User.findOne({ email: String(req.body?.email || '').trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(String(req.body?.password || ''), user.password)))
    return res.status(401).json({ message: 'Wrong email or password' });
  res.json(session(user));
});

export default router;
