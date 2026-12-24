export const getAccountId = (account) =>
  account.role === 'Administrator'
    ? 'administrator'
    : account.role === 'RW'
      ? 'ketuarw' + account.rw
      : 'ketuart' + account.rt;

export const normalizeHouseNumber = (house) =>
  String(house || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .padStart(4, '0')
    .slice(-4);

export const generatePin = (resident) =>
  '0503' +
  normalizeHouseNumber(resident.house) +
  (resident.nama.trim()[0] || '').toUpperCase();
