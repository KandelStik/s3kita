import { Icon } from '../ui/Icon.jsx';
import { PRIMARY_COLOR } from '../../constants/theme.js';

export const SubPage = ({ title, onNavigate, children }) => (
  <div>
    <div
      className="text-white px-5 pt-6 pb-4 flex items-center gap-3"
      style={{
        background: PRIMARY_COLOR,
      }}
    >
      <button
        onClick={() => onNavigate(null)}
        aria-label="Kembali"
        className="-ml-1 p-1 flex items-center"
      >
        <Icon name="chevron-left" size={24} />
      </button>
      <h3>{title}</h3>
    </div>
    <div className="p-5">{children}</div>
  </div>
);
