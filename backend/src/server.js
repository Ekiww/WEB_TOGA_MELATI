import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { pool } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import plantRoutes from './routes/plantRoutes.js';
import favoriteRoutes from './routes/favoriteRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import spkRoutes from './routes/spkRoutes.js';
import { errorHandler, notFound } from './middleware/errors.js';

if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET wajib diisi pada backend/.env');

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:3000' }));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    next(error);
  }
});
app.use('/api/auth', authRoutes);
app.use('/api', plantRoutes);
app.use('/api/favorit', favoriteRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', spkRoutes);
app.use(notFound);
app.use(errorHandler);

const port = Number(process.env.PORT || 4000);
app.listen(port, () => console.log(`TOGA API aktif di http://localhost:${port}/api`));
