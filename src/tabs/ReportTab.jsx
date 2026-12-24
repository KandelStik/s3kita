import { ReportCard } from '../components/report/ReportCard.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Field } from '../components/ui/Field.jsx';
import { Icon } from '../components/ui/Icon.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { INPUT_CLASS } from '../constants/theme.js';
import { isOwnReport } from '../utils/report.js';

export function ReportTab({ app }) {
  const {
    statusTab,
    role,
    listTab,
    user,
    from,
    to,
    isAdmin,
    sortedReports,
    updateDb,
    processReport,
    editReport,
    deleteReport,
    setPage,
    setPhoto,
    setError,
    setModal,
    setListTab,
    setFrom,
    setTo,
    setStatusTab,
  } = app;

  const filterReports = (l) =>
    l.filter(
      (r) =>
        (statusTab === 'Semua' || r.status === statusTab) &&
        (role === 'admin' || listTab !== 'Laporan saya' || isOwnReport(r, user)) &&
        (!from || r.date >= from) &&
        (!to || r.date <= to),
    );

  const visibleReports = filterReports(
    isAdmin
      ? sortedReports
      : listTab === 'Semua Laporan' || listTab === 'Semua'
        ? sortedReports
        : sortedReports.filter((r) => isOwnReport(r, user)),
  );

  const priorityReports = visibleReports.filter((r) => r.prio);
  const otherReports = visibleReports.filter((r) => !r.prio);

  const renderReport = (r) => (
    <ReportCard
      key={r.id}
      report={r}
      role={role}
      user={user}
      updateDb={updateDb}
      onProcess={processReport}
      onEdit={editReport}
      onDelete={deleteReport}
      open={(id) =>
        setPage({
          type: 'rep',
          id,
        })
      }
    />
  );

  return (
    <div>
      <div className="bg-white px-5 pt-6 pb-3 border-b">
        <h1 className="font-bold text-xl">
          {isAdmin ? 'Laporan Warga' : 'Laporan Masalah'}
        </h1>
      </div>
      <div className="p-5">
        {!isAdmin && (
          <>
            <Button
              className="w-full mb-2 py-3"
              onClick={() => {
                setPhoto('');
                setError('');

                setModal({
                  type: 'new',
                });
              }}
            >
              <Icon name="plus" size={18} />
              Buat Laporan
            </Button>
            <Tabs
              value={listTab === 'Laporan saya' ? 'Laporan saya' : 'Semua Laporan'}
              onChange={setListTab}
              items={['Semua Laporan', 'Laporan saya']}
            />
          </>
        )}
        {isAdmin && (
          <Button
            outline
            className="w-full mb-3"
            onClick={() =>
              setPage({
                type: 'analitik',
              })
            }
          >
            <Icon name="chart" size={18} />
            {'Rekapitulasi & Ekspor Laporan'}
          </Button>
        )}
        {isAdmin && (
          <div className="g2 grid grid-cols-2 gap-2 mb-3">
            <Field label="Dari tanggal">
              <input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Sampai tanggal">
              <input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className={INPUT_CLASS}
              />
            </Field>
          </div>
        )}
        <Tabs
          value={statusTab}
          onChange={setStatusTab}
          items={['Semua', 'Diterima', 'Diproses', 'Selesai']}
        />
        {isAdmin && priorityReports.length > 0 && (
          <h3 className="font-semibold text-sm mb-2 flex items-center gap-1.5">
            <Icon name="star" size={15} fill="currentColor" className="text-amber-500" />
            Laporan Prioritas
          </h3>
        )}
        {priorityReports.map(renderReport)}
        {isAdmin && otherReports.length > 0 && (
          <h3 className="font-semibold text-sm mb-2">Laporan terbaru</h3>
        )}
        {otherReports.map(renderReport)}
        {visibleReports.length === 0 && (
          <p className="text-center text-gray-500 text-sm">Belum ada laporan.</p>
        )}
      </div>
    </div>
  );
}
