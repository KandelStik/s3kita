import { Icon } from '../ui/Icon.jsx';
import { PRIMARY_COLOR } from '../../constants/theme.js';

export function MenuGrid({ xs }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      {xs.map(([i, l, fn]) => (
        <button
          key={l}
          onClick={fn}
          className="bg-white border rounded-2xl p-4 text-left"
        >
          <div
            style={{
              color: PRIMARY_COLOR,
            }}
          >
            <Icon name={i} size={26} />
          </div>
          <div className="font-semibold text-sm mt-3">{l}</div>
        </button>
      ))}
    </div>
  );
}
