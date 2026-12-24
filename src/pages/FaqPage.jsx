import { useState } from 'react';
import { SearchInput } from '../components/layout/SearchInput.jsx';
import { SubPage } from '../components/layout/SubPage.jsx';
import { Icon } from '../components/ui/Icon.jsx';

export function FaqPage({ db, onNavigate }) {
  const [query, setQuery] = useState('');
  const [openQuestion, setOpenQuestion] = useState(() => (db.faq[0] ? db.faq[0][0] : ''));

  const questions = db.faq.filter(([h, t]) =>
    (h + t).toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <SubPage title="Informasi Umum" onNavigate={onNavigate}>
      <SearchInput value={query} onChange={setQuery} placeholder="Cari pertanyaan..." />
      <h2 className="text-sm text-gray-600 mb-2">Sering Ditanyakan</h2>
      {questions.map(([h, t]) => {
        const op = openQuestion === h;
        const ls = t.split('\n');

        return (
          <div key={h} className="bg-white border rounded-xl mb-2 overflow-hidden">
            <button
              onClick={() => setOpenQuestion(op ? '' : h)}
              className="w-full flex justify-between items-start gap-3 p-4 text-left"
            >
              <span className="text-sm font-semibold">{h}</span>
              <span className="text-gray-400">
                <Icon name={op ? 'chevron-up' : 'chevron-down'} size={18} />
              </span>
            </button>
            {op && (
              <div className="px-4 pb-4 text-sm text-gray-600">
                {ls.length > 1 ? (
                  <ul className="list-disc pl-5 space-y-1">
                    {ls.map((x, j) => (
                      <li key={j}>{x}</li>
                    ))}
                  </ul>
                ) : (
                  t
                )}
              </div>
            )}
          </div>
        );
      })}
      {questions.length === 0 && (
        <p className="text-center text-sm text-gray-500">
          Tidak ada pertanyaan yang cocok.
        </p>
      )}
    </SubPage>
  );
}
