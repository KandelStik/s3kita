export const HorizontalBars = ({ rows, color, max, suffix = '' }) =>
  rows.map(([l, n]) => (
    <div key={l} className="flex items-center gap-2 mb-1.5 text-xs">
      <span className="w-24 shrink-0 text-gray-600 truncate">{l}</span>
      <div className="flex-1 bg-gray-100 rounded-full h-3 overflow-hidden">
        <div
          className="h-3 rounded-full"
          style={{
            width: Math.max(n ? 4 : 0, (n / Math.max(1, max)) * 100) + '%',
            background: typeof color === 'function' ? color(l) : color,
          }}
        />
      </div>
      <span className="min-w-[1.75rem] shrink-0 text-right font-semibold">
        {n}
        {suffix}
      </span>
    </div>
  ));
