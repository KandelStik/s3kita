import { Icon } from './Icon.jsx';

export const Sheet = ({ title, onClose, children }) => (
  <div
    className="fixed inset-0 z-50 flex items-end justify-center bg-black/40"
    onClick={onClose}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      className="bg-white w-full max-w-[430px] rounded-t-3xl p-5 max-h-[90vh] overflow-y-auto"
    >
      <div className="flex justify-between mb-3">
        <h3 className="font-bold text-lg">{title}</h3>
        <button onClick={onClose} aria-label="Tutup" className="text-gray-400 p-1 -mr-1">
          <Icon name="x" size={22} />
        </button>
      </div>
      {children}
    </div>
  </div>
);
