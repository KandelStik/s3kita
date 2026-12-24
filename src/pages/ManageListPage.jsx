import { useState } from 'react';
import { SearchInput } from '../components/layout/SearchInput.jsx';
import { SubPage } from '../components/layout/SubPage.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Field } from '../components/ui/Field.jsx';
import { Icon } from '../components/ui/Icon.jsx';
import { Sheet } from '../components/ui/Sheet.jsx';
import { INPUT_CLASS } from '../constants/theme.js';

export function ManageListPage({
  title,
  onNavigate,
  list,
  updateDb,
  k: listKey,
  l1: firstLabel,
  l2: secondLabel,
  multi: isMultiline,
  kon: isContact,
  onSave,
  onDelete,
}) {
  const [editingIndex, setEditingIndex] = useState(null);
  const [first, setFirst] = useState('');
  const [second, setSecond] = useState('');
  const [deletingIndex, setDeletingIndex] = useState(null);
  const [query, setQuery] = useState('');
  const [firstError, setFirstError] = useState('');
  const [secondError, setSecondError] = useState('');
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const lettersOnly = (s) => s.replace(/[^A-Za-z\s]/g, '');
  const digitsOnly = (s) => s.replace(/\D/g, '');

  const openForm = (i) => {
    setEditingIndex(i);
    setFirstError('');
    setSecondError('');
    setFormError('');
    setFirst(i >= 0 ? list[i][0] : '');
    setSecond(i >= 0 ? list[i][1] : '');
  };

  const save = async () => {
    if (!first.trim()) {
      setFormError(isContact ? 'Nama wajib diisi.' : 'Pertanyaan wajib diisi.');

      return;
    }

    if (isContact && !second.trim()) {
      setFormError('Nomor telepon wajib diisi.');

      return;
    }

    if (!isContact && !first.trim().endsWith('?')) {
      setFormError('Pertanyaan harus diakhiri tanda tanya (?).');

      return;
    }

    // Kontak memakai endpoint khusus; daftar lainnya disimpan lewat updateDb.
    if (onSave) {
      setBusy(true);

      try {
        await onSave(editingIndex >= 0 ? list[editingIndex] : null, first.trim(), second);
        setEditingIndex(null);
      } catch (e) {
        setFormError(e.message);
      } finally {
        setBusy(false);
      }

      return;
    }

    updateDb((d) => {
      if (editingIndex >= 0) {
        d[listKey][editingIndex] = [first.trim(), second, d[listKey][editingIndex][2]];
      } else {
        d[listKey].push([first.trim(), second]);
      }
    });

    setEditingIndex(null);
  };

  const filteredItems = list
    .map((it, i) => [it, i])
    .filter(([it]) =>
      (it[0] + ' ' + it[1]).toLowerCase().includes(query.trim().toLowerCase()),
    );

  const ErrorText = ({ t }) =>
    t ? <span className="block text-xs text-red-600 mt-1 font-normal">{t}</span> : null;

  return (
    <SubPage title={title} onNavigate={onNavigate}>
      <Button className="w-full mb-3" onClick={() => openForm(-1)}>
        <Icon name="plus" size={18} />
        Tambah
      </Button>
      <SearchInput
        value={query}
        onChange={setQuery}
        placeholder={
          isContact
            ? 'Cari nama atau nomor telepon...'
            : 'Cari pertanyaan atau jawaban...'
        }
      />
      {formError && editingIndex === null && (
        <p className="text-red-600 text-sm mb-2">{formError}</p>
      )}
      {filteredItems.map(([[x, y], i]) => (
        <div key={i} className="bg-white border rounded-xl p-4 mb-2">
          <div className="font-semibold">{x}</div>
          <div className="text-sm text-gray-600 whitespace-pre-line">{y}</div>
          <div className="flex gap-2 mt-2">
            {deletingIndex === i ? (
              <>
                <Button
                  className="!py-1 flex-1 !bg-red-600"
                  style={{
                    background: '#dc2626',
                  }}
                  onClick={async () => {
                    if (onDelete) {
                      try {
                        await onDelete(list[i]);
                      } catch (e) {
                        setFormError(e.message);
                      }
                    } else {
                      updateDb((d) => {
                        d[listKey].splice(i, 1);
                      });
                    }

                    setDeletingIndex(null);
                  }}
                >
                  Ya, hapus
                </Button>
                <Button
                  outline
                  className="!py-1 flex-1"
                  onClick={() => setDeletingIndex(null)}
                >
                  Batal
                </Button>
              </>
            ) : (
              <>
                <Button outline className="!py-1 flex-1" onClick={() => openForm(i)}>
                  Edit
                </Button>
                <Button
                  outline
                  className="!py-1 flex-1 !text-red-600 !border-red-300"
                  onClick={() => setDeletingIndex(i)}
                >
                  Hapus
                </Button>
              </>
            )}
          </div>
        </div>
      ))}
      {list.length === 0 && (
        <p className="text-center text-sm text-gray-500">Belum ada data.</p>
      )}
      {list.length > 0 && filteredItems.length === 0 && (
        <p className="text-center text-sm text-gray-500">Tidak ditemukan.</p>
      )}
      {editingIndex !== null && (
        <Sheet
          title={editingIndex >= 0 ? 'Edit' : 'Tambah'}
          onClose={() => setEditingIndex(null)}
        >
          <Field label={firstLabel}>
            <input
              value={first}
              placeholder={isContact ? '' : 'Contoh: Bagaimana cara ...?'}
              onChange={(e) => {
                const r = e.target.value;

                if (isContact) {
                  const c = lettersOnly(r);

                  setFirst(c);

                  setFirstError(
                    c !== r
                      ? 'Nama hanya boleh diisi huruf (tanpa angka atau simbol).'
                      : '',
                  );
                } else {
                  setFirst(r);
                }

                setFormError('');
              }}
              className={INPUT_CLASS}
            />
            <ErrorText t={firstError} />
          </Field>
          <Field label={secondLabel}>
            {isMultiline ? (
              <textarea
                value={second}
                onChange={(e) => setSecond(e.target.value)}
                rows="5"
                className={INPUT_CLASS}
              />
            ) : (
              <input
                value={second}
                inputMode={isContact ? 'numeric' : 'text'}
                placeholder={isContact ? '08xxxxxxxxxx' : ''}
                onChange={(e) => {
                  const r = e.target.value;

                  if (isContact) {
                    const c = digitsOnly(r);

                    setSecond(c);

                    setSecondError(
                      c !== r
                        ? 'Nomor telepon hanya boleh diisi angka (tanpa huruf atau simbol).'
                        : '',
                    );
                  } else {
                    setSecond(r);
                  }

                  setFormError('');
                }}
                className={INPUT_CLASS}
              />
            )}
            <ErrorText t={secondError} />
          </Field>
          {formError && <p className="text-red-600 text-sm mb-2">{formError}</p>}
          <Button className="w-full" onClick={save} disabled={busy}>
            {busy ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </Sheet>
      )}
    </SubPage>
  );
}
/*ANX*/
