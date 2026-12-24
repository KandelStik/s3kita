import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { pool } from './pool.js';
import { config } from '../lib/config.js';

const dir = path.dirname(fileURLToPath(import.meta.url));

export async function migrate() {
  await pool.query(fs.readFileSync(path.join(dir, 'schema.sql'), 'utf8'));
  await pool.query(
    `INSERT INTO neighborhood_units (rt, rw) VALUES ($1, $2)
     ON CONFLICT (rt, rw) DO NOTHING`,
    [config.defaultRt.padStart(2, '0'), config.defaultRw.padStart(2, '0')],
  );
  console.log('[db] skema siap');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  migrate()
    .then(() => pool.end())
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}
