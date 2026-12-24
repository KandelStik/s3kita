import { Button } from '../components/ui/Button.jsx';
import { Sheet } from '../components/ui/Sheet.jsx';

export function MessageModal({ app, modal: m }) {
  const { setModal } = app;

  return (
    <Sheet title={m.title} onClose={() => setModal(null)}>
      <p className="text-sm mb-4">{m.message}</p>
      <Button className="w-full" onClick={() => setModal(null)}>
        OK
      </Button>
    </Sheet>
  );
}
