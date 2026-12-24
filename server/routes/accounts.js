import bcrypt from 'bcryptjs';
import { Router } from 'express';

import { query } from '../db/pool.js';
import { authenticate, requireRole } from '../lib/auth.js';
import { getOfficerUserId } from '../lib/identity.js';
import { officerToApi } from '../lib/mappers.js';
import {
  HttpError,
  parseId,
  parseName,
  parseNumber2,
  parsePassword,
  parsePhone,
} from '../lib/validation.js';

export const accountsRouter = Router();

accountsRouter.use(authenticate, requireRole('Administrator', 'RW'));

// Administrator mengelola semua Ketua RW/RT; Ketua RW hanya Ketua RT di RW-nya.
const canManage = (officer, target) =>
  officer.role === 'Administrator'
    ? target.role !== 'Administrator'
    : target.role === 'RT' && target.rw === officer.rw;

const parseAccount = (officer, body = {}, { passwordOptional }) => {
  const isAdministrator = officer.role === 'Administrator';
  const role = isAdministrator ? String(body.role || '') : 'RT';

  if (role !== 'RW' && role !== 'RT') throw new HttpError(400, 'Jabatan tidak valid.');

  const rw = isAdministrator ? parseNumber2(body.rw, 'RW') : officer.rw;
  const rt = role === 'RT' ? parseNumber2(body.rt, 'RT') : '';
  const password = body.password ? parsePassword(body.password) : null;

  if (!password && !passwordOptional) throw new HttpError(400, 'Kata sandi wajib diisi.');

  return {
    name: parseName(body.name),
    role,
    rw,
    rt,
    phone: parsePhone(body.phone),
    userId: getOfficerUserId({ role, rw, rt }),
    password,
  };
};

accountsRouter.get('/', async (req, res) => {
  const { officer } = req.auth;

  const { rows } =
    officer.role === 'Administrator'
      ? await query(`SELECT * FROM officer_accounts WHERE role <> 'Administrator' ORDER BY rw, rt, id`)
      : await query(
          `SELECT * FROM officer_accounts WHERE role = 'RT' AND rw = $1 ORDER BY rt, id`,
          [officer.rw],
        );

  res.json(rows.map(officerToApi));
});

accountsRouter.post('/', async (req, res) => {
  const a = parseAccount(req.auth.officer, req.body, { passwordOptional: false });
  const hash = await bcrypt.hash(a.password, 12);

  const { rows } = await query(
    `INSERT INTO officer_accounts (name, role, rw, rt, phone, user_id, password_hash)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [a.name, a.role, a.rw, a.rt, a.phone, a.userId, hash],
  );

  res.status(201).json(officerToApi(rows[0]));
});

accountsRouter.put('/:id', async (req, res) => {
  const { officer } = req.auth;
  const id = parseId(req.params.id);

  const existing = (await query('SELECT * FROM officer_accounts WHERE id = $1', [id])).rows[0];

  if (!existing || !canManage(officer, existing)) {
    throw new HttpError(404, 'Akun tidak ditemukan.');
  }

  // Kata sandi kosong = tidak diubah.
  const a = parseAccount(officer, req.body, { passwordOptional: true });
  const hash = a.password ? await bcrypt.hash(a.password, 12) : existing.password_hash;

  const { rows } = await query(
    `UPDATE officer_accounts
     SET name = $1, role = $2, rw = $3, rt = $4, phone = $5, user_id = $6, password_hash = $7
     WHERE id = $8 RETURNING *`,
    [a.name, a.role, a.rw, a.rt, a.phone, a.userId, hash, id],
  );

  res.json(officerToApi(rows[0]));
});

accountsRouter.delete('/:id', async (req, res) => {
  const { officer } = req.auth;
  const id = parseId(req.params.id);

  const existing = (await query('SELECT * FROM officer_accounts WHERE id = $1', [id])).rows[0];

  if (!existing || !canManage(officer, existing)) {
    throw new HttpError(404, 'Akun tidak ditemukan.');
  }

  await query('DELETE FROM officer_accounts WHERE id = $1', [id]);

  res.status(204).end();
});
