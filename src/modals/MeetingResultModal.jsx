import { Button } from '../components/ui/Button.jsx';
import { Field } from '../components/ui/Field.jsx';
import { Sheet } from '../components/ui/Sheet.jsx';
import { INPUT_CLASS } from '../constants/theme.js';

export function MeetingResultModal({ app, modal: m }) {
  const { setModal, firstInput, setFirstInput, secondInput, setSecondInput, updateDb } =
    app;

  return (
    <Sheet title={'Hasil Rapat: ' + m.e.title} onClose={() => setModal(null)}>
      <Field label="Hasil keputusan (satu per baris)">
        <textarea
          value={firstInput}
          onChange={(e) => setFirstInput(e.target.value)}
          rows="4"
          className={INPUT_CLASS}
        />
      </Field>
      <Field label="Tindak lanjut (satu per baris)">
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
          const s = (t) =>
            t
              .split('\n')
              .map((z) => z.trim())
              .filter(Boolean);

          if (!s(firstInput).length) {
            return;
          }

          updateDb((d) => {
            d.ev.find((y) => y.id === m.e.id).res = {
              dec: s(firstInput),
              fu: s(secondInput),
            };
          });

          setModal(null);
        }}
      >
        Unggah
      </Button>
    </Sheet>
  );
}
