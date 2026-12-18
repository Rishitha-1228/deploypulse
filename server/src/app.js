import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import apiRoutes from './routes/api.js';
import publicRoutes from './routes/public.js';
import { startAlerts } from './alerts.js';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/public', publicRoutes); // must stay above apiRoutes, which needs login
app.use('/api', apiRoutes);

// one place for all errors
app.use((err, req, res, next) => {
  const bad = ['ValidationError', 'CastError'].includes(err.name);
  if (!bad) console.error(err);
  res.status(bad ? 400 : err.status || 500).json({ message: bad || err.status ? err.message : 'Server error' });
});

// alerts only run in a real server, not during npm test
if (process.env.NODE_ENV !== 'test') startAlerts();

export default app;
