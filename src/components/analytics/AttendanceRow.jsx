import { ATTENDANCE_BADGE } from '../../constants/config.js';
import { PRIMARY_COLOR } from '../../constants/theme.js';

export const AttendanceRow = ({ row }) => (
  <div className="py-2 border-b last:border-0">
    <div className="flex items-center justify-between gap-2">
      <span className="text-sm font-medium min-w-0 truncate">{row.n}</span>
      <span className={'pill shrink-0 ' + ATTENDANCE_BADGE[row.lbl]}>{row.lbl}</span>
    </div>
    <div className="flex items-center gap-2 mt-1">
      <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
        <div
          className="h-2 rounded-full"
          style={{
            width: row.pct + '%',
            background: row.lbl === 'Jarang hadir' ? '#dc2626' : PRIMARY_COLOR,
          }}
        />
      </div>
      <span className="text-xs text-gray-600 shrink-0">
        {row.h}/{row.tot}
        {' hadir · '}
        {row.pct}%
      </span>
    </div>
    {row.wjMiss > 0 && (
      <div className="text-xs text-gray-500 mt-0.5">
        {'Kegiatan wajib terlewat: '}
        {row.wjMiss}
        {' dari '}
        {row.wj}
      </div>
    )}
  </div>
);
