import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';
import { startChecker } from './services/checker.js';

try {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is missing in .env');
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');
  startChecker();
  app.listen(process.env.PORT, () => console.log(`Server running on port ${process.env.PORT}`));
} catch (err) {
  console.error('Startup failed:', err.message);
  process.exit(1);
}
