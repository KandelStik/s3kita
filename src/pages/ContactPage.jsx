import { useState } from 'react';
import { SearchInput } from '../components/layout/SearchInput.jsx';
import { SubPage } from '../components/layout/SubPage.jsx';
import { PRIMARY_COLOR } from '../constants/theme.js';

export function ContactPage({ db, onNavigate }) {
  const [toast, setToast] = useState('');
  const [query, setQuery] = useState('');

  const contacts = db.kon.filter(([n, p]) =>
    (n + ' ' + p).toLowerCase().includes(query.trim().toLowerCase()),
  );

  const copyNumber = (p) => {
    try {
      navigator.clipboard.writeText(p);
    } catch (e) {}

    setToast('Nomor ' + p + ' tersalin');
    setTimeout(() => setToast(''), 2000);
  };

  return (
    <SubPage title="Kontak Pengurus" onNavigate={onNavigate}>
      <SearchInput
        value={query}
        onChange={setQuery}
        placeholder="Cari nama, jabatan, atau nomor..."
      />
      {contacts.map(([n, p], i) => (
        <div key={i} className="bg-white rounded-2xl border p-4 mb-3">
          <div className="font-semibold">{n}</div>
          <div className="text-sm text-gray-500 mb-3">{p}</div>
          <div className="flex gap-2">
            <a
              href={'https://wa.me/62' + p.replace(/^0/, '')}
              target="_blank"
              rel="noreferrer"
              className="flex-1 text-center rounded-xl py-2.5 text-sm font-semibold text-white"
              style={{
                background: PRIMARY_COLOR,
              }}
            >
              WhatsApp
            </a>
            <button
              onClick={() => copyNumber(p)}
              className="flex-1 rounded-xl py-2.5 text-sm font-semibold border bg-gray-50 text-gray-600"
            >
              Salin
            </button>
          </div>
        </div>
      ))}
      {contacts.length === 0 && (
        <p className="text-center text-sm text-gray-500">Kontak tidak ditemukan.</p>
      )}
      {toast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-sm rounded-full px-4 py-2 z-50">
          {toast}
        </div>
      )}
    </SubPage>
  );
}
