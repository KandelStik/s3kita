import { Router } from 'express';

import { query } from '../db/pool.js';

export const publicRouter = Router();

// Nomor untuk tautan "Lupa PIN / kata sandi" di layar masuk (sebelum login).
publicRouter.get('/help-contacts', async (req, res) => {
  const [accounts, ketuaRt] = await Promise.all([
    query(
      `SELECT role, rw, rt, phone FROM officer_accounts
       WHERE phone IS NOT NULL ORDER BY id`,
    ),
    query(`SELECT phone FROM contacts WHERE name ILIKE '%ketua rt%' ORDER BY sort_order, id LIMIT 1`),
  ]);

  res.json({
    accounts: accounts.rows,
    ketuaRtPhone: ketuaRt.rows[0]?.phone || '',
  });
});
