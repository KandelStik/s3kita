import { api } from '../api/client.js';
import { BackButton } from '../components/layout/BackButton.jsx';
import { Icon } from '../components/ui/Icon.jsx';
import { AccountPage } from './AccountPage.jsx';
import { AnalyticsPage } from './AnalyticsPage.jsx';
import { ArchivePage } from './ArchivePage.jsx';
import { ContactPage } from './ContactPage.jsx';
import { FaqPage } from './FaqPage.jsx';
import { ManageListPage } from './ManageListPage.jsx';
import { PinPage } from './PinPage.jsx';
import { ReportDetailPage } from './ReportDetailPage.jsx';
import { formatDate } from '../utils/format.js';

export function renderDetailPage({ app }) {
  const {
    page,
    db,
    role,
    user,
    updateDb,
    reloadDirectory,
    setPage,
    processReport,
    editReport,
    deleteReport,
    setModal,
    level,
    myAccount,
    from,
    to,
  } = app;

  if (page.type === 'rep') {
    const r = db.rep.find((y) => y.id === page.id);

    return (
      <ReportDetailPage
        report={r}
        role={role}
        user={user}
        updateDb={updateDb}
        onNavigate={setPage}
        onProcess={processReport}
        onEdit={editReport}
        onDelete={deleteReport}
        show={(src) =>
          setModal({
            type: 'img',
            src,
          })
        }
      />
    );
  }

  if (page.type === 'ann') {
    const x = db.ann.find((y) => y.id === page.id);

    return (
      <div className="p-5">
        <BackButton onNavigate={setPage} />
        <h2 className="font-bold text-xl">{x.title}</h2>
        <p className="text-xs text-gray-500">
          {'Terbit '}
          {formatDate(x.pub)}
          {' · Berlaku s/d '}
          {formatDate(x.until)}
        </p>
        <p className="mt-4 text-sm leading-relaxed">{x.body}</p>
        {x.file && (
          <a
            href={x.attachment || '#'}
            download={x.file || undefined}
            onClick={(e) => {
              if (x.attachment) return;
              e.preventDefault();
              setModal({
                type: 'msg',
                title: 'Lampiran tidak tersedia',
                message: x.file,
              });
            }}
            className="mt-4 flex items-center gap-2 bg-white border rounded-xl p-3 text-sm"
          >
            <Icon name="paperclip" size={18} />
            {x.file}
          </a>
        )}
      </div>
    );
  }

  if (page.type === 'res') {
    const x = db.ev.find((y) => y.id === page.id);

    return (
      <div className="p-5">
        <BackButton onNavigate={setPage} />
        <h2 className="font-bold text-xl">{x.title}</h2>
        <p className="text-xs text-gray-500 mb-4">
          {formatDate(x.date)}
          {' · '}
          {x.type}
        </p>
        {x.res ? (
          <>
            <h3 className="font-semibold mb-1">Hasil Keputusan Rapat</h3>
            <ul className="list-disc pl-5 text-sm mb-4">
              {x.res.dec.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
            <h3 className="font-semibold mb-1">Tindak Lanjut</h3>
            <ul className="list-disc pl-5 text-sm">
              {x.res.fu.map((d, i) => (
                <li key={i}>{d}</li>
              ))}
            </ul>
          </>
        ) : (
          <p className="text-sm text-gray-500">Hasil rapat belum diunggah.</p>
        )}
      </div>
    );
  }

  if (page.type === 'info') {
    return <FaqPage db={db} onNavigate={setPage} />;
  }

  if (page.type === 'kontak') {
    return <ContactPage db={db} onNavigate={setPage} />;
  }

  if (page.type === 'arsip') {
    return <ArchivePage db={db} onNavigate={setPage} />;
  }

  if (page.type === 'akun' && (level === 'Administrator' || level === 'RW')) {
    return (
      <AccountPage
        db={db}
        reload={reloadDirectory}
        onNavigate={setPage}
        level={level}
        me={myAccount}
      />
    );
  }

  if (page.type === 'pin') {
    return <PinPage db={db} reload={reloadDirectory} onNavigate={setPage} />;
  }

  if (page.type === 'analitik') {
    return <AnalyticsPage db={db} onNavigate={setPage} user={user} f0={from} t0={to} />;
  }

  if (page.type === 'kontakA') {
    return (
      <ManageListPage
        title="Kelola Kontak Pengurus"
        onNavigate={setPage}
        list={db.kon}
        updateDb={updateDb}
        onSave={async (item, name, phone) => {
          await api.saveContact(item ? item[2] : null, { name, phone });
          await reloadDirectory();
        }}
        onDelete={async (item) => {
          await api.deleteContact(item[2]);
          await reloadDirectory();
        }}
        k="kon"
        kon={true}
        l1="Nama & jabatan"
        l2="Nomor telepon"
      />
    );
  }

  if (page.type === 'faqA') {
    return (
      <ManageListPage
        title="Kelola Informasi Umum"
        onNavigate={setPage}
        list={db.faq}
        updateDb={updateDb}
        k="faq"
        l1="Pertanyaan"
        l2="Jawaban (satu baris per poin)"
        multi={true}
      />
    );
  }

  return null;
}
