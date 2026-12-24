import { Button } from '../ui/Button.jsx';

export const OwnerActions = ({ report, onEdit, onDelete }) => (
  <div onClick={(e) => e.stopPropagation()} className="grid grid-cols-2 gap-2 mt-3">
    <Button outline className="!py-1.5" onClick={() => onEdit(report)}>
      Edit
    </Button>
    <Button
      outline
      className="!py-1.5 !text-red-600 !border-red-300"
      onClick={() => onDelete(report)}
    >
      Hapus
    </Button>
  </div>
);
