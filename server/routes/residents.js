import { Router } from 'express';

import { query } from '../db/pool.js';
import { authenticate, requireOfficer } from '../lib/auth.js';
import { config } from '../lib/config.js';
import { buildPin, toHouseKey } from '../lib/identity.js';
import { residentToApi } from '../lib/mappers.js';
import {
  HttpError,
  parseGreeting,
  parseHouse,
  parseId,
  parseName,
  parsePhone,
} from '../lib/validation.js';

export const residentsRouter = Router();

residentsRouter.use(authenticate, requireOfficer);

// Data warga (nama, kontak, PIN) hanya untuk pengurus.
const parseResident = (body = {}) => {
  const name = parseName(body.nama);
  const house = parseHouse(body.house);
  const { defaultRt: rt, defaultRw: rw } = config;

  return {
    name,
    greeting: parseGreeting(body.sapa),
    house,
    houseKey: toHouseKey(house),
    rt,
    rw,
    phone: parsePhone(body.phone),
    pin: buildPin({ rt, rw, house, name }),
  };
};

residentsRouter.get('/', async (req, res) => {
  const { rows } = await query('SELECT * FROM residents ORDER BY lower(name), id');

  res.json(rows.map(residentToApi));
});

residentsRouter.post('/', async (req, res) => {
  const r = parseResident(req.body);

  const { rows } = await query(
    `INSERT INTO residents (name, greeting, house, house_key, rt, rw, phone, pin)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
    [r.name, r.greeting, r.house, r.houseKey, r.rt, r.rw, r.phone, r.pin],
  );

  res.status(201).json(residentToApi(rows[0]));
});

residentsRouter.put('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  const r = parseResident(req.body);

  const { rows } = await query(
    `UPDATE residents
     SET name = $1, greeting = $2, house = $3, house_key = $4,
         rt = $5, rw = $6, phone = $7, pin = $8
     WHERE id = $9 RETURNING *`,
    [r.name, r.greeting, r.house, r.houseKey, r.rt, r.rw, r.phone, r.pin, id],
  );

  if (!rows[0]) throw new HttpError(404, 'Warga tidak ditemukan.');

  res.json(residentToApi(rows[0]));
});

residentsRouter.delete('/:id', async (req, res) => {
  const { rowCount } = await query('DELETE FROM residents WHERE id = $1', [
    parseId(req.params.id),
  ]);

  if (!rowCount) throw new HttpError(404, 'Warga tidak ditemukan.');

  res.status(204).end();
});
