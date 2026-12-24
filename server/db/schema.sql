-- Skema database S3KITA (PostgreSQL 19).
-- Aman dijalankan berulang kali (IF NOT EXISTS).

CREATE TABLE IF NOT EXISTS neighborhood_units (
  id          SERIAL PRIMARY KEY,
  rt          TEXT        NOT NULL CHECK (rt ~ '^[0-9]{2}$'),
  rw          TEXT        NOT NULL CHECK (rw ~ '^[0-9]{2}$'),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT neighborhood_units_rt_rw_uq UNIQUE (rt, rw)
);

CREATE TABLE IF NOT EXISTS officer_accounts (
  id             SERIAL PRIMARY KEY,
  name           TEXT        NOT NULL CHECK (length(btrim(name)) > 0),
  role           TEXT        NOT NULL CHECK (role IN ('Administrator', 'RW', 'RT')),
  rw             TEXT        NOT NULL DEFAULT '' CHECK (rw ~ '^([0-9]{2})?$'),
  rt             TEXT        NOT NULL DEFAULT '' CHECK (rt ~ '^([0-9]{2})?$'),
  phone          TEXT        CHECK (phone IS NULL OR phone ~ '^[0-9]{8,15}$'),
  -- ID untuk masuk: administrator / ketuarw03 / ketuart05
  user_id        TEXT        NOT NULL UNIQUE,
  -- Hash bcrypt, bukan kata sandi asli.docker
  password_hash  TEXT        NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT officer_scope_chk CHECK (
    (role = 'Administrator' AND rw = '' AND rt = '') OR
    (role = 'RW'            AND rw <> '' AND rt = '') OR
    (role = 'RT'            AND rw <> '' AND rt <> '')
  )
);
CREATE UNIQUE INDEX IF NOT EXISTS officer_accounts_name_uq
  ON officer_accounts (lower(name));

CREATE TABLE IF NOT EXISTS residents (
  id          SERIAL PRIMARY KEY,
  name        TEXT        NOT NULL CHECK (length(btrim(name)) > 0),
  greeting    TEXT        NOT NULL DEFAULT '',            -- sapaan, mis. "Bu Sari"
  house       TEXT        NOT NULL CHECK (house ~ '^[A-Z0-9]{1,10}$'),
  house_key   TEXT        NOT NULL CHECK (house_key ~ '^[A-Z0-9]{4}$'), -- 4 karakter, dipakai di PIN
  rt          TEXT        NOT NULL DEFAULT '05' CHECK (rt ~ '^[0-9]{2}$'),
  rw          TEXT        NOT NULL DEFAULT '03' CHECK (rw ~ '^[0-9]{2}$'),
  phone       TEXT        CHECK (phone IS NULL OR phone ~ '^[0-9]{8,15}$'),
  -- PIN masuk warga: RT + RW + no. rumah (4 karakter) + huruf pertama nama.
  -- Disimpan apa adanya karena pengurus perlu melihat dan menyampaikannya.
  pin         TEXT        NOT NULL UNIQUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- Satu rumah, satu kepala keluarga.
  CONSTRAINT residents_house_uq UNIQUE (rt, rw, house_key)
);

INSERT INTO neighborhood_units (rt, rw)
SELECT DISTINCT rt, rw FROM residents
ON CONFLICT (rt, rw) DO NOTHING;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'residents_neighborhood_unit_fk'
  ) THEN
    ALTER TABLE residents
      ADD CONSTRAINT residents_neighborhood_unit_fk
      FOREIGN KEY (rt, rw) REFERENCES neighborhood_units (rt, rw);
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS contacts (
  id          SERIAL PRIMARY KEY,
  name        TEXT        NOT NULL CHECK (length(btrim(name)) > 0), -- nama & jabatan
  phone       TEXT        NOT NULL CHECK (phone ~ '^[0-9]{8,15}$'),
  sort_order  INTEGER     NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS announcements (
  id                    SERIAL PRIMARY KEY,
  title                 TEXT        NOT NULL CHECK (length(btrim(title)) > 0),
  body                  TEXT        NOT NULL CHECK (length(btrim(body)) > 0),
  category              TEXT        NOT NULL CHECK (category IN ('Penting', 'Umum')),
  valid_from            DATE        NOT NULL DEFAULT CURRENT_DATE,
  valid_until           DATE,
  pdf_attachment_name   TEXT,
  pdf_attachment_url    TEXT,
  created_by_officer_id INTEGER     REFERENCES officer_accounts(id) ON DELETE SET NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT announcements_validity_chk
    CHECK (valid_until IS NULL OR valid_until >= valid_from)
);
ALTER TABLE announcements
  ADD COLUMN IF NOT EXISTS pdf_attachment_name TEXT;

CREATE TABLE IF NOT EXISTS activities (
  id                    SERIAL PRIMARY KEY,
  name                  TEXT        NOT NULL CHECK (length(btrim(name)) > 0),
  activity_date         DATE        NOT NULL,
  start_time            TIME        NOT NULL,
  end_time              TIME,
  place                 TEXT        NOT NULL CHECK (length(btrim(place)) > 0),
  attendance_type       TEXT        NOT NULL CHECK (attendance_type IN ('Wajib', 'Opsional')),
  created_by_officer_id INTEGER     REFERENCES officer_accounts(id) ON DELETE SET NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT activities_time_chk CHECK (end_time IS NULL OR end_time > start_time)
);

CREATE TABLE IF NOT EXISTS attendance_confirmations (
  id             SERIAL PRIMARY KEY,
  activity_id    INTEGER     NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
  resident_id    INTEGER     NOT NULL REFERENCES residents(id) ON DELETE CASCADE,
  status         TEXT        NOT NULL CHECK (status IN ('Hadir', 'Tidak hadir')),
  confirmed_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT attendance_confirmations_activity_resident_uq UNIQUE (activity_id, resident_id)
);

CREATE TABLE IF NOT EXISTS meeting_results (
  id                    SERIAL PRIMARY KEY,
  activity_id           INTEGER     NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
  decision              TEXT        NOT NULL CHECK (length(btrim(decision)) > 0),
  follow_up             TEXT        NOT NULL DEFAULT '',
  created_by_officer_id INTEGER     REFERENCES officer_accounts(id) ON DELETE SET NULL,
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS meeting_results_activity_uq
  ON meeting_results (activity_id);

CREATE TABLE IF NOT EXISTS reports (
  id                      SERIAL PRIMARY KEY,
  resident_id             INTEGER     REFERENCES residents(id) ON DELETE SET NULL,
  title                   TEXT        NOT NULL CHECK (length(btrim(title)) > 0),
  description             TEXT        NOT NULL CHECK (length(btrim(description)) > 0),
  category                TEXT        NOT NULL CHECK (length(btrim(category)) > 0),
  location                TEXT        NOT NULL CHECK (length(btrim(location)) > 0),
  is_anonymous            BOOLEAN     NOT NULL DEFAULT FALSE,
  is_priority             BOOLEAN     NOT NULL DEFAULT FALSE,
  status                  TEXT        NOT NULL DEFAULT 'Diterima'
    CHECK (status IN ('Diterima', 'Diproses', 'Selesai')),
  created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS report_photos (
  id          SERIAL PRIMARY KEY,
  report_id   INTEGER     NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  photo_url   TEXT        NOT NULL CHECK (length(btrim(photo_url)) > 0),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS report_handling_history (
  id                      SERIAL PRIMARY KEY,
  report_id               INTEGER     NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  previous_status         TEXT        CHECK (previous_status IN ('Diterima', 'Diproses', 'Selesai')),
  new_status              TEXT        NOT NULL CHECK (new_status IN ('Diterima', 'Diproses', 'Selesai')),
  officer_note            TEXT        NOT NULL DEFAULT '',
  changed_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
  completion_photo_url    TEXT,
  handled_by_officer_id   INTEGER     REFERENCES officer_accounts(id) ON DELETE SET NULL,
  CONSTRAINT report_handling_status_change_chk
    CHECK (previous_status IS NULL OR previous_status <> new_status)
);

CREATE TABLE IF NOT EXISTS report_supports (
  id          SERIAL PRIMARY KEY,
  report_id   INTEGER     NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  resident_id INTEGER     NOT NULL REFERENCES residents(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT report_supports_report_resident_uq UNIQUE (report_id, resident_id)
);

CREATE TABLE IF NOT EXISTS faqs (
  id          SERIAL PRIMARY KEY,
  question    TEXT        NOT NULL CHECK (length(btrim(question)) > 0),
  answer      TEXT        NOT NULL CHECK (length(btrim(answer)) > 0),
  sort_order  INTEGER     NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE OR REPLACE FUNCTION touch_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY[
    'officer_accounts',
    'residents',
    'contacts',
    'announcements',
    'activities',
    'attendance_confirmations',
    'meeting_results',
    'reports',
    'faqs'
  ] LOOP
    IF NOT EXISTS (
      SELECT 1 FROM pg_trigger WHERE tgname = t || '_touch'
    ) THEN
      EXECUTE format(
        'CREATE TRIGGER %I BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION touch_updated_at()',
        t || '_touch', t
      );
    END IF;
  END LOOP;
END $$;
