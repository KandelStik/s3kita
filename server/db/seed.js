// Mengisi data contoh (sama dengan data demo sebelumnya).
// Hanya mengisi tabel yang masih kosong, jadi aman dijalankan ulang.
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'node:url';

import { config } from '../lib/config.js';
import { buildPin, getOfficerUserId, toHouseKey } from '../lib/identity.js';
import { seedData } from '../../src/data/seedData.js';
import { migrate } from './migrate.js';
import { pool } from './pool.js';

const DEMO_PASSWORD = process.env.SEED_PASSWORD || 'admin123';

const RESIDENTS = [
  { name: 'Sari Wulandari', greeting: 'Bu Sari', house: '12', phone: '081234500001' },
  { name: 'Anto Wijaya', greeting: 'Pak Anto', house: '7', phone: '081234500002' },
  { name: 'Rina Marlina', greeting: 'Bu Rina', house: '21', phone: '081234500003' },
  { name: 'Hasan Basri', greeting: 'Pak Hasan', house: '15', phone: '081234500004' },
];

const CONTACTS = [
  ['Pak Budi Ketua RW', '081234567896'],
  ['Pak Adi Wakil RW', '081234567896'],
  ['Bu Burhan Ketua RT', '081234567896'],
];

const OFFICERS = [
  { name: 'Administrator', role: 'Administrator', rw: '', rt: '', phone: '081234567890' },
  { name: 'Pak Budi', role: 'RW', rw: '03', rt: '', phone: '081234567896' },
  { name: 'Bu Burhan', role: 'RT', rw: '03', rt: '05', phone: '081234567896' },
];

async function isEmpty(table) {
  const { rows } = await pool.query(`SELECT count(*)::int AS n FROM ${table}`);

  return rows[0].n === 0;
}

export async function seed() {
  await migrate();

  if (await isEmpty('officer_accounts')) {
    const hash = await bcrypt.hash(DEMO_PASSWORD, 12);

    for (const o of OFFICERS) {
      await pool.query(
        `INSERT INTO officer_accounts (name, role, rw, rt, phone, user_id, password_hash)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [o.name, o.role, o.rw, o.rt, o.phone, getOfficerUserId(o), hash],
      );
    }

    console.log(`[seed] ${OFFICERS.length} akun pengurus (kata sandi: ${DEMO_PASSWORD})`);
  }

  if (await isEmpty('residents')) {
    const { defaultRt: rt, defaultRw: rw } = config;

    for (const r of RESIDENTS) {
      await pool.query(
        `INSERT INTO residents (name, greeting, house, house_key, rt, rw, phone, pin)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          r.name,
          r.greeting,
          r.house,
          toHouseKey(r.house),
          rt,
          rw,
          r.phone,
          buildPin({ rt, rw, house: r.house, name: r.name }),
        ],
      );
    }

    console.log(`[seed] ${RESIDENTS.length} warga`);
  }

  if (await isEmpty('contacts')) {
    for (const [i, [name, phone]] of CONTACTS.entries()) {
      await pool.query(
        'INSERT INTO contacts (name, phone, sort_order) VALUES ($1, $2, $3)',
        [name, phone, i],
      );
    }

    console.log(`[seed] ${CONTACTS.length} kontak pengurus`);
  }

  if (await isEmpty('faqs')) {
    for (const [index, [question, answer]] of seedData.faq.entries()) {
      await pool.query(
        'INSERT INTO faqs (question, answer, sort_order) VALUES ($1, $2, $3)',
        [question, answer, index],
      );
    }

    console.log(`[seed] ${seedData.faq.length} FAQ`);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  seed()
    .then(() => pool.end())
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}
