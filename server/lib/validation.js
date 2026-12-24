export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const fail = (message) => {
  throw new HttpError(400, message);
};

const text = (v) => (typeof v === 'string' ? v.trim() : '');

export const parseName = (v) => {
  const name = text(v).replace(/\s+/g, ' ');

  if (!name) fail('Nama wajib diisi.');
  if (name.length > 100) fail('Nama maksimal 100 karakter.');
  if (!/^\p{L}[\p{L}\s.'-]*$/u.test(name)) {
    fail('Nama hanya boleh berisi huruf, spasi, titik, apostrof, atau strip.');
  }

  return name;
};

export const parseHouse = (v) => {
  const house = text(v).toUpperCase();

  if (!house) fail('Nomor rumah wajib diisi.');
  if (!/^[A-Z0-9]{1,10}$/.test(house)) {
    fail('Nomor rumah hanya boleh huruf dan angka (maks. 10 karakter), mis. 18 atau 18B.');
  }

  return house;
};

export const parsePhone = (v, { required = false } = {}) => {
  const phone = text(v);

  if (!phone) {
    if (required) fail('Nomor telepon wajib diisi.');

    return null;
  }

  if (!/^\d{8,15}$/.test(phone)) fail('Nomor telepon harus 8-15 digit angka.');

  return phone;
};

export const parseGreeting = (v) => {
  const greeting = text(v);

  if (greeting.length > 50) fail('Sapaan maksimal 50 karakter.');

  return greeting;
};

export const parsePassword = (v) => {
  if (typeof v !== 'string' || v.length < 6) fail('Kata sandi minimal 6 karakter.');
  if (Buffer.byteLength(v) > 72) fail('Kata sandi terlalu panjang (maks. 72 byte).');

  return v;
};

export const parseNumber2 = (v, label) => {
  const digits = text(v);

  if (!/^\d{1,2}$/.test(digits)) fail(`Nomor ${label} wajib diisi (1-2 angka).`);

  return digits.padStart(2, '0');
};

export const parseId = (v) => {
  const id = Number(v);

  if (!Number.isInteger(id) || id <= 0) throw new HttpError(404, 'Data tidak ditemukan.');

  return id;
};
