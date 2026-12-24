import { HomeHeader } from '../components/layout/HomeHeader.jsx';
import { MenuGrid } from '../components/layout/MenuGrid.jsx';
import { Icon } from '../components/ui/Icon.jsx';
import { IconBox } from '../components/ui/IconBox.jsx';
import { TODAY } from '../constants/config.js';
import { PRIMARY_COLOR } from '../constants/theme.js';
import { getDayDifference } from '../utils/date.js';
import { formatDate } from '../utils/format.js';

export function HomeTab({ app }) {
  const {
    isAdmin,
    eventsWithoutResult,
    setFirstInput,
    setSecondInput,
    setModal,
    db,
    getTimeAgo,
    processReport,
    activeAnnouncements,
    setPage,
    upcomingEvents,
    user,
    changeTab,
    level,
    todayLabel,
    query,
    setQuery,
  } = app;

  const tasks = isAdmin
    ? [
        ...eventsWithoutResult.map((e) => ({
          id: 'e' + e.id,
          isUrgent: getDayDifference(e.date, TODAY) >= 3,
          title: e.title + ' belum ada hasil',
          detail:
            'Kegiatan ' + formatDate(e.date) + ' sudah lewat, hasil rapat belum diunggah',
          actionLabel: 'Unggah hasil rapat',
          onAction: () => {
            setFirstInput('');
            setSecondInput('');

            setModal({
              type: 'res',
              e,
            });
          },
        })),
        ...db.rep
          .filter((r) => r.status === 'Diterima')
          .sort((x, y) => y.prio - x.prio || x.date.localeCompare(y.date) || x.id - y.id)
          .map((r) => ({
            id: 'n' + r.id,
            isUrgent: r.prio || getDayDifference(r.date, TODAY) >= 3,
            isPriority: r.prio,
            title: r.title || r.text,
            detail: 'Laporan warga diterima ' + getTimeAgo(r.date) + ', belum diproses',
            actionLabel: 'Proses laporan',
            onAction: () => processReport(r),
          })),
        ...db.rep
          .filter(
            (r) =>
              r.status === 'Diproses' &&
              getDayDifference((r.prog && r.prog.Diproses) || r.date, TODAY) >= 7,
          )
          .map((r) => ({
            id: 'p' + r.id,
            isUrgent: true,
            title: r.title || r.text,
            detail:
              'Sudah diproses ' +
              getDayDifference((r.prog && r.prog.Diproses) || r.date, TODAY) +
              ' hari, belum ditandai selesai',
            actionLabel: 'Perbarui status',
            onAction: () => processReport(r),
          })),
      ].sort((x, y) => (y.isUrgent ? 1 : 0) - (x.isUrgent ? 1 : 0))
    : [];

  /* --- detail pages --- */
  const imp = activeAnnouncements.filter((x) => x.cat === 'Penting')[0];

  const wd = (d) =>
    new Date(d).toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'short',
    });

  const know = isAdmin
    ? []
    : [
        ...activeAnnouncements
          .filter((x) => x.cat === 'Penting')
          .sort((x, y) => y.pub.localeCompare(x.pub))
          .map((x) => ({
            id: 'a' + x.id,
            tag: 'Penting',
            title: x.title,
            details: [[null, 'Berlaku s/d ' + formatDate(x.until)]],
            onClick: () =>
              setPage({
                type: 'ann',
                id: x.id,
              }),
            actionLabel: 'Lihat detail',
          })),
        ...upcomingEvents
          .filter((e) => e.type === 'Wajib')
          .sort((x, y) => x.date.localeCompare(y.date))
          .map((e) => {
            const my = e.rsvp[user.name];

            return {
              id: 'e' + e.id,
              tag: 'Wajib',
              title: e.title,
              details: [
                [
                  'clock',
                  wd(e.date) + ', ' + (e.t1 || '19.00') + '–' + (e.t2 || '21.00'),
                ],
                ['map-pin', e.place || 'Balai RT 05'],
              ],
              status:
                my === true
                  ? ['Anda sudah konfirmasi hadir', 'text-green-700']
                  : my === false
                    ? ['Anda menyatakan tidak hadir', 'text-gray-600']
                    : ['Belum konfirmasi kehadiran', 'text-red-600'],
              onClick: () => changeTab('Kegiatan'),
              actionLabel: my === undefined ? 'Konfirmasi kehadiran' : 'Lihat kegiatan',
            };
          }),
      ].slice(0, 4);

  return (
    <div>
      <HomeHeader
        user={{
          ...user,
          level: level,
        }}
        title={isAdmin ? 'Kelola lingkungan' : 'Kabar lingkungan'}
        subtitle={todayLabel}
        query={query}
        setQuery={setQuery}
      />
      <div className="p-5">
        {isAdmin ? (
          <>
            <h2 className="font-bold mb-2">
              Perlu Tindakan{tasks.length > 0 ? ' (' + tasks.length + ')' : ''}
            </h2>
            {tasks.map((x) => (
              <div
                key={x.id}
                className={
                  'rounded-2xl p-4 mb-3 border ' +
                  (x.isUrgent
                    ? 'bg-red-50 border-red-200'
                    : 'bg-amber-50 border-amber-200')
                }
              >
                <div className="font-medium text-sm flex items-center gap-1.5">
                  {x.isPriority && (
                    <Icon
                      name="star"
                      size={14}
                      fill="currentColor"
                      className="text-amber-500"
                    />
                  )}
                  {x.title}
                </div>
                <div className="text-xs text-gray-600 mt-0.5">{x.detail}</div>
                <button
                  className="text-sm font-semibold mt-1.5"
                  style={{
                    color: PRIMARY_COLOR,
                  }}
                  onClick={x.onAction}
                >
                  {x.actionLabel}
                </button>
              </div>
            ))}
            {tasks.length === 0 && (
              <p className="text-sm text-gray-500 mb-3">
                Semua sudah ditindaklanjuti. Tidak ada yang perlu dikerjakan.
              </p>
            )}
            <h2 className="font-bold my-3">Akses pengelolaan</h2>
            <MenuGrid
              xs={[
                ['calendar', 'Kegiatan', () => changeTab('Kegiatan')],
                ['megaphone', 'Pengumuman', () => changeTab('Pengumuman')],
                ['file-text', 'Laporan Warga', () => changeTab('Laporan')],
                [
                  'archive',
                  'Arsip',
                  () =>
                    setPage({
                      type: 'arsip',
                    }),
                ],
              ]}
            />
          </>
        ) : (
          <>
            {know.length > 0 && (
              <>
                <h2 className="font-bold mb-2">Perlu Diketahui</h2>
                {know.map((x) => (
                  <div
                    key={x.id}
                    className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-semibold min-w-0">{x.title}</div>
                      <span className="pill bg-amber-100 text-amber-800 shrink-0">
                        {x.tag}
                      </span>
                    </div>
                    <div className="mt-1.5">
                      {x.details.map(([i, l]) => (
                        <div
                          key={l}
                          className="meta text-gray-600 mt-0.5 flex items-center gap-2"
                        >
                          {i && <IconBox name={i} />}
                          <span>{l}</span>
                        </div>
                      ))}
                    </div>
                    {x.status && (
                      <div className={'meta font-semibold mt-1 ' + x.status[1]}>
                        {x.status[0]}
                      </div>
                    )}
                    <button
                      className="text-sm font-semibold mt-2"
                      style={{
                        color: PRIMARY_COLOR,
                      }}
                      onClick={x.onClick}
                    >
                      {x.actionLabel}
                    </button>
                  </div>
                ))}
              </>
            )}
            <h2 className={'font-bold mb-2' + (know.length > 0 ? ' mt-5' : '')}>
              Apa yang Anda perlukan?
            </h2>
            <MenuGrid
              xs={[
                ['calendar', 'Kegiatan', () => changeTab('Kegiatan')],
                ['megaphone', 'Pengumuman', () => changeTab('Pengumuman')],
                ['file-text', 'Laporan', () => changeTab('Laporan')],
                [
                  'info',
                  'Informasi Umum',
                  () =>
                    setPage({
                      type: 'info',
                    }),
                ],
                [
                  'archive',
                  'Arsip',
                  () =>
                    setPage({
                      type: 'arsip',
                    }),
                ],
                [
                  'phone',
                  'Kontak',
                  () =>
                    setPage({
                      type: 'kontak',
                    }),
                ],
              ]}
            />
            <div className="text-center mt-6">
              <button
                onClick={() =>
                  setPage({
                    type: 'kontak',
                  })
                }
                className="text-sm font-semibold underline underline-offset-4"
                style={{
                  color: PRIMARY_COLOR,
                }}
              >
                Butuh bantuan? Hubungi pengurus
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
