import { SubPage } from '../components/layout/SubPage.jsx';
import { OwnerActions } from '../components/report/OwnerActions.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Icon } from '../components/ui/Icon.jsx';
import { IconBox } from '../components/ui/IconBox.jsx';
import { PRIMARY_COLOR } from '../constants/theme.js';
import { formatDate } from '../utils/format.js';
import { getReporterName, isOwnReport } from '../utils/report.js';

export function ReportDetailPage({
  report,
  role,
  user,
  updateDb,
  onNavigate,
  onProcess,
  show,
  onEdit,
  onDelete,
}) {
  const hasVoted = report.votes.includes(user.name);
  const progress = report.prog || {};
  const status = report.status;
  const photos = report.photos || [];

  const renderStep = (done, cur, t, sub, ex) => (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div
          className={
            'w-6 h-6 rounded-full flex items-center justify-center text-xs ' +
            (done
              ? 'bg-green-100 text-green-700'
              : cur
                ? 'bg-amber-100 text-amber-600'
                : 'bg-gray-100')
          }
        >
          {done ? (
            <Icon name="check" size={14} />
          ) : cur ? (
            <span className="w-2 h-2 rounded-full bg-amber-500" />
          ) : (
            ''
          )}
        </div>
        <div className="flex-1 w-px bg-gray-200 my-1" />
      </div>
      <div className="pb-4">
        <div className={'font-semibold ' + (done || cur ? '' : 'text-gray-400')}>{t}</div>
        <div className="text-xs text-gray-500">{sub}</div>
        {ex}
      </div>
    </div>
  );

  return (
    <SubPage title="Detail Laporan" onNavigate={onNavigate}>
      <div className="bg-white rounded-2xl border p-4 mb-3">
        <div className="flex items-center justify-between">
          <Badge label={status} />
          <span className="meta text-gray-500">{formatDate(report.date)}</span>
        </div>
        {report.prio && role === 'admin' && (
          <div className="meta mt-2 text-amber-800 font-semibold flex items-center gap-1.5">
            <Icon name="star" size={14} fill="currentColor" />
            Prioritas Utama
          </div>
        )}
        <h2 className="mt-2">{report.title || report.text.split(/[.,]/)[0]}</h2>
        <div className="meta text-gray-500 mt-2 flex items-center gap-2">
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
        {report.text && (
          <p className="text-sm bg-gray-50 rounded-xl p-3 mt-3">{report.text}</p>
        )}
        {photos.length > 0 && (
          <>
            <div className="text-xs font-semibold mt-3 mb-1">Lampiran Foto Lapangan</div>
            <div className="flex gap-2">
              {photos.map((s, i) => (
                <img
                  key={i}
                  src={s}
                  onClick={() => show(s)}
                  className="h-28 flex-1 min-w-0 object-cover rounded-xl"
                />
              ))}
            </div>
          </>
        )}
        <div className="flex items-center justify-between mt-3">
          <span className="meta text-gray-700 flex items-center gap-2">
            <IconBox name="users" />
            {report.votes.length}
            {' warga mendukung laporan'}
          </span>
          {role === 'warga' && (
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
                'h-8 px-3 rounded-full border inline-flex items-center ' +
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
          )}
        </div>
        {isOwnReport(report, user) && (
          <OwnerActions report={report} onEdit={onEdit} onDelete={onDelete} />
        )}
      </div>
      <div className="bg-white rounded-2xl border p-4">
        <div className="text-xs font-bold text-gray-600 mb-3">PROGRES PENANGANAN</div>
        {renderStep(true, false, 'Laporan Diterima', formatDate(report.date))}
        {renderStep(
          status === 'Selesai',
          status === 'Diproses',
          'Diproses',
          (progress.Diproses ? formatDate(progress.Diproses) : 'Menunggu') +
            (status !== 'Diterima' && report.note ? ' · ' + report.note : ''),
          status === 'Diproses' && (
            <div className="text-xs text-amber-700">Sedang Berlangsung</div>
          ),
        )}
        {renderStep(
          status === 'Selesai',
          false,
          'Selesai',
          progress.Selesai ? formatDate(progress.Selesai) : 'Belum selesai',
          report.doneFoto && (
            <button
              onClick={() => show(report.doneFoto)}
              className="text-sm border rounded-lg px-3 py-1 mt-1"
              style={{
                color: PRIMARY_COLOR,
              }}
            >
              Lihat Foto Selesai
            </button>
          ),
        )}
      </div>
      {role === 'admin' && (
        <Button className="w-full mt-3" onClick={() => onProcess(report)}>
          Ubah tahap penanganan
        </Button>
      )}
    </SubPage>
  );
}
