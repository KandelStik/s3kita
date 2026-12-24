import { PRIMARY_COLOR } from '../../constants/theme.js';
import { NavIcon } from '../ui/NavIcon.jsx';

const TABS = ['Beranda', 'Pengumuman', 'Laporan', 'Kegiatan', 'Lainnya'];

export function BottomNav({ activeTab, onChange }) {
  return (
    <nav
      className="fixed bottom-0 w-full max-w-[430px] bg-white border-t flex items-center justify-around px-1 pt-2"
      style={{ paddingBottom: 'max(8px,env(safe-area-inset-bottom))' }}
    >
      {TABS.map((tab) => {
        const isActive = activeTab === tab;

        return (
          <button
            key={tab}
            aria-label={tab}
            onClick={() => onChange(tab)}
            className="flex flex-col items-center justify-center w-1/5 h-14 gap-0.5"
            style={{ color: isActive ? PRIMARY_COLOR : '#4b5563' }}
          >
            <span className="h-8 flex items-center justify-center">
              <NavIcon name={tab} active={isActive} />
            </span>

            <span className={'nl ' + (isActive ? 'font-semibold' : 'font-normal')}>
              {tab}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
