// Mengubah baris database ke bentuk yang dipakai front-end.
// Hash kata sandi tidak pernah ikut dikirim.

export const residentToApi = (r) => ({
  id: r.id,
  nama: r.name,
  sapa: r.greeting,
  house: r.house,
  phone: r.phone || '',
  pin: r.pin,
});

export const officerToApi = (a) => ({
  id: a.id,
  name: a.name,
  role: a.role,
  rw: a.rw,
  rt: a.rt,
  phone: a.phone || '',
  userId: a.user_id,
});

export const contactToApi = (c) => ({ id: c.id, name: c.name, phone: c.phone });
