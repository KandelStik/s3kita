import jwt from 'jsonwebtoken';

import { query } from '../db/pool.js';
import { config } from './config.js';
import { HttpError } from './validation.js';

export const signToken = (payload) =>
  jwt.sign(payload, config.jwtSecret, { expiresIn: config.jwtExpiresIn });

// Memeriksa token, lalu memastikan akunnya masih ada di database
// (akun yang sudah dihapus langsung kehilangan akses).
export async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';

    if (!token) throw new HttpError(401, 'Silakan masuk terlebih dahulu.');

    let payload;

    try {
      payload = jwt.verify(token, config.jwtSecret);
    } catch {
      throw new HttpError(401, 'Sesi berakhir, silakan masuk kembali.');
    }

    if (payload.kind === 'officer') {
      const { rows } = await query(
        'SELECT id, name, role, rw, rt FROM officer_accounts WHERE id = $1',
        [payload.sub],
      );

      if (!rows[0]) throw new HttpError(401, 'Akun tidak ditemukan.');

      req.auth = { kind: 'officer', officer: rows[0] };
    } else if (payload.kind === 'resident') {
      const { rows } = await query('SELECT id, name, greeting, house FROM residents WHERE id = $1', [
        payload.sub,
      ]);

      if (!rows[0]) throw new HttpError(401, 'Akun tidak ditemukan.');

      req.auth = { kind: 'resident', resident: rows[0] };
    } else {
      throw new HttpError(401, 'Sesi tidak valid.');
    }

    next();
  } catch (error) {
    next(error);
  }
}

export function requireOfficer(req, res, next) {
  if (req.auth?.kind !== 'officer') {
    return next(new HttpError(403, 'Hanya pengurus yang dapat melakukan ini.'));
  }

  next();
}

export const requireRole =
  (...roles) =>
  (req, res, next) => {
    const officer = req.auth?.officer;

    if (!officer || !roles.includes(officer.role)) {
      return next(new HttpError(403, 'Anda tidak memiliki akses untuk ini.'));
    }

    next();
  };
