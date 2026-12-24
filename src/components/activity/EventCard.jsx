import { Button } from '../ui/Button.jsx';
import { Icon } from '../ui/Icon.jsx';
import { IconBox } from '../ui/IconBox.jsx';
import { TODAY } from '../../constants/config.js';
import { PRIMARY_COLOR } from '../../constants/theme.js';

export function EventCard({ app, event: e }) {
  const { user, isAdmin, setModal, updateDb, setPage, setFirstInput, setSecondInput } =
    app;

  const my = e.rsvp[user.name];
  const h = Object.values(e.rsvp).filter((x) => x).length;
  const t = Object.values(e.rsvp).filter((x) => !x).length;

  return (
    <div key={e.id} className="bg-white border rounded-2xl p-4 mb-3">
      <div className="flex gap-3 mb-3">
        <div
          className="shrink-0 w-16 h-16 rounded-2xl flex flex-col items-center justify-center"
          style={{
            background: '#e8f3f0',
            color: PRIMARY_COLOR,
          }}
        >
          <div className="text-2xl font-bold leading-none">
            {String(new Date(e.date).getDate()).padStart(2, '0')}
          </div>
          <div className="text-xs font-semibold mt-1">
            {new Date(e.date)
              .toLocaleDateString('id-ID', {
                month: 'short',
              })
              .toUpperCase()}
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold leading-snug">{e.title}</h3>
            <span
              className={
                'pill shrink-0 ' +
                (e.type === 'Wajib'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-green-100 text-green-800')
              }
            >
              {e.type}
            </span>
          </div>
          <div className="meta text-gray-500 mt-1.5 flex items-center gap-2">
            <IconBox name="clock" />
            <span>
              {new Date(e.date).toLocaleDateString('id-ID', {
                weekday: 'long',
              })}
              {', '}
              {e.t1 || '19.00'}–{e.t2 || '21.00'}
            </span>
          </div>
          <div className="meta text-gray-500 mt-0.5 flex items-center gap-2">
            <IconBox name="map-pin" />
            <span>{e.place || 'Balai RT 05'}</span>
          </div>
        </div>
      </div>
      {isAdmin && (
        <button
          onClick={() =>
            setModal({
              type: 'att',
              id: e.id,
            })
          }
          className="w-full text-sm mb-3 flex flex-wrap items-center justify-between gap-x-3 text-left"
        >
          <span>
            {h}
            {' hadir · '}
            {t}
            {' tidak hadir'}
          </span>
          <span
            style={{
              color: PRIMARY_COLOR,
            }}
            className="font-semibold inline-flex items-center"
          >
            Lihat daftar
            <Icon name="chevron-right" size={16} className="-mr-1.5" />
          </span>
        </button>
      )}
      {!isAdmin && e.date >= TODAY && (
        <div className="flex gap-2">
          <Button
            outline={my !== true}
            className="flex-1"
            onClick={() => {
              updateDb((d) => {
                d.ev.find((y) => y.id === e.id).rsvp[user.name] = true;
              });

              setModal({
                type: 'msg',
                title: 'Kehadiran Terkonfirmasi',
                message:
                  'Terima kasih, kehadiran Anda di "' + e.title + '" sudah tercatat.',
              });
            }}
          >
            Hadir
          </Button>
          <Button
            outline={my !== false}
            className="flex-1"
            onClick={() => {
              updateDb((d) => {
                d.ev.find((y) => y.id === e.id).rsvp[user.name] = false;
              });

              setModal({
                type: 'msg',
                title: 'Konfirmasi Berhasil',
                message: 'Ketidakhadiran Anda sudah dicatat.',
              });
            }}
          >
            Tidak Hadir
          </Button>
        </div>
      )}
      {e.date < TODAY && (
        <div className="flex gap-2">
          {e.res && (
            <Button
              outline
              className="flex-1"
              onClick={() =>
                setPage({
                  type: 'res',
                  id: e.id,
                })
              }
            >
              Lihat Hasil Rapat
            </Button>
          )}
          {isAdmin && (
            <Button
              className="flex-1"
              onClick={() => {
                setFirstInput(e.res ? e.res.dec.join('\n') : '');
                setSecondInput(e.res ? e.res.fu.join('\n') : '');

                setModal({
                  type: 'res',
                  e,
                });
              }}
            >
              {e.res ? 'Ubah' : 'Unggah'}
              {' Hasil Rapat'}
            </Button>
          )}
        </div>
      )}
      {isAdmin && e.date >= TODAY && (
        <Button
          outline
          className="!py-1"
          onClick={() =>
            setModal({
              type: 'ev',
              x: e,
            })
          }
        >
          Edit
        </Button>
      )}
    </div>
  );
}
