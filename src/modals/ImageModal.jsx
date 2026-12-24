import { Sheet } from '../components/ui/Sheet.jsx';

export function ImageModal({ app, modal: m }) {
  const { setModal } = app;

  return (
    <Sheet title="Foto" onClose={() => setModal(null)}>
      <img src={m.src} className="w-full rounded-xl" />
    </Sheet>
  );
}
