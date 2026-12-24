// Aturan ID pengurus dan PIN warga.
// Sama dengan src/utils/account.js di front-end; server adalah sumber kebenaran.

export const getOfficerUserId = ({ role, rw, rt }) =>
  role === 'Administrator' ? 'administrator' : role === 'RW' ? 'ketuarw' + rw : 'ketuart' + rt;

export const toHouseKey = (house) =>
  String(house || '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .padStart(4, '0')
    .slice(-4);

export const buildPin = ({ rt, rw, house, name }) =>
  rt + rw + toHouseKey(house) + (name.trim()[0] || '').toUpperCase();
