import { Logo } from '../components/ui/Logo.jsx';

export function WelcomeScreen({ app }) {
  const { setScreen } = app;

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-8 py-10 text-center"
      style={{
        background: '#FAF8F4',
      }}
    >
      <Logo />
      <div
        role="heading"
        aria-level="1"
        className="mt-7 text-xl font-bold leading-7"
        style={{
          color: '#00514B',
        }}
      >
        Selamat datang di S3KITA
      </div>
      <p className="mt-4 max-w-[260px] text-sm text-black">
        Satu platform untuk informasi dan layanan RT/RW. Silakan pilih akses sesuai peran
        Anda.
      </p>
      <div className="mt-12 w-full max-w-[340px] flex flex-col gap-3">
        {[
          ['Warga', 'warga'],
          ['Pengurus', 'pengurus'],
        ].map(([l, v]) => (
          <button
            key={v}
            onClick={() => setScreen(v)}
            className="w-full h-12 rounded-xl bg-white border font-semibold flex items-center justify-center"
            style={{
              color: '#0B6359',
              borderColor: '#0B6359',
            }}
          >
            {l}
          </button>
        ))}
      </div>
    </div>
  );
}
