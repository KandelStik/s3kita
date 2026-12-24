import { Button } from '../components/ui/Button.jsx';
import { Sheet } from '../components/ui/Sheet.jsx';

export function DeleteReportModal({ app, modal: m }) {
  const { setModal, setPage, updateDb } = app;

  return (
    <Sheet title="Hapus laporan?" onClose={() => setModal(null)}>
      <p className="text-sm mb-4">
        Laporan "{m.r.title || m.r.text}" akan dihapus permanen.
      </p>
      <div className="grid grid-cols-2 gap-2">
        <Button outline onClick={() => setModal(null)}>
          Batal
        </Button>
        <Button
          className="!bg-red-600"
          onClick={() => {
            setPage(null);

            updateDb((d) => {
              d.rep = d.rep.filter((y) => y.id !== m.r.id);
            });

            setModal(null);
          }}
        >
          Ya, hapus
        </Button>
      </div>
    </Sheet>
  );
}
