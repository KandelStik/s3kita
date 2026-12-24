import { Button } from '../components/ui/Button.jsx';
import { Field } from '../components/ui/Field.jsx';
import { Sheet } from '../components/ui/Sheet.jsx';
import { TODAY } from '../constants/config.js';
import { INPUT_CLASS } from '../constants/theme.js';

export function AnnouncementModal({ app, modal: m }) {
  const { setModal, updateDb, getNextId } = app;

  const x = m.x || {};

  return (
    <Sheet
      title={m.x ? 'Edit Pengumuman' : 'Buat Pengumuman'}
      onClose={() => setModal(null)}
    >
      <Field label="Judul">
        <input id="ti" defaultValue={x.title} className={INPUT_CLASS} />
      </Field>
      <Field label="Kategori">
        <select id="ca" defaultValue={x.cat || 'Umum'} className={INPUT_CLASS}>
          <option>Penting</option>
          <option>Umum</option>
        </select>
      </Field>
      <Field label="Isi">
        <textarea id="bo" defaultValue={x.body} rows="4" className={INPUT_CLASS} />
      </Field>
      <Field label="Berlaku sampai">
        <input
          id="un"
          type="date"
          defaultValue={x.until || '2026-12-31'}
          className={INPUT_CLASS}
        />
      </Field>
      <Field label="Lampiran PDF (wajib)">
        <input
          id="fi"
          type="file"
          accept="application/pdf"
          className="mt-1 text-xs"
          onChange={(e) => {
            const file = e.target.files[0];
            if (
              file &&
              (file.type !== 'application/pdf' || file.size > 6 * 1024 * 1024)
            ) {
              e.target.value = '';
              setModal({
                type: 'msg',
                title: 'File PDF tidak valid',
                message: 'Pilih file PDF berukuran maksimal 6 MB.',
              });
            }
          }}
        />
      </Field>
      <Button
        className="w-full"
        onClick={async () => {
          const g = (i) => document.getElementById(i).value;

          if (!g('ti').trim()) {
            return;
          }

          const fl = document.getElementById('fi').files[0];

          if (!fl && !x.file) {
            setModal({
              type: 'msg',
              title: 'Lampiran PDF wajib',
              message: 'Pengumuman harus disertai file PDF.',
            });

            return;
          }

          let attachment = x.attachment;
          if (fl) {
            try {
              attachment = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = () => reject(new Error('File PDF tidak dapat dibaca.'));
                reader.readAsDataURL(fl);
              });
            } catch (e) {
              setModal({
                type: 'msg',
                title: 'Lampiran tidak dapat dibaca',
                message: e.message,
              });
              return;
            }
          }

          const saved = await updateDb((d) => {
            const o = {
              title: g('ti'),
              cat: g('ca'),
              body: g('bo'),
              desc: g('bo').slice(0, 70),
              until: g('un'),
              file: fl ? fl.name : x.file,
              attachment,
            };

            if (m.x) {
              Object.assign(
                d.ann.find((y) => y.id === x.id),
                o,
              );
            } else {
              d.ann.push({
                id: getNextId(d.ann),
                pub: TODAY,
                ...o,
              });
            }
          });

          if (saved) setModal(null);
        }}
      >
        Simpan
      </Button>
    </Sheet>
  );
}
