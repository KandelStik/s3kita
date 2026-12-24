import { Icon } from '../ui/Icon.jsx';
import { PRIMARY_COLOR } from '../../constants/theme.js';

export const BackButton = ({ onNavigate }) => (
  <button
    onClick={() => onNavigate(null)}
    className="inline-flex items-center gap-1 text-sm font-semibold mb-3 -ml-1"
    style={{
      color: PRIMARY_COLOR,
    }}
  >
    <Icon name="chevron-left" size={18} />
    Kembali
  </button>
);
