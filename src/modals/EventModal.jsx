import { Button } from '../components/ui/Button.jsx';
import { Field } from '../components/ui/Field.jsx';
import { Sheet } from '../components/ui/Sheet.jsx';
import { TODAY } from '../constants/config.js';
import { INPUT_CLASS } from '../constants/theme.js';

export function EventModal({ app, modal: m }) {
  const { setModal, updateDb, getNextId } = app;

  const x = m.x || {};

  return (
    <Sheet title={m.x ? 'Edit Kegiatan' : 'Buat Kegiatan'} onClose={() => setModal(null)}>
      <Field label="Nama kegiatan">
        <input id="et" defaultValue={x.title} className={INPUT_CLASS} />
      </Field>
      <Field label="Tanggal">
        <input
          id="ed"
          type="date"
          defaultValue={x.date || TODAY}
          className={INPUT_CLASS}
        />
      </Field>
      <div className="g2 grid grid-cols-2 gap-2">
        <Field label="Mulai">
          <input
            id="e1"
            type="time"
            defaultValue={(x.t1 || '19.00').replace('.', ':')}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Selesai">
          <input
            id="e2"
            type="time"
            defaultValue={(x.t2 || '21.00').replace('.', ':')}
            className={INPUT_CLASS}
          />
        </Field>
      </div>
      <Field label="Tempat">
        <input
          id="ep"
          defaultValue={x.place || ''}
          placeholder="mis. Balai RT 05"
          className={INPUT_CLASS}
        />
      </Field>
      <Field label="Jenis kegiatan">
        <select id="ey" defaultValue={x.type || 'Opsional'} className={INPUT_CLASS}>
          <option>Wajib</option>
          <option>Opsional</option>
        </select>
      </Field>
      <Button
        className="w-full"
        onClick={() => {
          const g = (i) => document.getElementById(i).value;

          if (!g('et').trim()) {
            return;
          }

          updateDb((d) => {
            const o = {
              title: g('et'),
              date: g('ed'),
              type: g('ey'),
              t1: g('e1').replace(':', '.'),
              t2: g('e2').replace(':', '.'),
              place: g('ep').trim() || 'Balai RT 05',
            };

            if (m.x) {
              Object.assign(
                d.ev.find((y) => y.id === x.id),
                o,
              );
            } else {
              d.ev.push({
                id: getNextId(d.ev),
                rsvp: {},
                res: null,
                ...o,
              });
            }
          });

          setModal(null);
        }}
      >
        Simpan
      </Button>
    </Sheet>
  );
}
