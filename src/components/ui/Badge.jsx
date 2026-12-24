export const Badge = ({ label }) => {
  const m = {
    Penting: 'bg-amber-100 text-amber-800',
    Prioritas: 'bg-amber-100 text-amber-800',
    Diproses: 'bg-amber-100 text-amber-800',
    Umum: 'bg-blue-100 text-blue-800',
    Diterima: 'bg-blue-100 text-blue-800',
    Selesai: 'bg-green-100 text-green-800',
    Warga: 'bg-white/20 text-white',
    Pengurus: 'bg-white/20 text-white',
  };

  return <span className={'pill ' + (m[label] || 'bg-gray-100')}>{label}</span>;
};
