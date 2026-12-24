import { Button } from '../components/ui/Button.jsx';
import { Field } from '../components/ui/Field.jsx';
import { Sheet } from '../components/ui/Sheet.jsx';
import { REPORT_CATEGORIES, TODAY } from '../constants/config.js';
import { INPUT_CLASS, PRIMARY_COLOR } from '../constants/theme.js';
import { readImageFile } from '../utils/image.js';

export function ReportFormModal({ app, modal: m }) {
  const { photo, setModal, setError, setPhoto, error, user, updateDb, getNextId } = app;

  const x = m.r || {};
  const foto = photo || (x.photos || [])[0];

  return (
    <Sheet
      title={m.r ? 'Edit Laporan' : 'Buat Laporan'}
      onClose={() => {
        setModal(null);
        setError('');
      }}
    >
      <p className="text-xs text-gray-500 mb-3">
        Isi data dengan jelas agar pengurus dapat menindaklanjuti.
      </p>
      <Field label="Kategori">
        <select id="c" defaultValue={x.cat || 'Jalan'} className={INPUT_CLASS}>
          {REPORT_CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </Field>
      <Field label="Judul laporan">
        <input
          id="jd"
          defaultValue={x.title}
          className={INPUT_CLASS}
          placeholder="mis. Jalan berlubang di depan Balai RT"
        />
      </Field>
      <Field label="Ceritakan masalahnya">
        <textarea id="t" defaultValue={x.text} rows="3" className={INPUT_CLASS} />
      </Field>
      <Field label="Lokasi">
        <input id="l" defaultValue={x.loc} className={INPUT_CLASS} />
      </Field>
      <label className="block border border-dashed rounded-xl p-3 text-center text-sm mb-3 cursor-pointer">
        {foto ? (
          <>
            <img src={foto} className="h-24 mx-auto rounded-lg" />
            <span className="block mt-1">Ganti foto</span>
          </>
        ) : (
          '+ Tambahkan Foto'
        )}
        <input
          type="file"
          accept="image/*"
          onChange={(e) => readImageFile(e.target.files[0], setPhoto)}
          className="hidden"
        />
      </label>
      <label className="flex items-start gap-3 border rounded-xl p-3 mb-4 cursor-pointer">
        <input
          id="an"
          type="checkbox"
          defaultChecked={!!x.anon}
          className="mt-0.5 w-5 h-5 shrink-0"
          style={{
            accentColor: PRIMARY_COLOR,
          }}
        />
        <span>
          <span className="block text-sm font-semibold">Kirim sebagai anonim</span>
          <span className="block text-xs text-gray-500">
            Nama Anda tidak ditampilkan kepada pengurus maupun warga lain.
          </span>
        </span>
      </label>
      {error && <p className="text-red-600 text-sm mb-2">{error}</p>}
      <Button
        className="w-full"
        onClick={() => {
          const g = (i) => document.getElementById(i).value.trim();
          const jd = g('jd');
          const l = g('l');

          if (!jd || !l) {
            setError('Judul laporan dan lokasi wajib diisi.');

            return;
          }

          const anon = document.getElementById('an').checked;

          const o = {
            cat: g('c'),
            title: jd,
            text: g('t'),
            loc: l,
            anon,
            by: anon ? 'Anonim' : user.name,
            own: user.name,
            ownH: user.house || '',
          };

          updateDb((d) => {
            if (m.r) {
              const y = d.rep.find((z) => z.id === m.r.id);

              Object.assign(y, o);

              if (photo) {
                y.photos = [photo, ...(y.photos || []).slice(1)];
              }
            } else {
              d.rep.push({
                id: getNextId(d.rep),
                ...o,
                status: 'Diterima',
                note: '',
                votes: [],
                prio: false,
                date: TODAY,
                photos: photo ? [photo] : [],
                prog: {},
              });
            }
          });

          setError('');

          setModal({
            type: 'msg',
            title: m.r ? 'Perubahan Disimpan' : 'Laporan Terkirim',
            message: m.r
              ? 'Laporan Anda sudah diperbarui.'
              : 'Terima kasih, laporan Anda diterima pengurus.',
          });
        }}
      >
        {m.r ? 'Simpan Perubahan' : 'Kirim Laporan'}
      </Button>
    </Sheet>
  );
}
