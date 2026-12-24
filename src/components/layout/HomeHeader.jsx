import { SearchBar } from './SearchBar.jsx';
import { Badge } from '../ui/Badge.jsx';
import { PRIMARY_COLOR } from '../../constants/theme.js';

export const HomeHeader = ({ user, title, subtitle, query, setQuery }) => (
  <div
    className="text-white px-5 pt-6 pb-5"
    style={{
      background: PRIMARY_COLOR,
    }}
  >
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-10 h-10 shrink-0 rounded-full bg-white/20 flex items-center justify-center font-bold">
          {user.name
            .split(' ')
            .map((x) => x[0])
            .join('')
            .slice(0, 2)
            .toUpperCase()}
        </div>
        <div>
          <div className="font-semibold">
            {'Halo, '}
            {user.name}
          </div>
          <div className="text-xs opacity-80">
            {user.role === 'admin'
              ? {
                  Administrator: 'Administrator',
                  RW: 'Ketua RW ' + '03',
                  RT: 'Ketua RT 05 / RW 03',
                }[user.level] || 'Pengurus'
              : 'RT 05 / RW 03'}
          </div>
        </div>
      </div>
      <div className="shrink-0 ml-auto self-start">
        <Badge label={user.role === 'admin' ? 'Pengurus' : 'Warga'} />
      </div>
    </div>
    <h1 className="text-2xl font-bold mt-4">{title}</h1>
    <div className="text-sm opacity-80">{subtitle}</div>
    <SearchBar query={query} setQuery={setQuery} />
  </div>
);
