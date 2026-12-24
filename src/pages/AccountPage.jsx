import { useState } from 'react';
import { api } from '../api/client.js';
import { SearchInput } from '../components/layout/SearchInput.jsx';
import { SubPage } from '../components/layout/SubPage.jsx';
import { Button } from '../components/ui/Button.jsx';
import { Field } from '../components/ui/Field.jsx';
import { Icon } from '../components/ui/Icon.jsx';
import { PasswordInput } from '../components/ui/PasswordInput.jsx';
import { Sheet } from '../components/ui/Sheet.jsx';
import { INPUT_CLASS } from '../constants/theme.js';
import { getAccountId } from '../utils/account.js';

export function AccountPage({ db, onNavigate, reload, level: level, me }) {
  const isAdministrator = level === 'Administrator';
  const [editingIndex, setEditingIndex] = useState(null);
  const [form, setForm] = useState({});
  const [formError, setFormError] = useState('');
  const [deletingIndex, setDeletingIndex] = useState(null);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [listError, setListError] = useState('');

  const accounts = db.acc
    .map((x, i) => [x, i])
    .filter(
      ([x]) =>
        (isAdministrator
          ? x.role !== 'Administrator'
          : x.role === 'RT' && x.rw === me.rw) &&
        (x.name + ' ' + x.role + ' ' + x.rt + ' ' + x.rw)
          .toLowerCase()
          .includes(query.trim().toLowerCase()),
    );

  const setField = (k, v) =>
    setForm((o) => ({
      ...o,
      [k]: v,
    }));

  const setDigits = (k, n) => (e) =>
    setField(k, e.target.value.replace(/\D/g, '').slice(0, n));

  const openForm = (i) => {
    setFormError('');
    setEditingIndex(i);

    setForm(
      i >= 0
        ? {
            ...db.acc[i],
            pass: '',
          }
        : {
            name: '',
            role: 'RT',
            rw: isAdministrator ? '' : me.rw,
            rt: '',
            phone: '',
            pass: '',
          },
    );
  };

  const role = isAdministrator ? form.role : 'RT';
  const rw = isAdministrator ? form.rw || '' : me.rw;

  const save = async () => {
    const n = (form.name || '').trim();
    const isNew = editingIndex < 0;

    // Saat mengubah akun, kata sandi boleh dikosongkan (tidak diganti).
    if (!n || (isNew && !form.pass)) {
      setFormError('Nama dan kata sandi wajib diisi.');

      return;
    }

    if (!rw || (role === 'RT' && !form.rt)) {
      setFormError(
        role === 'RT' ? 'Nomor RT dan RW wajib diisi.' : 'Nomor RW wajib diisi.',
      );

      return;
    }

    if (form.pass && form.pass.length < 6) {
      setFormError('Kata sandi minimal 6 karakter.');

      return;
    }

    if (
      db.acc.some(
        (x, j) => j !== editingIndex && x.name.toLowerCase() === n.toLowerCase(),
      )
    ) {
      setFormError('Nama ini sudah dipakai akun lain. Gunakan nama yang berbeda.');

      return;
    }

    const o = {
      name: n,
      role,
      rw: rw.padStart(2, '0'),
      rt: role === 'RT' ? form.rt.padStart(2, '0') : '',
      phone: form.phone || '',
    };

    if (
      db.acc.some((x, j) => j !== editingIndex && getAccountId(x) === getAccountId(o))
    ) {
      setFormError('Username ' + getAccountId(o) + ' sudah dipakai akun lain.');

      return;
    }

    setBusy(true);

    try {
      await api.saveAccount(isNew ? null : db.acc[editingIndex].id, {
        name: o.name,
        role: o.role,
        rw: o.rw,
        rt: o.rt,
        phone: o.phone,
        password: form.pass,
      });

      await reload();
      setEditingIndex(null);
    } catch (e) {
      setFormError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (account) => {
    setListError('');

    try {
      await api.deleteAccount(account.id);
      await reload();
    } catch (e) {
      setListError(e.message);
    }

    setDeletingIndex(null);
  };

  const getPositionLabel = (x) =>
    x.role === 'RW' ? 'Ketua RW ' + x.rw : 'Ketua RT ' + x.rt + ' / RW ' + x.rw;

  return (
    <SubPage
      title={isAdministrator ? 'Kelola Akun Pengurus' : 'Kelola Akun Ketua RT'}
      onNavigate={onNavigate}
    >
      <p className="text-xs text-gray-500 mb-3">
        {isAdministrator
          ? 'Administrator dapat membuat, mengubah, dan menghapus akun Ketua RW dan Ketua RT. Pengurus masuk memakai username (ketuarw + nomor RW, atau ketuart + nomor RT) dan kata sandi.'
          : 'Anda dapat mengelola akun Ketua RT di RW ' +
            me.rw +
            '. Ketua RT masuk memakai username ketuart + nomor RT dan kata sandi.'}
      </p>
      <Button className="w-full mb-3" onClick={() => openForm(-1)}>
        <Icon name="plus" size={18} />
        Tambah
      </Button>
      {listError && <p className="text-red-600 text-sm mb-2">{listError}</p>}
      <SearchInput
        value={query}
        onChange={setQuery}
        placeholder="Cari nama atau jabatan..."
      />
      {accounts.map(([x, i]) => (
        <div key={i} className="bg-white border rounded-xl p-4 mb-2">
          <div className="font-semibold">{x.name}</div>
          <div className="text-xs text-gray-500">
            {getPositionLabel(x)}
            {x.phone ? ' · ' + x.phone : ''}
          </div>
          <div className="text-xs text-gray-500">
            {'Username: '}
            <b>{getAccountId(x)}</b>
          </div>
          <div className="flex gap-2 mt-3">
            {deletingIndex === i ? (
              <>
                <Button className="!py-1 flex-1 !bg-red-600" onClick={() => remove(x)}>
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
      {accounts.length === 0 && (
        <p className="text-center text-sm text-gray-500">
          {query ? 'Tidak ditemukan.' : 'Belum ada akun.'}
        </p>
      )}
      {editingIndex !== null && (
        <Sheet
          title={editingIndex >= 0 ? 'Edit Akun' : 'Tambah Akun'}
          onClose={() => setEditingIndex(null)}
        >
          <Field label="Nama">
            <input
              value={form.name}
              onChange={(e) => setField('name', e.target.value)}
              className={INPUT_CLASS}
            />
          </Field>
          {isAdministrator && (
            <Field label="Jabatan">
              <select
                value={form.role}
                onChange={(e) => setField('role', e.target.value)}
                className={INPUT_CLASS}
              >
                <option value="RW">Ketua RW</option>
                <option value="RT">Ketua RT</option>
              </select>
            </Field>
          )}
          <div className="g2 grid grid-cols-2 gap-2">
            {role === 'RT' && (
              <Field label="Nomor RT">
                <input
                  value={form.rt}
                  inputMode="numeric"
                  onChange={setDigits('rt', 2)}
                  className={INPUT_CLASS}
                />
              </Field>
            )}
            {isAdministrator ? (
              <Field label="Nomor RW">
                <input
                  value={form.rw}
                  inputMode="numeric"
                  onChange={setDigits('rw', 2)}
                  className={INPUT_CLASS}
                />
              </Field>
            ) : (
              <Field label="Nomor RW">
                <div className={INPUT_CLASS + ' bg-gray-50 text-gray-600'}>{me.rw}</div>
              </Field>
            )}
          </div>
          <Field label="Nomor WhatsApp (opsional)">
            <input
              value={form.phone}
              inputMode="numeric"
              onChange={setDigits('phone', 14)}
              className={INPUT_CLASS}
            />
          </Field>
          <PasswordInput
            label="Kata Sandi"
            value={form.pass}
            onChange={(e) => setField('pass', e.target.value)}
            placeholder={
              editingIndex >= 0 ? 'Kosongkan jika tidak diganti' : 'Minimal 6 karakter'
            }
          />
          {formError && <p className="text-red-600 text-sm mb-2">{formError}</p>}
          <Button className="w-full" onClick={save} disabled={busy}>
            {busy ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </Sheet>
      )}
    </SubPage>
  );
}
