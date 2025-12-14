import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { ensureConnection, pool } from './db';
import authRoutes from './routes/auth';
import forumRoutes from './routes/forum';
import dataRoutes from './routes/data';
import uploadRoutes from './routes/upload';
import contentRoutes from './routes/content';
import dutyRoutes from './routes/duty';
import measureRoutes from './routes/measure';
import steamInjectionRoutes from './routes/steam-injection';
import comparisonRoutes from './routes/comparison';
import zhuchuanRoutes from './routes/zhuchuan';
import bcrypt from 'bcryptjs';

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;
const uploadDir = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use('/uploads', express.static(uploadDir));

app.use('/api/auth', authRoutes);
app.use('/api/forum', forumRoutes);
app.use('/api', dataRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/content', contentRoutes);
app.use('/api/duty', dutyRoutes);
app.use('/api/measure', measureRoutes);
app.use('/api/steam-injection', steamInjectionRoutes);
app.use('/api/comparison', comparisonRoutes);
app.use('/api/zhuchuan', zhuchuanRoutes);

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

async function bootstrap() {
  await ensureConnection();
  await ensureAdminUser();
  app.listen(port, () => {
    console.log(`Server listening on http://localhost:${port}`);
  });
}

async function ensureAdminUser() {
  const defaultAdmin = process.env.ADMIN_USERNAME || 'admin';
  const defaultPassword = process.env.ADMIN_PASSWORD || 'admin123';
  const [rows] = await pool.query('SELECT id FROM users WHERE username=?', [defaultAdmin]);
  if (Array.isArray(rows) && rows.length > 0) {
    return;
  }
  const passwordHash = await bcrypt.hash(defaultPassword, 10);
  await pool.query(
    'INSERT INTO users (username, password_hash, role) VALUES (?,?,?)',
    [defaultAdmin, passwordHash, 'admin']
  );
  console.log(`创建默认管理员 ${defaultAdmin} / ${defaultPassword}`);
}

bootstrap().catch((err) => {
  console.error('启动失败', err);
  process.exit(1);
});

