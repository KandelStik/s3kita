import { PRIMARY_COLOR } from '../../constants/theme.js';

export const Tabs = ({ value, onChange, items }) => (
  <div className="flex border-b border-gray-200 mb-3">
    {items.map((i) => (
      <button
        key={i}
        onClick={() => onChange(i)}
        className={
          'flex-1 text-center py-2.5 whitespace-nowrap -mb-px border-b-2 ' +
          'tb ' +
          (value === i ? 'font-semibold' : 'border-transparent text-gray-500')
        }
        style={
          value === i
            ? {
                color: PRIMARY_COLOR,
                borderColor: PRIMARY_COLOR,
              }
            : {}
        }
      >
        {i}
      </button>
    ))}
  </div>
);
