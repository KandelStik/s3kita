import { useState } from 'react';
import { api } from '../api/client.js';
import { SearchInput } from '../components/layout/SearchInput.jsx';
import { SubPage } from '../components/layout/SubPage.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Field } from '../components/ui/Field.jsx';
import { Icon } from '../components/ui/Icon.jsx';
import { Sheet } from '../components/ui/Sheet.jsx';
import { INPUT_CLASS } from '../constants/theme.js';
import { generatePin, normalizeHouseNumber } from '../utils/account.js';

export function PinPage({ db, onNavigate, reload }) {
  const [editingIndex, setEditingIndex] = useState(null);
  const [name, setName] = useState('');
  const [house, setHouse] = useState('');
  const [greeting, setGreeting] = useState('');
  const [phone, setPhone] = useState('');
  const [busy, setBusy] = useState(false);
  const [listError, setListError] = useState('');
  const [formError, setFormError] = useState('');
  const [deletingIndex, setDeletingIndex] = useState(null);
  const [query, setQuery] = useState('');
  const [nameError, setNameError] = useState('');
  const [houseError, setHouseError] = useState('');

  const openForm = (i) => {
    setEditingIndex(i);
    setFormError('');
    setNameError('');
    setHouseError('');

    const w =
      i >= 0
        ? db.warga[i]
        : {
            nama: '',
            house: '',
            sapa: '',
            phone: '',
          };

    setName(w.nama);
    setHouse(String(w.house));
    setGreeting(w.sapa || '');
    setPhone(w.phone || '');
  };

  const residents = db.warga
    .map((w, i) => [w, i])
    .filter(([w]) =>
      (
        w.nama +
        ' ' +
        (w.sapa || '') +
        ' ' +
        w.house +
        ' ' +
        (w.phone || '') +
        ' ' +
        w.pin
      )
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
    );

  const previewPin =
    name.trim() && house
      ? generatePin({
          nama: name,
          house: house,
        })
      : '-';

  const save = async () => {
    const h = house.toUpperCase();

    if (!name.trim() || !h) {
      setFormError('Nama dan nomor rumah wajib diisi.');

      return;
    }

    if (
      db.warga.some(
        (w, j) =>
          j !== editingIndex && normalizeHouseNumber(w.house) === normalizeHouseNumber(h),
      )
    ) {
      setFormError('Rumah ini sudah punya PIN. Satu rumah hanya satu kepala keluarga.');

      return;
    }

    setBusy(true);

    try {
      await api.saveResident(editingIndex >= 0 ? db.warga[editingIndex].id : null, {
        nama: name.trim(),
        house: h,
        sapa: greeting.trim(),
        phone,
      });

      await reload();
      setEditingIndex(null);
    } catch (e) {
      setFormError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (resident) => {
    setListError('');

    try {
      await api.deleteResident(resident.id);
      await reload();
    } catch (e) {
      setListError(e.message);
    }

    setDeletingIndex(null);
  };

  return (
    <SubPage title="Kelola PIN Warga" onNavigate={onNavigate}>
      <p className="text-xs text-gray-500 mb-3">
        Satu PIN untuk satu kepala keluarga. Hanya kepala keluarga yang dapat masuk untuk
        melapor, mendukung laporan, dan konfirmasi kegiatan. PIN dibuat otomatis: RT + RW
        + No. rumah (huruf/angka) + huruf pertama nama.
      </p>
      <Button className="w-full mb-3" onClick={() => openForm(-1)}>
        <Icon name="plus" size={18} />
        Tambah
      </Button>
      {listError && <p className="text-red-600 text-sm mb-2">{listError}</p>}
      <SearchInput
        value={query}
        onChange={setQuery}
        placeholder="Cari nama, nomor rumah, atau PIN..."
      />
      {residents.map(([w, i]) => (
        <div key={i} className="bg-white border rounded-xl p-4 mb-2">
          <div className="flex justify-between items-start gap-2">
            <div>
              <div className="font-semibold">{w.nama}</div>
              <div className="text-xs text-gray-500">
                {'Rumah No. '}
                {w.house}
                {' · RT 05 / RW 03'}
              </div>
              {w.phone && (
                <div className="text-xs text-gray-500">{'Kontak: ' + w.phone}</div>
              )}
            </div>
            <b className="tracking-widest">{w.pin}</b>
          </div>
          <div className="flex gap-2 mt-3">
            {deletingIndex === i ? (
              <>
                <Button className="!py-1 flex-1 !bg-red-600" onClick={() => remove(w)}>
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
      {db.warga.length > 0 && residents.length === 0 && (
        <p className="text-center text-sm text-gray-500">Tidak ditemukan.</p>
      )}
      {editingIndex !== null && (
        <Sheet
          title={editingIndex >= 0 ? 'Edit Kepala Keluarga' : 'Tambah Kepala Keluarga'}
          onClose={() => setEditingIndex(null)}
        >
          <Field label="Nama kepala keluarga">
            <input
              value={name}
              onChange={(e) => {
                const r = e.target.value;
                const c = r.replace(/[^A-Za-z\s]/g, '');

                setName(c);

                setNameError(
                  c !== r
                    ? 'Nama hanya boleh diisi huruf (tanpa angka atau simbol).'
                    : '',
                );
              }}
              className={INPUT_CLASS}
            />
            {nameError && (
              <span className="block text-xs text-red-600 mt-1 font-normal">
                {nameError}
              </span>
            )}
          </Field>
          <Field label="Nomor rumah">
            <input
              value={house}
              maxLength="10"
              autoCapitalize="characters"
              onChange={(e) => {
                const r = e.target.value;
                const c = r.replace(/[^A-Za-z0-9]/g, '').toUpperCase();

                setHouse(c);

                setHouseError(
                  c !== r.toUpperCase()
                    ? 'Nomor rumah hanya boleh diisi huruf dan angka (tanpa spasi atau simbol), mis. 18 atau 18B.'
                    : '',
                );
              }}
              className={INPUT_CLASS}
            />
            {houseError && (
              <span className="block text-xs text-red-600 mt-1 font-normal">
                {houseError}
              </span>
            )}
          </Field>
          <Field label="Sapaan (opsional, mis. Bu Sari)">
            <input
              value={greeting}
              onChange={(e) => setGreeting(e.target.value)}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Nomor WhatsApp / kontak (opsional)">
            <input
              value={phone}
              inputMode="numeric"
              placeholder="08xxxxxxxxxx"
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 15))}
              className={INPUT_CLASS}
            />
          </Field>
          {editingIndex >= 0 && (
            <p className="text-xs text-gray-500 mb-2">
              Mengubah nama atau nomor rumah akan mengganti PIN.
            </p>
          )}
          <div className="bg-gray-50 rounded-xl p-3 mb-3 text-center">
            <div className="text-xs text-gray-500">PIN otomatis</div>
            <b className="text-xl tracking-widest">{previewPin}</b>
          </div>
          {formError && <p className="text-red-600 text-sm mb-2">{formError}</p>}
          <Button className="w-full" onClick={save} disabled={busy}>
            {busy ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </Sheet>
      )}
    </SubPage>
  );
}
