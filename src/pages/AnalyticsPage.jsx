import { useState } from 'react';
import { AnalyticsCard } from '../components/analytics/AnalyticsCard.jsx';
import { AttendanceRow } from '../components/analytics/AttendanceRow.jsx';
import { HorizontalBars } from '../components/analytics/HorizontalBars.jsx';
import { SubPage } from '../components/layout/SubPage.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Field } from '../components/ui/Field.jsx';
import { Icon } from '../components/ui/Icon.jsx';
import { TODAY } from '../constants/config.js';
import { INPUT_CLASS, PRIMARY_COLOR } from '../constants/theme.js';
import { getAttendance } from '../utils/attendance.js';
import { addDays } from '../utils/date.js';
import { formatDate, formatDays } from '../utils/format.js';
import { buildAttendancePdf } from '../utils/pdf/buildAttendancePdf.js';
import { buildReportPdf } from '../utils/pdf/buildReportPdf.js';
import { loadPdfLibrary } from '../utils/pdf/loadPdfLibrary.js';
import { analyzeReports, getReportTrend, sortByDateDesc } from '../utils/report.js';

export function AnalyticsPage({
  db,
  onNavigate,
  user,
  f0: initialFrom = '',
  t0: initialTo = '',
}) {
  const mode = 'Laporan Warga';
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const [category, setCategory] = useState('Semua');
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [eventType, setEventType] = useState('Semua');
  const [isBusy, setBusy] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const isReportMode = mode === 'Laporan Warga';
  const isInvalidRange = !!(from && to && from > to);

  const reports = isInvalidRange
    ? []
    : db.rep
        .filter(
          (r) =>
            (!from || r.date >= from) &&
            (!to || r.date <= to) &&
            (category === 'Semua' || r.cat === category) &&
            (statusFilter === 'Semua' || r.status === statusFilter),
        )
        .sort(sortByDateDesc);

  const summary = analyzeReports(reports);
  const trend = getReportTrend(reports);
  const attendance = getAttendance(db, from, to, eventType, isInvalidRange);
  const itemCount = isReportMode ? reports.length : attendance.evs.length;

  const categories = [
    ...new Set([
      'Jalan',
      'Kebersihan',
      'Keamanan',
      'Lampu Jalan',
      'Saluran Air',
      'Lainnya',
      ...db.rep.map((r) => r.cat),
    ]),
  ];

  const periodPresets = [
    ['7 hari', addDays(TODAY, -6), TODAY],
    ['30 hari', addDays(TODAY, -29), TODAY],
    ['90 hari', addDays(TODAY, -89), TODAY],
    ['Bulan ini', TODAY.slice(0, 8) + '01', TODAY],
    ['Semua', '', ''],
  ];

  const fileName =
    (isReportMode ? 'Rekapitulasi-Laporan-S3KITA_' : 'Kehadiran-S3KITA_') +
    (from || 'awal') +
    '_sd_' +
    (to || TODAY);

  const unit = isReportMode ? 'laporan' : 'kegiatan';

  const downloadPdf = async () => {
    setBusy(true);
    setSuccessMessage('');
    setErrorMessage('');

    try {
      const J = await loadPdfLibrary();

      (isReportMode
        ? buildReportPdf(J, {
            R: reports,
            from,
            to,
          })
        : buildAttendancePdf(J, {
            D: attendance,
            from,
            to,
            jn: eventType,
            user,
          })
      ).save(fileName + '.pdf');

      setSuccessMessage('File PDF berhasil dibuat (' + itemCount + ' ' + unit + ').');
    } catch (e) {
      setErrorMessage(
        'Gagal membuat PDF. Pastikan perangkat terhubung internet, lalu coba lagi.',
      );
    }

    setBusy(false);
  };

  const statusColors = {
    Diterima: '#3b82f6',
    Diproses: '#f59e0b',
    Selesai: '#16a34a',
  };

  const reportStats = [
    ['Total laporan', summary.n],
    ['Selesai', summary.st.Selesai + ' (' + summary.pct + '%)'],
    ['Sedang diproses', summary.st.Diproses],
    ['Belum ditangani', summary.st.Diterima],
    ['Rata-rata respon', formatDays(summary.avgResp)],
    ['Rata-rata penyelesaian', formatDays(summary.avgDone)],
    ['Laporan prioritas', summary.prio],
    ['Total dukungan', summary.votes],
  ];

  const attendanceStats = [
    ['Kegiatan berlangsung', attendance.evs.length],
    ['Rata-rata kehadiran', attendance.avg + '%'],
    ['Warga terdata', attendance.names.length],
    ['Warga jarang hadir', attendance.jarang],
  ];

  const topVoted = [...reports]
    .filter((r) => r.votes.length > 0)
    .sort((x, y) => y.votes.length - x.votes.length)
    .slice(0, 5);

  const StatBox = ({ label, value }) => (
    <div className="bg-white border rounded-xl p-3">
      <div className="text-xs text-gray-500">{label}</div>
      <div
        className="text-lg font-bold"
        style={{
          color: PRIMARY_COLOR,
        }}
      >
        {value}
      </div>
    </div>
  );

  const renderNames = (c, l, l2) => (
    <div className="text-xs mt-0.5">
      <b className={c}>
        {l}
        {' ('}
        {l2.length}):
      </b>{' '}
      {l2.length ? l2.join(', ') : '-'}
    </div>
  );

  const reportSection = reports.length > 0 && (
    <>
      <div className="grid grid-cols-2 gap-2 mb-3">
        {reportStats.map(([l, v]) => (
          <StatBox key={l} label={l} value={v} />
        ))}
      </div>
      <AnalyticsCard title="Tren laporan">
        <div className="text-xs text-gray-500 mb-2">{trend.unit}</div>
        <div className="flex items-end gap-1 h-32">
          {trend.rows.map(([l, n], i) => (
            <div
              key={i}
              className="flex-1 min-w-0 flex flex-col items-center justify-end h-full"
            >
              <span className="text-[10px] font-semibold leading-4">{n || ''}</span>
              <div
                className="w-full rounded-t"
                style={{
                  height: (n ? Math.max(4, (n / trend.max) * 80) : 2) + 'px',
                  background: n ? PRIMARY_COLOR : '#e5e7eb',
                }}
              />
              <span className="text-[10px] text-gray-500 mt-1 whitespace-nowrap leading-4">
                {l}
              </span>
            </div>
          ))}
        </div>
      </AnalyticsCard>
      <AnalyticsCard title="Per status">
        <HorizontalBars
          rows={['Diterima', 'Diproses', 'Selesai'].map((s) => [s, summary.st[s]])}
          max={summary.n}
          color={(l) => statusColors[l]}
        />
      </AnalyticsCard>
      <AnalyticsCard title="Per kategori">
        <HorizontalBars
          rows={summary.cat}
          max={summary.cat[0][1]}
          color={PRIMARY_COLOR}
        />
      </AnalyticsCard>
      <AnalyticsCard title="Lokasi dengan laporan terbanyak">
        <HorizontalBars
          rows={summary.loc.slice(0, 5)}
          max={summary.loc[0][1]}
          color="#6b8f86"
        />
      </AnalyticsCard>
      {topVoted.length > 0 && (
        <AnalyticsCard title="Dukungan warga terbanyak">
          {topVoted.map((r) => (
            <div
              key={r.id}
              className="flex justify-between gap-3 text-sm py-1.5 border-b last:border-0"
            >
              <span className="min-w-0">{r.title || r.text}</span>
              <b className="shrink-0">{r.votes.length}</b>
            </div>
          ))}
        </AnalyticsCard>
      )}
      <AnalyticsCard title="Laporan pada periode ini">
        {reports.slice(0, 5).map((r) => (
          <div
            key={r.id}
            className="flex justify-between items-start gap-2 text-sm py-1.5 border-b last:border-0"
          >
            <span className="min-w-0">
              {r.title || r.text}
              <span className="block text-xs text-gray-500">
                {formatDate(r.date)}
                {' · '}
                {r.cat}
              </span>
            </span>
            <Badge label={r.status} />
          </div>
        ))}
        {reports.length > 5 && (
          <p className="text-xs text-gray-500 mt-2">
            {'dan '}
            {reports.length - 5}
            {' laporan lainnya, lengkap di file unduhan.'}
          </p>
        )}
      </AnalyticsCard>
    </>
  );

  const hasManyResidents = attendance.ranked.length > 10;

  const attendanceSection = attendance.evs.length > 0 && (
    <>
      <p className="text-xs text-gray-500 mb-3">
        Berdasarkan konfirmasi kehadiran warga pada kegiatan yang sudah berlangsung. Warga
        yang belum mengonfirmasi dihitung belum hadir.
      </p>
      <div className="grid grid-cols-2 gap-2 mb-3">
        {attendanceStats.map(([l, v]) => (
          <StatBox key={l} label={l} value={v} />
        ))}
      </div>
      <AnalyticsCard title="Kehadiran per kegiatan">
        <HorizontalBars
          rows={attendance.per.map((x) => [x.e.title, x.pct])}
          max={100}
          suffix="%"
          color={PRIMARY_COLOR}
        />
      </AnalyticsCard>
      {hasManyResidents ? (
        <>
          <AnalyticsCard title="Paling sering hadir">
            {attendance.ranked.slice(0, 5).map((r) => (
              <AttendanceRow key={r.n} row={r} />
            ))}
          </AnalyticsCard>
          <AnalyticsCard title="Paling jarang hadir">
            {[...attendance.ranked]
              .reverse()
              .slice(0, 5)
              .map((r) => (
                <AttendanceRow key={r.n} row={r} />
              ))}
            <p className="text-xs text-gray-500 mt-2">
              Daftar seluruh warga ada di file unduhan.
            </p>
          </AnalyticsCard>
        </>
      ) : (
        <AnalyticsCard title="Kehadiran per warga">
          {attendance.ranked.map((r) => (
            <AttendanceRow key={r.n} row={r} />
          ))}
          <p className="text-xs text-gray-500 mt-2">
            Rajin: 75% atau lebih. Cukup: 50–74%. Jarang hadir: kurang dari 50%.
          </p>
        </AnalyticsCard>
      )}
      <AnalyticsCard title="Daftar hadir per kegiatan">
        {[...attendance.per].reverse().map((x) => (
          <div key={x.e.id} className="py-2 border-b last:border-0">
            <div className="flex justify-between items-start gap-2">
              <span className="text-sm font-medium">{x.e.title}</span>
              <span
                className={
                  'pill shrink-0 ' +
                  (x.e.type === 'Wajib'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-green-100 text-green-800')
                }
              >
                {x.e.type}
              </span>
            </div>
            <div className="text-xs text-gray-500 mb-1">{formatDate(x.e.date)}</div>
            {renderNames('text-green-700', 'Hadir', x.H)}
            {renderNames('text-red-600', 'Tidak hadir', x.T)}
            {renderNames('text-gray-500', 'Belum konfirmasi', x.B)}
          </div>
        ))}
      </AnalyticsCard>
    </>
  );

  return (
    <SubPage title="Rekapitulasi & Ekspor Laporan" onNavigate={onNavigate}>
      <AnalyticsCard title="Periode & filter">
        <div className="flex flex-wrap gap-1.5 mb-3">
          {periodPresets.map(([l, a, b]) => (
            <button
              key={l}
              onClick={() => {
                setFrom(a);
                setTo(b);
                setSuccessMessage('');
                setErrorMessage('');
              }}
              className={
                'text-xs px-3 py-1.5 rounded-full border ' +
                (from === a && to === b ? 'text-white' : 'bg-white')
              }
              style={
                from === a && to === b
                  ? {
                      background: PRIMARY_COLOR,
                      borderColor: PRIMARY_COLOR,
                    }
                  : {}
              }
            >
              {l}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Dari tanggal">
            <input
              type="date"
              value={from}
              onChange={(e) => {
                setFrom(e.target.value);
                setSuccessMessage('');
              }}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Sampai tanggal">
            <input
              type="date"
              value={to}
              onChange={(e) => {
                setTo(e.target.value);
                setSuccessMessage('');
              }}
              className={INPUT_CLASS}
            />
          </Field>
        </div>
        {isInvalidRange && (
          <p className="text-xs text-red-600 -mt-1 mb-3">
            Tanggal mulai tidak boleh setelah tanggal akhir.
          </p>
        )}
        {isReportMode ? null : (
          <Field label="Jenis kegiatan">
            <select
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              className={INPUT_CLASS}
            >
              {['Semua', 'Wajib', 'Opsional'].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
        )}
      </AnalyticsCard>
      <AnalyticsCard title={isReportMode ? 'Ekspor laporan' : 'Ekspor daftar hadir'}>
        <p className="text-xs text-gray-500 mb-3">
          {isReportMode
            ? 'PDF berisi ringkasan pengaduan, rekapitulasi kategori, grafik, dan daftar pengaduan sesuai periode yang dipilih.'
            : 'PDF berisi rekap kehadiran per kegiatan dan per warga.'}
        </p>
        <Button
          className="w-full disabled:opacity-50"
          disabled={!itemCount || isBusy}
          onClick={downloadPdf}
        >
          {isBusy ? (
            'Membuat PDF...'
          ) : (
            <>
              <Icon name="download" size={18} />
              Unduh PDF
            </>
          )}
        </Button>
        {isInvalidRange && (
          <p className="text-xs text-red-600 mt-2">
            Perbaiki rentang tanggal terlebih dahulu.
          </p>
        )}
        {!isInvalidRange && itemCount === 0 && (
          <p className="text-xs text-red-600 mt-2">
            {isReportMode
              ? 'Tidak ada laporan pada periode dan filter ini.'
              : 'Belum ada kegiatan yang sudah berlangsung pada periode dan filter ini.'}
          </p>
        )}
        {successMessage && (
          <p
            className="text-xs mt-2"
            style={{
              color: PRIMARY_COLOR,
            }}
          >
            {successMessage}
          </p>
        )}
        {errorMessage && <p className="text-xs text-red-600 mt-2">{errorMessage}</p>}
      </AnalyticsCard>
      {isReportMode ? reportSection : attendanceSection}
    </SubPage>
  );
}
