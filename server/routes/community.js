import { Router } from 'express';

import { pool, query } from '../db/pool.js';
import { authenticate, requireOfficer } from '../lib/auth.js';
import { HttpError, parseId } from '../lib/validation.js';

export const communityRouter = Router();

const text = (value, label, { required = true, max = 5000 } = {}) => {
  const result = typeof value === 'string' ? value.trim() : '';

  if (required && !result) throw new HttpError(400, `${label} wajib diisi.`);
  if (result.length > max) throw new HttpError(400, `${label} terlalu panjang.`);

  return result;
};

const date = (value, label) => {
  const result = text(value, label, { max: 10 });

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(result) ||
    Number.isNaN(Date.parse(result)) ||
    new Date(`${result}T00:00:00Z`).toISOString().slice(0, 10) !== result
  ) {
    throw new HttpError(400, `${label} tidak valid.`);
  }

  return result;
};

const dataUrl = (value, label, type) => {
  if (value == null || value === '') return null;
  if (typeof value !== 'string' || value.length > 9_000_000) {
    throw new HttpError(400, `${label} maksimal 6 MB.`);
  }
  if (!value.startsWith(`data:${type};base64,`)) {
    throw new HttpError(400, `${label} memiliki format yang tidak valid.`);
  }

  return value;
};

const isOfficer = (req) => req.auth.kind === 'officer';

communityRouter.use(authenticate);

communityRouter.get('/', async (req, res) => {
  const [
    announcements,
    activities,
    attendance,
    results,
    reports,
    photos,
    history,
    supports,
    faqs,
    units,
  ] = await Promise.all([
    query('SELECT * FROM announcements ORDER BY valid_from DESC, id DESC'),
    query('SELECT * FROM activities ORDER BY activity_date DESC, id DESC'),
    query(
      `SELECT c.activity_id, c.status, r.id AS resident_id,
                COALESCE(NULLIF(r.greeting, ''), r.name) AS resident_name
         FROM attendance_confirmations c JOIN residents r ON r.id = c.resident_id`,
    ),
    query('SELECT * FROM meeting_results ORDER BY id'),
    query(
      `SELECT p.*, r.name AS resident_name, r.greeting AS resident_greeting, r.house
         FROM reports p
         LEFT JOIN residents r ON r.id = p.resident_id
         ORDER BY p.created_at DESC, p.id DESC`,
    ),
    query('SELECT report_id, photo_url FROM report_photos ORDER BY id'),
    query(
      `SELECT report_id, new_status, changed_at, completion_photo_url
         FROM report_handling_history ORDER BY changed_at, id`,
    ),
    query(
      `SELECT s.report_id, COALESCE(NULLIF(r.greeting, ''), r.name) AS resident_name
         FROM report_supports s JOIN residents r ON r.id = s.resident_id`,
    ),
    query('SELECT id, question, answer FROM faqs ORDER BY sort_order, id'),
    query('SELECT id, rt, rw FROM neighborhood_units ORDER BY rw, rt'),
  ]);

  const rowsBy = (rows, key) =>
    rows.reduce((grouped, row) => {
      (grouped[row[key]] ||= []).push(row);
      return grouped;
    }, {});
  const attendanceBy = rowsBy(attendance.rows, 'activity_id');
  const resultsBy = rowsBy(results.rows, 'activity_id');
  const photosBy = rowsBy(photos.rows, 'report_id');
  const historyBy = rowsBy(history.rows, 'report_id');
  const supportsBy = rowsBy(supports.rows, 'report_id');

  res.json({
    units: units.rows,
    ann: announcements.rows.map((row) => ({
      id: row.id,
      title: row.title,
      body: row.body,
      desc: row.body.slice(0, 70),
      cat: row.category,
      pub: row.valid_from,
      until: row.valid_until || row.valid_from,
      file: row.pdf_attachment_name || '',
      attachment: row.pdf_attachment_url || '',
    })),
    ev: activities.rows.map((row) => {
      const eventAttendance = attendanceBy[row.id] || [];
      const result = (resultsBy[row.id] || [])[0];

      return {
        id: row.id,
        title: row.name,
        date: row.activity_date,
        t1: row.start_time.slice(0, 5).replace(':', '.'),
        t2: row.end_time ? row.end_time.slice(0, 5).replace(':', '.') : '',
        place: row.place,
        type: row.attendance_type,
        rsvp: Object.fromEntries(
          eventAttendance.map((item) => [item.resident_name, item.status === 'Hadir']),
        ),
        res: result
          ? {
              dec: result.decision.split('\n').filter(Boolean),
              fu: result.follow_up.split('\n').filter(Boolean),
            }
          : null,
      };
    }),
    rep: reports.rows.map((row) => {
      const reportHistory = historyBy[row.id] || [];
      const latestHistory = reportHistory[reportHistory.length - 1];
      const isOwner =
        req.auth.kind === 'resident' && row.resident_id === req.auth.resident.id;
      const progress = Object.fromEntries(
        reportHistory.map((item) => [
          item.new_status,
          item.changed_at.toISOString().slice(0, 10),
        ]),
      );

      return {
        id: row.id,
        title: row.title,
        text: row.description,
        cat: row.category,
        loc: row.location,
        anon: row.is_anonymous,
        by: row.is_anonymous
          ? 'Anonim'
          : row.resident_greeting || row.resident_name || 'Warga',
        own: isOwner ? row.resident_greeting || row.resident_name : '',
        ownH: isOwner ? row.house.padStart(4, '0').slice(-4) : '',
        status: row.status,
        note: latestHistory?.officer_note || '',
        prio: row.is_priority,
        date: row.created_at.toISOString().slice(0, 10),
        photos: (photosBy[row.id] || []).map((item) => item.photo_url),
        doneFoto:
          [...reportHistory].reverse().find((item) => item.completion_photo_url)
            ?.completion_photo_url || '',
        prog: progress,
        votes: (supportsBy[row.id] || []).map((item) => item.resident_name),
      };
    }),
    faq: faqs.rows.map((row) => [row.question, row.answer, row.id]),
  });
});

communityRouter.post('/announcements', requireOfficer, async (req, res) => {
  const title = text(req.body?.title, 'Judul');
  const body = text(req.body?.body, 'Isi');
  const category = text(req.body?.category, 'Kategori', { max: 20 });
  const validFrom = date(req.body?.validFrom, 'Tanggal mulai');
  const validUntil = req.body?.validUntil
    ? date(req.body.validUntil, 'Masa berlaku')
    : null;
  const attachment = dataUrl(req.body?.attachment, 'Lampiran PDF', 'application/pdf');
  const filename = text(req.body?.filename, 'Nama file', { max: 255 });

  if (!['Penting', 'Umum'].includes(category))
    throw new HttpError(400, 'Kategori tidak valid.');
  if (!attachment || !filename.toLowerCase().endsWith('.pdf')) {
    throw new HttpError(400, 'Lampiran PDF wajib diunggah.');
  }

  const { rows } = await query(
    `INSERT INTO announcements
       (title, body, category, valid_from, valid_until, pdf_attachment_name,
        pdf_attachment_url, created_by_officer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
    [
      title,
      body,
      category,
      validFrom,
      validUntil,
      filename,
      attachment,
      req.auth.officer.id,
    ],
  );
  res.status(201).json({ id: rows[0].id });
});

communityRouter.put('/announcements/:id', requireOfficer, async (req, res) => {
  const id = parseId(req.params.id);
  const title = text(req.body?.title, 'Judul');
  const body = text(req.body?.body, 'Isi');
  const category = text(req.body?.category, 'Kategori', { max: 20 });
  const validFrom = date(req.body?.validFrom, 'Tanggal mulai');
  const validUntil = req.body?.validUntil
    ? date(req.body.validUntil, 'Masa berlaku')
    : null;
  const attachment = req.body?.attachment
    ? dataUrl(req.body.attachment, 'Lampiran PDF', 'application/pdf')
    : null;
  const filename = req.body?.filename
    ? text(req.body.filename, 'Nama file', { max: 255 })
    : null;

  if (!['Penting', 'Umum'].includes(category))
    throw new HttpError(400, 'Kategori tidak valid.');
  const { rowCount } = await query(
    `UPDATE announcements SET title=$1, body=$2, category=$3, valid_from=$4, valid_until=$5,
       pdf_attachment_name=COALESCE($6, pdf_attachment_name),
       pdf_attachment_url=COALESCE($7, pdf_attachment_url)
     WHERE id=$8`,
    [title, body, category, validFrom, validUntil, filename, attachment, id],
  );
  if (!rowCount) throw new HttpError(404, 'Pengumuman tidak ditemukan.');
  res.status(204).end();
});

communityRouter.post('/activities', requireOfficer, async (req, res) => {
  const name = text(req.body?.name, 'Nama kegiatan');
  const activityDate = date(req.body?.date, 'Tanggal');
  const startTime = text(req.body?.startTime, 'Jam mulai', { max: 5 });
  const endTime = req.body?.endTime
    ? text(req.body.endTime, 'Jam selesai', { max: 5 })
    : null;
  const place = text(req.body?.place, 'Tempat', { max: 255 });
  const attendanceType = text(req.body?.attendanceType, 'Jenis kegiatan', { max: 20 });
  if (!/^\d{2}:\d{2}$/.test(startTime) || (endTime && !/^\d{2}:\d{2}$/.test(endTime))) {
    throw new HttpError(400, 'Jam kegiatan tidak valid.');
  }
  if (!['Wajib', 'Opsional'].includes(attendanceType)) {
    throw new HttpError(400, 'Jenis kegiatan tidak valid.');
  }
  const { rows } = await query(
    `INSERT INTO activities (name, activity_date, start_time, end_time, place, attendance_type,
                             created_by_officer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
    [name, activityDate, startTime, endTime, place, attendanceType, req.auth.officer.id],
  );
  res.status(201).json({ id: rows[0].id });
});

communityRouter.put('/activities/:id', requireOfficer, async (req, res) => {
  const id = parseId(req.params.id);
  const name = text(req.body?.name, 'Nama kegiatan');
  const activityDate = date(req.body?.date, 'Tanggal');
  const startTime = text(req.body?.startTime, 'Jam mulai', { max: 5 });
  const endTime = req.body?.endTime
    ? text(req.body.endTime, 'Jam selesai', { max: 5 })
    : null;
  const place = text(req.body?.place, 'Tempat', { max: 255 });
  const attendanceType = text(req.body?.attendanceType, 'Jenis kegiatan', { max: 20 });
  if (!/^\d{2}:\d{2}$/.test(startTime) || (endTime && !/^\d{2}:\d{2}$/.test(endTime))) {
    throw new HttpError(400, 'Jam kegiatan tidak valid.');
  }
  if (!['Wajib', 'Opsional'].includes(attendanceType)) {
    throw new HttpError(400, 'Jenis kegiatan tidak valid.');
  }
  const { rowCount } = await query(
    `UPDATE activities SET name=$1, activity_date=$2, start_time=$3, end_time=$4,
       place=$5, attendance_type=$6 WHERE id=$7`,
    [name, activityDate, startTime, endTime, place, attendanceType, id],
  );
  if (!rowCount) throw new HttpError(404, 'Kegiatan tidak ditemukan.');
  res.status(204).end();
});

communityRouter.put('/activities/:id/attendance', async (req, res) => {
  if (req.auth.kind !== 'resident')
    throw new HttpError(403, 'Hanya warga yang dapat mengonfirmasi.');
  const id = parseId(req.params.id);
  if (typeof req.body?.present !== 'boolean')
    throw new HttpError(400, 'Status kehadiran tidak valid.');
  const { rowCount } = await query('SELECT id FROM activities WHERE id=$1', [id]);
  if (!rowCount) throw new HttpError(404, 'Kegiatan tidak ditemukan.');
  await query(
    `INSERT INTO attendance_confirmations (activity_id, resident_id, status)
     VALUES ($1, $2, $3)
     ON CONFLICT (activity_id, resident_id)
     DO UPDATE SET status=EXCLUDED.status, updated_at=now()`,
    [id, req.auth.resident.id, req.body.present ? 'Hadir' : 'Tidak hadir'],
  );
  res.status(204).end();
});

communityRouter.put('/activities/:id/result', requireOfficer, async (req, res) => {
  const id = parseId(req.params.id);
  const decision = text(req.body?.decision, 'Keputusan');
  const followUp = text(req.body?.followUp || '', 'Tindak lanjut', { required: false });
  const { rowCount } = await query('SELECT id FROM activities WHERE id=$1', [id]);
  if (!rowCount) throw new HttpError(404, 'Kegiatan tidak ditemukan.');
  await query(
    `INSERT INTO meeting_results (activity_id, decision, follow_up, created_by_officer_id)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (activity_id) DO UPDATE
       SET decision=EXCLUDED.decision, follow_up=EXCLUDED.follow_up,
           created_by_officer_id=EXCLUDED.created_by_officer_id, updated_at=now()`,
    [id, decision, followUp, req.auth.officer.id],
  );
  res.status(204).end();
});

communityRouter.post('/reports', async (req, res) => {
  const title = text(req.body?.title, 'Judul');
  const description = text(req.body?.description || title, 'Isi laporan');
  const category = text(req.body?.category, 'Kategori', { max: 100 });
  const location = text(req.body?.location, 'Lokasi', { max: 500 });
  const isAnonymous = req.body?.anonymous === true;
  if (req.auth.kind !== 'resident') {
    throw new HttpError(403, 'Laporan hanya dapat dibuat oleh warga.');
  }
  const photo = dataUrl(req.body?.photo, 'Foto laporan', 'image/jpeg');

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const report = await client.query(
      `INSERT INTO reports (resident_id, title, description, category, location, is_anonymous)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [req.auth.resident.id, title, description, category, location, isAnonymous],
    );
    if (photo) {
      await client.query(
        'INSERT INTO report_photos (report_id, photo_url) VALUES ($1, $2)',
        [report.rows[0].id, photo],
      );
    }
    await client.query(
      `INSERT INTO report_handling_history (report_id, previous_status, new_status)
       VALUES ($1, NULL, 'Diterima')`,
      [report.rows[0].id],
    );
    await client.query('COMMIT');
    res.status(201).json({ id: report.rows[0].id });
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
});

communityRouter.put('/reports/:id', async (req, res) => {
  if (req.auth.kind !== 'resident')
    throw new HttpError(403, 'Hanya pemilik laporan yang dapat mengubahnya.');
  const id = parseId(req.params.id);
  const title = text(req.body?.title, 'Judul');
  const description = text(req.body?.description || req.body?.title, 'Isi laporan');
  const category = text(req.body?.category, 'Kategori', { max: 100 });
  const location = text(req.body?.location, 'Lokasi', { max: 500 });
  const anonymous = req.body?.anonymous === true;
  const photo = req.body?.photo
    ? dataUrl(req.body.photo, 'Foto laporan', 'image/jpeg')
    : null;
  const { rowCount } = await query(
    `UPDATE reports SET title=$1, description=$2, category=$3, location=$4, is_anonymous=$5
     WHERE id=$6 AND resident_id=$7`,
    [title, description, category, location, anonymous, id, req.auth.resident.id],
  );
  if (!rowCount)
    throw new HttpError(404, 'Laporan tidak ditemukan atau tidak dapat diubah.');
  if (photo) {
    await query('DELETE FROM report_photos WHERE report_id=$1', [id]);
    await query('INSERT INTO report_photos (report_id, photo_url) VALUES ($1, $2)', [
      id,
      photo,
    ]);
  }
  res.status(204).end();
});

communityRouter.delete('/reports/:id', async (req, res) => {
  const id = parseId(req.params.id);
  const params = isOfficer(req) ? [id] : [id, req.auth.resident.id];
  const { rowCount } = await query(
    `DELETE FROM reports WHERE id=$1 ${isOfficer(req) ? '' : 'AND resident_id=$2'}`,
    params,
  );
  if (!rowCount) throw new HttpError(404, 'Laporan tidak ditemukan.');
  res.status(204).end();
});

communityRouter.put('/reports/:id/priority', requireOfficer, async (req, res) => {
  const id = parseId(req.params.id);
  if (typeof req.body?.priority !== 'boolean')
    throw new HttpError(400, 'Prioritas tidak valid.');
  const { rowCount } = await query('UPDATE reports SET is_priority=$1 WHERE id=$2', [
    req.body.priority,
    id,
  ]);
  if (!rowCount) throw new HttpError(404, 'Laporan tidak ditemukan.');
  res.status(204).end();
});

communityRouter.put('/reports/:id/handling', requireOfficer, async (req, res) => {
  const id = parseId(req.params.id);
  const nextStatus = text(req.body?.status, 'Status', { max: 20 });
  const note = text(req.body?.note || '', 'Catatan', { required: false });
  const completionPhoto = req.body?.completionPhoto
    ? dataUrl(req.body.completionPhoto, 'Foto selesai', 'image/jpeg')
    : null;
  if (!['Diterima', 'Diproses', 'Selesai'].includes(nextStatus)) {
    throw new HttpError(400, 'Status laporan tidak valid.');
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const current = await client.query(
      'SELECT status FROM reports WHERE id=$1 FOR UPDATE',
      [id],
    );
    if (!current.rows[0]) throw new HttpError(404, 'Laporan tidak ditemukan.');
    if (current.rows[0].status === nextStatus) {
      await client.query(
        `UPDATE report_handling_history
         SET officer_note=$1, completion_photo_url=COALESCE($2, completion_photo_url),
             handled_by_officer_id=$3
         WHERE id = (
           SELECT id FROM report_handling_history WHERE report_id=$4
           ORDER BY changed_at DESC, id DESC LIMIT 1
         )`,
        [note, completionPhoto, req.auth.officer.id, id],
      );
    } else {
      await client.query('UPDATE reports SET status=$1, updated_at=now() WHERE id=$2', [
        nextStatus,
        id,
      ]);
      await client.query(
        `INSERT INTO report_handling_history
           (report_id, previous_status, new_status, officer_note, completion_photo_url, handled_by_officer_id)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          id,
          current.rows[0].status,
          nextStatus,
          note,
          completionPhoto,
          req.auth.officer.id,
        ],
      );
    }
    await client.query('COMMIT');
    res.status(204).end();
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
});

communityRouter.put('/reports/:id/support', async (req, res) => {
  if (req.auth.kind !== 'resident')
    throw new HttpError(403, 'Hanya warga yang dapat mendukung laporan.');
  const id = parseId(req.params.id);
  if (typeof req.body?.supported !== 'boolean')
    throw new HttpError(400, 'Dukungan tidak valid.');
  if (req.body.supported) {
    await query(
      `INSERT INTO report_supports (report_id, resident_id) VALUES ($1, $2)
       ON CONFLICT (report_id, resident_id) DO NOTHING`,
      [id, req.auth.resident.id],
    );
  } else {
    await query('DELETE FROM report_supports WHERE report_id=$1 AND resident_id=$2', [
      id,
      req.auth.resident.id,
    ]);
  }
  res.status(204).end();
});

communityRouter.post('/faqs', requireOfficer, async (req, res) => {
  const question = text(req.body?.question, 'Pertanyaan');
  const answer = text(req.body?.answer, 'Jawaban');
  const { rows } = await query(
    'INSERT INTO faqs (question, answer, sort_order) VALUES ($1, $2, $3) RETURNING id',
    [question, answer, Number(req.body?.sortOrder) || 0],
  );
  res.status(201).json({ id: rows[0].id });
});

communityRouter.put('/faqs/:id', requireOfficer, async (req, res) => {
  const id = parseId(req.params.id);
  const question = text(req.body?.question, 'Pertanyaan');
  const answer = text(req.body?.answer, 'Jawaban');
  const { rowCount } = await query('UPDATE faqs SET question=$1, answer=$2 WHERE id=$3', [
    question,
    answer,
    id,
  ]);
  if (!rowCount) throw new HttpError(404, 'Informasi umum tidak ditemukan.');
  res.status(204).end();
});

communityRouter.delete('/faqs/:id', requireOfficer, async (req, res) => {
  const { rowCount } = await query('DELETE FROM faqs WHERE id=$1', [
    parseId(req.params.id),
  ]);
  if (!rowCount) throw new HttpError(404, 'Informasi umum tidak ditemukan.');
  res.status(204).end();
});
