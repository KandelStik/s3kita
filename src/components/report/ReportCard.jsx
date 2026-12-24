import { OwnerActions } from './OwnerActions.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { Icon } from '../ui/Icon.jsx';
import { IconBox } from '../ui/IconBox.jsx';
import { PRIMARY_COLOR } from '../../constants/theme.js';
import { formatDate } from '../../utils/format.js';
import { getReporterName, isOwnReport } from '../../utils/report.js';

export function ReportCard({
  report,
  role,
  user,
  updateDb,
  onProcess,
  open,
  onEdit,
  onDelete,
}) {
  const hasVoted = report.votes.includes(user.name);

  return (
    <div
      onClick={() => open(report.id)}
      className={
        'cursor-pointer bg-white rounded-2xl p-4 mb-3 shadow-sm ' +
        (report.prio && role === 'admin' ? 'border-2 border-amber-400' : 'border')
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 mb-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {report.prio && role === 'admin' && (
            <span className="pill gap-1 bg-amber-100 text-amber-800">
              <Icon name="star" size={13} fill="currentColor" />
              Prioritas Utama
            </span>
          )}
          <Badge label={report.status} />
        </div>
        <span className="meta text-gray-500 shrink-0">{formatDate(report.date)}</span>
      </div>
      <div
        className="font-semibold"
        style={{
          fontSize: '1rem',
          lineHeight: '1.35rem',
        }}
      >
        {report.title || report.text}
      </div>
      <div className="meta text-gray-500 mt-1.5 flex items-center gap-2">
        <IconBox name="tag" />
        <span>{report.cat}</span>
      </div>
      <div className="meta text-gray-500 mt-0.5 flex items-center gap-2">
        <IconBox name="map-pin" />
        <span>
          {report.loc}
          {' · '}
          {getReporterName(report, user)}
        </span>
      </div>
      {report.note && (
        <div className="mt-3 meta bg-green-50 rounded-lg px-3 py-2">{report.note}</div>
      )}
      {role === 'admin' && (
        <div className="mt-3 meta font-medium text-gray-700">
          {report.votes.length}
          {' warga mendukung laporan'}
        </div>
      )}
      {role === 'warga' ? (
        <div
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-2.5 mt-3"
        >
          <button
            onClick={() =>
              updateDb((d) => {
                const x = d.rep.find((y) => y.id === report.id);

                x.votes = hasVoted
                  ? x.votes.filter((n) => n !== user.name)
                  : [...x.votes, user.name];
              })
            }
            className={
              'h-8 px-3 rounded-full border text-sm flex items-center ' +
              (hasVoted ? 'text-white' : '')
            }
            style={
              hasVoted
                ? {
                    background: PRIMARY_COLOR,
                  }
                : {
                    color: PRIMARY_COLOR,
                  }
            }
            aria-label="Dukung laporan"
          >
            <Icon name="thumbs-up" size={18} />
          </button>
          <span className="meta text-gray-600">
            {report.votes.length}
            {' warga mendukung laporan'}
          </span>
        </div>
      ) : (
        <div
          onClick={(e) => e.stopPropagation()}
          className={
            'grid gap-2 mt-3 ' +
            (report.status !== 'Selesai' ? 'grid-cols-2' : 'grid-cols-1')
          }
        >
          <Button
            outline
            className="w-full min-w-0 min-h-[2.75rem] !px-2 text-center leading-tight"
            onClick={() =>
              updateDb((d) => {
                const x = d.rep.find((y) => y.id === report.id);

                x.prio = !x.prio;
              })
            }
          >
            <Icon name="star" size={16} fill={report.prio ? 'currentColor' : 'none'} />
            {report.prio ? 'Lepas Prioritas' : 'Tandai Prioritas'}
          </Button>
          {report.status !== 'Selesai' && (
            <Button
              className="w-full min-w-0 min-h-[2.75rem] !px-2 text-center leading-tight !border !border-[#0E5A4C]"
              onClick={() => onProcess(report)}
            >
              Proses laporan
            </Button>
          )}
        </div>
      )}
      {isOwnReport(report, user) && (
        <OwnerActions report={report} onEdit={onEdit} onDelete={onDelete} />
      )}
    </div>
  );
}
