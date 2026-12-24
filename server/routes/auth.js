import bcrypt from 'bcryptjs';
import { Router } from 'express';
import rateLimit from 'express-rate-limit';

import { query } from '../db/pool.js';
import { authenticate, signToken } from '../lib/auth.js';
import { officerToApi } from '../lib/mappers.js';
import { HttpError } from '../lib/validation.js';

export const authRouter = Router();

// Membatasi percobaan tebak PIN / kata sandi.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.LOGIN_RATE_LIMIT || 20),
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Terlalu banyak percobaan masuk. Coba lagi beberapa menit lagi.' },
});

// Hash palsu agar waktu respons sama baik akun ada maupun tidak.
const DUMMY_HASH = bcrypt.hashSync('tidak-dipakai', 10);

const residentSession = (r) => ({
  name: r.greeting || r.name,
  role: 'warga',
  house: r.house.padStart(4, '0').slice(-4),
});

const officerSession = (a) => ({
  name: a.name,
  role: 'admin',
  level: a.role,
  rw: a.rw,
  rt: a.rt,
});

authRouter.post('/resident', loginLimiter, async (req, res) => {
  const pin = String(req.body?.pin || '')
    .trim()
    .toUpperCase();

  const { rows } = pin
    ? await query('SELECT * FROM residents WHERE pin = $1', [pin])
    : { rows: [] };

  if (!rows[0]) throw new HttpError(401, 'PIN tidak ditemukan');

  res.json({
    token: signToken({ kind: 'resident', sub: rows[0].id }),
    user: residentSession(rows[0]),
  });
});

authRouter.post('/officer', loginLimiter, async (req, res) => {
  const username = String(req.body?.username || '')
    .trim()
    .toLowerCase()
    .replace(/\s/g, '');
  const password = String(req.body?.password || '');

  const { rows } = username
    ? await query('SELECT * FROM officer_accounts WHERE user_id = $1', [username])
    : { rows: [] };

  const account = rows[0];
  const ok = await bcrypt.compare(password, account ? account.password_hash : DUMMY_HASH);

  if (!account || !ok) throw new HttpError(401, 'Username atau kata sandi salah');

  res.json({
    token: signToken({ kind: 'officer', sub: account.id }),
    user: officerSession(account),
  });
});

// Memeriksa sesi yang tersimpan di browser dan menyegarkan datanya.
authRouter.get('/me', authenticate, async (req, res) => {
  const { auth } = req;

  if (auth.kind === 'officer') {
    const { rows } = await query('SELECT * FROM officer_accounts WHERE id = $1', [
      auth.officer.id,
    ]);

    return res.json({ user: officerSession(rows[0]), account: officerToApi(rows[0]) });
  }

  res.json({ user: residentSession(auth.resident) });
});
