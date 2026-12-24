import { Button } from '../components/ui/Button.jsx';
import { Field } from '../components/ui/Field.jsx';
import { Sheet } from '../components/ui/Sheet.jsx';
import { TODAY } from '../constants/config.js';
import { INPUT_CLASS } from '../constants/theme.js';
import { readImageFile } from '../utils/image.js';

export function ProcessReportModal({ app, modal: m }) {
  const {
    setModal,
    firstInput,
    setFirstInput,
    setPhoto,
    photo,
    secondInput,
    setSecondInput,
    updateDb,
  } = app;

  return (
    <Sheet title="Proses laporan" onClose={() => setModal(null)}>
      <p className="text-sm mb-3">{m.r.title || m.r.text}</p>
      <Field label="Tahap penanganan">
        <select
          value={firstInput}
          onChange={(e) => setFirstInput(e.target.value)}
          className={INPUT_CLASS}
        >
          {['Diterima', 'Diproses', 'Selesai'].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </Field>
      {firstInput === 'Selesai' && (
        <Field label="Foto penyelesaian">
          <input
            type="file"
            accept="image/*"
            onChange={(e) => readImageFile(e.target.files[0], setPhoto)}
            className="mt-1 text-xs"
          />
          {photo && <img src={photo} className="mt-2 rounded-xl h-24" />}
        </Field>
      )}
      <Field label="Catatan tindak lanjut (terlihat warga)">
        <textarea
          value={secondInput}
          onChange={(e) => setSecondInput(e.target.value)}
          rows="3"
          className={INPUT_CLASS}
        />
      </Field>
      <Button
        className="w-full"
        onClick={() => {
          updateDb((d) => {
            const x = d.rep.find((y) => y.id === m.r.id);

            x.status = firstInput;
            x.note = secondInput;
            x.prog = x.prog || {};
            x.prog[firstInput] = x.prog[firstInput] || TODAY;

            if (firstInput === 'Selesai' && photo) {
              x.doneFoto = photo;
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
