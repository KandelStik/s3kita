import { Router } from 'express';

import { query } from '../db/pool.js';
import { authenticate, requireOfficer } from '../lib/auth.js';
import { contactToApi } from '../lib/mappers.js';
import { HttpError, parseId, parsePhone } from '../lib/validation.js';

export const contactsRouter = Router();

const parseContactName = (v) => {
  const name = typeof v === 'string' ? v.trim().replace(/\s+/g, ' ') : '';

  if (!name) throw new HttpError(400, 'Nama wajib diisi.');
  if (name.length > 100) throw new HttpError(400, 'Nama maksimal 100 karakter.');

  return name;
};

contactsRouter.use(authenticate);

// Warga dan pengurus boleh melihat kontak pengurus.
contactsRouter.get('/', async (req, res) => {
  const { rows } = await query('SELECT * FROM contacts ORDER BY sort_order, id');

  res.json(rows.map(contactToApi));
});

contactsRouter.post('/', requireOfficer, async (req, res) => {
  const name = parseContactName(req.body?.name);
  const phone = parsePhone(req.body?.phone, { required: true });

  const { rows } = await query(
    `INSERT INTO contacts (name, phone, sort_order)
     VALUES ($1, $2, COALESCE((SELECT MAX(sort_order) + 1 FROM contacts), 0))
     RETURNING *`,
    [name, phone],
  );

  res.status(201).json(contactToApi(rows[0]));
});

contactsRouter.put('/:id', requireOfficer, async (req, res) => {
  const id = parseId(req.params.id);
  const name = parseContactName(req.body?.name);
  const phone = parsePhone(req.body?.phone, { required: true });

  const { rows } = await query(
    'UPDATE contacts SET name = $1, phone = $2 WHERE id = $3 RETURNING *',
    [name, phone, id],
  );

  if (!rows[0]) throw new HttpError(404, 'Kontak tidak ditemukan.');

  res.json(contactToApi(rows[0]));
});

contactsRouter.delete('/:id', requireOfficer, async (req, res) => {
  const { rowCount } = await query('DELETE FROM contacts WHERE id = $1', [
    parseId(req.params.id),
  ]);

  if (!rowCount) throw new HttpError(404, 'Kontak tidak ditemukan.');

  res.status(204).end();
});
