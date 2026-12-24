import express from 'express';
import helmet from 'helmet';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

import { config } from './lib/config.js';
import { query } from './db/pool.js';
import { HttpError } from './lib/validation.js';
import { accountsRouter } from './routes/accounts.js';
import { authRouter } from './routes/auth.js';
import { contactsRouter } from './routes/contacts.js';
import { communityRouter } from './routes/community.js';
import { publicRouter } from './routes/public.js';
import { residentsRouter } from './routes/residents.js';

// Express 4 tidak menangkap error dari handler async, jadi dibungkus di sini.
const wrapAsync = (router) => {
  router.stack.forEach((layer) => {
    if (layer.route) {
      layer.route.stack.forEach((l) => {
        const original = l.handle;

        if (original.length <= 3) {
          l.handle = (req, res, next) =>
            Promise.resolve(original(req, res, next)).catch(next);
        }
      });
    }
  });

  return router;
};

const PG_ERRORS = {
  23505: (error) => {
    const c = error.constraint || '';

    if (c.includes('residents_house')) {
      return [409, 'Rumah ini sudah punya PIN. Satu rumah hanya satu kepala keluarga.'];
    }

    if (c.includes('residents_pin')) return [409, 'PIN ini sudah dipakai warga lain.'];
    if (c.includes('officer_accounts_name')) {
      return [409, 'Nama ini sudah dipakai akun lain. Gunakan nama yang berbeda.'];
    }

    if (c.includes('user_id')) {
      return [409, 'Username sudah dipakai akun lain.'];
    }

    return [409, 'Data sudah ada.'];
  },
  23514: () => [400, 'Data tidak memenuhi aturan.'],
};

export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(express.json({ limit: '10mb' }));
  app.use('/api', (req, res, next) => {
    const origin = req.get('Origin');

    if (origin && config.corsOrigins.includes(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type');
      res.vary('Origin');
    }

    if (req.method === 'OPTIONS') {
      return res.sendStatus(origin && config.corsOrigins.includes(origin) ? 204 : 403);
    }

    next();
  });

  app.get('/api/health', async (req, res, next) => {
    try {
      await query('SELECT 1');
      res.json({ ok: true, database: 'connected' });
    } catch (error) {
      next(error);
    }
  });
  app.use('/api/auth', wrapAsync(authRouter));
  app.use('/api/public', wrapAsync(publicRouter));
  app.use('/api/contacts', wrapAsync(contactsRouter));
  app.use('/api/community', wrapAsync(communityRouter));
  app.use('/api/residents', wrapAsync(residentsRouter));
  app.use('/api/accounts', wrapAsync(accountsRouter));

  app.use('/api', (req, res) => res.status(404).json({ error: 'Tidak ditemukan.' }));

  // Produksi: sajikan hasil `npm run build` dari server yang sama.
  const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');

  if (config.isProduction && fs.existsSync(dist)) {
    app.use(express.static(dist));
    app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
  }

  // eslint-disable-next-line no-unused-vars
  app.use((error, req, res, next) => {
    if (error instanceof HttpError)
      return res.status(error.status).json({ error: error.message });

    if (error.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Format permintaan tidak valid.' });
    }

    if (error.type === 'entity.too.large') {
      return res.status(413).json({ error: 'Ukuran file melebihi batas 10 MB.' });
    }

    const mapped = PG_ERRORS[error.code]?.(error);

    if (mapped) return res.status(mapped[0]).json({ error: mapped[1] });

    console.error(error);
    res.status(500).json({ error: 'Terjadi kesalahan pada server.' });
  });

  return app;
}
