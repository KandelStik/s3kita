// Klien untuk server API S3KITA (PostgreSQL).
const TOKEN_KEY = 's3tok';
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/+$/, '');

export const getToken = () => {
  try {
    return localStorage.getItem(TOKEN_KEY) || '';
  } catch (e) {
    return '';
  }
};

export const setToken = (token) => {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch (e) {}
};

let onUnauthorized = () => {};

// Dipanggil saat server menolak token (sesi habis / akun dihapus).
export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function request(method, path, body) {
  const token = getToken();
  let response;

  try {
    response = await fetch(API_BASE_URL + '/api' + path, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    throw new ApiError(0, 'Tidak dapat terhubung ke server. Periksa koneksi Anda.');
  }

  if (response.status === 204) return null;

  let data = null;

  try {
    data = await response.json();
  } catch (e) {}

  if (!response.ok) {
    // 401 pada endpoint login hanya berarti PIN/kata sandi salah.
    if (response.status === 401 && !path.startsWith('/auth/')) onUnauthorized();

    throw new ApiError(response.status, (data && data.error) || 'Terjadi kesalahan.');
  }

  return data;
}

export const api = {
  loginResident: (pin) => request('POST', '/auth/resident', { pin }),
  loginOfficer: (username, password) =>
    request('POST', '/auth/officer', { username, password }),
  me: () => request('GET', '/auth/me'),
  helpContacts: () => request('GET', '/public/help-contacts'),

  listResidents: () => request('GET', '/residents'),
  saveResident: (id, data) =>
    id ? request('PUT', '/residents/' + id, data) : request('POST', '/residents', data),
  deleteResident: (id) => request('DELETE', '/residents/' + id),

  listAccounts: () => request('GET', '/accounts'),
  saveAccount: (id, data) =>
    id ? request('PUT', '/accounts/' + id, data) : request('POST', '/accounts', data),
  deleteAccount: (id) => request('DELETE', '/accounts/' + id),

  listContacts: () => request('GET', '/contacts'),
  saveContact: (id, data) =>
    id ? request('PUT', '/contacts/' + id, data) : request('POST', '/contacts', data),
  deleteContact: (id) => request('DELETE', '/contacts/' + id),

  getCommunity: () => request('GET', '/community'),
  saveAnnouncement: (id, data) =>
    id
      ? request('PUT', '/community/announcements/' + id, data)
      : request('POST', '/community/announcements', data),
  saveActivity: (id, data) =>
    id
      ? request('PUT', '/community/activities/' + id, data)
      : request('POST', '/community/activities', data),
  confirmAttendance: (id, present) =>
    request('PUT', '/community/activities/' + id + '/attendance', { present }),
  saveMeetingResult: (id, data) =>
    request('PUT', '/community/activities/' + id + '/result', data),
  saveReport: (id, data) =>
    id
      ? request('PUT', '/community/reports/' + id, data)
      : request('POST', '/community/reports', data),
  deleteReport: (id) => request('DELETE', '/community/reports/' + id),
  setReportPriority: (id, priority) =>
    request('PUT', '/community/reports/' + id + '/priority', { priority }),
  handleReport: (id, data) =>
    request('PUT', '/community/reports/' + id + '/handling', data),
  setReportSupport: (id, supported) =>
    request('PUT', '/community/reports/' + id + '/support', { supported }),
  saveFaq: (id, data) =>
    id
      ? request('PUT', '/community/faqs/' + id, data)
      : request('POST', '/community/faqs', data),
  deleteFaq: (id) => request('DELETE', '/community/faqs/' + id),
};
