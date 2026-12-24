import { IconLabel } from '../components/ui/IconLabel.jsx';
import { Sheet } from '../components/ui/Sheet.jsx';

export function AttendanceModal({ app, modal: m }) {
  const { db, setModal } = app;

  const e = db.ev.find((y) => y.id === m.id);
  const en = Object.entries(e.rsvp);
  const H = en.filter((x) => x[1]).map((x) => x[0]);
  const T = en.filter((x) => !x[1]).map((x) => x[0]);
  const N = db.warga.map((p) => p.sapa || p.nama).filter((n) => !(n in e.rsvp));

  const Ls = (t, l) => (
    <>
      <h4 className="mt-4 mb-1 flex items-center gap-2">
        {t}
        <span>({l.length})</span>
      </h4>
      {l.length ? (
        l.map((n) => (
          <div key={n} className="text-sm py-1 border-b">
            {n}
          </div>
        ))
      ) : (
        <div className="text-sm text-gray-500">-</div>
      )}
    </>
  );

  return (
    <Sheet title={e.title} onClose={() => setModal(null)}>
      {Ls(IconLabel('circle-check', 'text-green-700', 'Hadir'), H)}
      {Ls(IconLabel('circle-x', 'text-red-600', 'Tidak hadir'), T)}
      {Ls(IconLabel('clock', 'text-gray-500', 'Belum konfirmasi'), N)}
    </Sheet>
  );
}
