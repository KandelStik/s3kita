import { useEffect, useState } from 'react';

import { api } from '../api/client.js';
import { Field } from '../components/ui/Field.jsx';
import { Icon } from '../components/ui/Icon.jsx';
import { Logo } from '../components/ui/Logo.jsx';
import { PasswordInput } from '../components/ui/PasswordInput.jsx';
import { INPUT_CLASS, PRIMARY_COLOR } from '../constants/theme.js';
import { getWhatsappLink } from '../utils/format.js';

export function LoginScreen({ app }) {
  const {
    screen,
    firstInput,
    setUser,
    setError,
    secondInput,
    setScreen,
    setFirstInput,
    setSecondInput,
    error,
  } = app;

  const isResident = screen === 'warga';

  const [submitting, setSubmitting] = useState(false);
  const [help, setHelp] = useState({ accounts: [], ketuaRtPhone: '' });

  // Nomor untuk tautan "Lupa PIN / kata sandi" (tersedia sebelum login).
  useEffect(() => {
    api
      .helpContacts()
      .then(setHelp)
      .catch(() => {});
  }, []);

  const login = async () => {
    if (submitting) return;

    setSubmitting(true);
    setError('');

    try {
      if (isResident) {
        const { token, user } = await api.loginResident(firstInput.trim());

        setUser(user, token);
      } else {
        const { token, user } = await api.loginOfficer(firstInput, secondInput);

        setUser(user, token);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const administrator = help.accounts.find((x) => x.role === 'Administrator');

  const headOfRt = help.accounts.find(
    (x) => x.role === 'RT' && x.rt === '05' && x.rw === '03',
  );

  const renderContactLink = (ph, t) =>
    ph ? (
      <a
        href={getWhatsappLink(ph)}
        target="_blank"
        rel="noreferrer"
        className="font-semibold underline underline-offset-2"
        style={{
          color: PRIMARY_COLOR,
        }}
      >
        {t}
      </a>
    ) : (
      t
    );

  return (
    <div
      className="relative min-h-screen flex flex-col justify-center px-8 py-10"
      style={{
        background: '#FAF8F4',
      }}
    >
      <button
        onClick={() => {
          setScreen('welcome');
          setError('');
          setFirstInput('');
          setSecondInput('');
        }}
        className="absolute top-8 left-6 inline-flex items-center gap-1 text-sm font-semibold"
        style={{
          color: PRIMARY_COLOR,
        }}
      >
        <Icon name="chevron-left" size={18} />
        Kembali
      </button>
      <div className="w-full max-w-[360px] mx-auto">
        <Logo w={80} />
        <div
          className="text-center font-bold text-sm mt-2"
          style={{
            color: '#00514B',
          }}
        >
          S3KITA
        </div>
        <h1 className="text-xl font-bold text-center mt-6 mb-5">
          {'Masuk '}
          {isResident ? 'Warga' : 'Pengurus'}
        </h1>
        {isResident ? (
          <>
            <PasswordInput
              label="PIN"
              value={firstInput}
              onChange={(e) => setFirstInput(e.target.value)}
              placeholder="Masukkan PIN"
            />
            <p className="text-xs bg-amber-50 rounded-lg p-2 mb-3">
              {'Testing: PIN '}
              <b>05030012S</b>
              {
                ' (Bu Sari - RT 05 / RW 03). Format: RT + RW + No. rumah (4 karakter) + huruf pertama nama.'
              }
            </p>
            <p className="text-xs text-gray-500 mb-4">
              {'Lupa PIN? '}
              {renderContactLink(
                headOfRt ? headOfRt.phone : help.ketuaRtPhone,
                'Hubungi Ketua RT',
              )}
            </p>
          </>
        ) : (
          <>
            <Field label="Username">
              <input
                value={firstInput}
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck="false"
                onChange={(e) => setFirstInput(e.target.value)}
                className={INPUT_CLASS}
                placeholder="Masukkan username"
              />
            </Field>
            <PasswordInput
              label="Kata Sandi"
              value={secondInput}
              onChange={(e) => setSecondInput(e.target.value)}
              placeholder="Masukkan kata sandi"
            />
            {administrator?.phone && (
              <p className="text-xs text-gray-500 mb-4">
                {'Lupa kata sandi? '}
                {renderContactLink(administrator.phone, 'Hubungi Administrator')}
              </p>
            )}
          </>
        )}
        {error && <p className="text-red-600 text-sm mb-2">{error}</p>}
        <button
          onClick={login}
          disabled={submitting}
          className="w-full h-12 rounded-xl text-white font-semibold mt-2 disabled:opacity-60"
          style={{
            background: 'linear-gradient(90deg,#0B5A4C,#1E8068)',
          }}
        >
          {submitting ? 'Memproses...' : 'Masuk'}
        </button>
      </div>
    </div>
  );
}
