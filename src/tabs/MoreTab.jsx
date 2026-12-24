import { Button } from '../components/ui/Button.jsx';
import { Icon } from '../components/ui/Icon.jsx';
import { PRIMARY_COLOR } from '../constants/theme.js';

export function MoreTab({ app }) {
  const {
    isAdmin,
    setPage,
    level,
    fontSize,
    setFontSize,
    setUser,
    setScreen,
    setFirstInput,
    setSecondInput,
    setError,
    changeTab,
  } = app;

  const R = ([i, l, fn]) => (
    <button
      key={l}
      onClick={fn}
      className="w-full bg-white border rounded-xl p-4 mb-2 flex items-center gap-3 text-left"
    >
      <span
        className="flex"
        style={{
          color: PRIMARY_COLOR,
        }}
      >
        <Icon name={i} size={22} />
      </span>
      <span className="flex-1 font-medium">{l}</span>
      <span
        className="flex"
        style={{
          color: PRIMARY_COLOR,
        }}
      >
        <Icon name="chevron-right" size={18} />
      </span>
    </button>
  );

  return (
    <div>
      <div className="bg-white px-5 pt-6 pb-3 border-b">
        <h1 className="font-bold text-xl">Lainnya</h1>
      </div>
      <div className="p-5">
        {(isAdmin
          ? [
              [
                'chart',
                'Rekapitulasi & Ekspor Laporan',
                () =>
                  setPage({
                    type: 'analitik',
                  }),
              ],
              ...(level === 'Administrator'
                ? [
                    [
                      'users',
                      'Kelola Akun Pengurus',
                      () =>
                        setPage({
                          type: 'akun',
                        }),
                    ],
                  ]
                : level === 'RW'
                  ? [
                      [
                        'users',
                        'Kelola Akun Ketua RT',
                        () =>
                          setPage({
                            type: 'akun',
                          }),
                      ],
                    ]
                  : []),
              [
                'key',
                'Kelola PIN Warga',
                () =>
                  setPage({
                    type: 'pin',
                  }),
              ],
              [
                'phone',
                'Kelola Kontak Pengurus',
                () =>
                  setPage({
                    type: 'kontakA',
                  }),
              ],
              [
                'info',
                'Kelola Informasi Umum',
                () =>
                  setPage({
                    type: 'faqA',
                  }),
              ],
            ]
          : [
              [
                'info',
                'Informasi Umum',
                () =>
                  setPage({
                    type: 'info',
                  }),
              ],
              [
                'phone',
                'Kontak Pengurus',
                () =>
                  setPage({
                    type: 'kontak',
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
            ]
        ).map(R)}
        <div className="bg-white border rounded-xl p-4 mb-2">
          <div className="font-medium mb-3">Ukuran tulisan</div>
          <div
            role="radiogroup"
            aria-label="Ukuran tulisan"
            className="fsseg flex gap-1 p-1 rounded-xl bg-gray-100"
          >
            {['Normal', 'Besar', 'Sangat Besar'].map((s) => (
              <button
                key={s}
                role="radio"
                aria-checked={fontSize === s}
                onClick={() => setFontSize(s)}
                className="flex-1 min-w-0 rounded-lg text-center"
                style={
                  fontSize === s
                    ? {
                        background: PRIMARY_COLOR,
                        color: '#fff',
                        fontWeight: 600,
                      }
                    : {
                        color: '#4b5563',
                        fontWeight: 500,
                      }
                }
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <Button
          outline
          className="w-full mt-4 !text-red-600 !border-red-300"
          onClick={() => {
            setUser(null);
            setScreen('welcome');
            setFirstInput('');
            setSecondInput('');
            setError('');
            changeTab('Beranda');
          }}
        >
          Keluar
        </Button>
      </div>
    </div>
  );
}
