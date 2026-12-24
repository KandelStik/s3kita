import { useState } from 'react';
import { SearchInput } from '../components/layout/SearchInput.jsx';
import { SubPage } from '../components/layout/SubPage.jsx';
import { Badge } from '../components/ui/Badge.jsx';
import { Tabs } from '../components/ui/Tabs.jsx';
import { TODAY } from '../constants/config.js';
import { PRIMARY_COLOR } from '../constants/theme.js';
import { formatDate } from '../utils/format.js';

export function ArchivePage({ db, onNavigate }) {
  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState('Pengumuman');
  const matches = (s) => s.toLowerCase().includes(query.toLowerCase());

  const announcements = db.ann
    .filter((x) => x.until < TODAY && matches(x.title + x.desc))
    .sort((a, b) => b.pub.localeCompare(a.pub));

  const meetings = db.ev.filter((e) => e.res && matches(e.title));

  return (
    <SubPage title="Arsip" onNavigate={onNavigate}>
      <SearchInput value={query} onChange={setQuery} placeholder="Cari arsip..." />
      <Tabs
        value={activeTab}
        onChange={setActiveTab}
        items={['Pengumuman', 'Hasil Rapat']}
      />
      {activeTab === 'Pengumuman' ? (
        <>
          {announcements.map((x) => (
            <div key={x.id} className="bg-white border rounded-2xl p-4 mb-3">
              <div className="flex justify-between">
                <Badge label={x.cat} />
                <span className="text-xs text-gray-500">{formatDate(x.pub)}</span>
              </div>
              <h3 className="font-semibold mt-2">{x.title}</h3>
              <p className="text-xs text-gray-500 mt-1">
                {'Berlaku s/d tanggal '}
                {formatDate(x.until)}
              </p>
              <button
                className="text-sm font-semibold mt-2"
                style={{
                  color: PRIMARY_COLOR,
                }}
                onClick={() =>
                  onNavigate({
                    type: 'ann',
                    id: x.id,
                  })
                }
              >
                Lihat detail
              </button>
            </div>
          ))}
          {announcements.length === 0 && (
            <p className="text-center text-sm text-gray-500">Arsip tidak ditemukan.</p>
          )}
        </>
      ) : (
        <>
          {meetings.map((e) => (
            <div key={e.id} className="bg-white border rounded-2xl p-4 mb-3">
              <div className="text-xs text-gray-500">{formatDate(e.date)}</div>
              <h3 className="font-semibold">{e.title}</h3>
              <button
                className="text-sm font-semibold mt-2"
                style={{
                  color: PRIMARY_COLOR,
                }}
                onClick={() =>
                  onNavigate({
                    type: 'res',
                    id: e.id,
                  })
                }
              >
                Lihat hasil rapat
              </button>
            </div>
          ))}
          {meetings.length === 0 && (
            <p className="text-center text-sm text-gray-500">Arsip tidak ditemukan.</p>
          )}
        </>
      )}
    </SubPage>
  );
}
