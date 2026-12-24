import { useCallback, useEffect, useState } from 'react';

import { api, getToken, setToken, setUnauthorizedHandler } from '../api/client.js';
import { STORAGE_KEY } from '../constants/config.js';
import { seedData } from '../data/seedData.js';
import { loadFromStorage, saveToStorage } from '../utils/storage.js';

const FONT_SIZES = {
  Normal: '16px',
  Besar: '19px',
  'Sangat Besar': '22px',
};

// Data warga, kontak pengurus, dan akun pengurus disimpan di PostgreSQL
// (lewat server API). Di browser hanya ada salinan sementara di memori,
// tidak ditulis ke localStorage.
const SERVER_KEYS = ['warga', 'kon', 'acc', 'ann', 'ev', 'rep', 'faq', 'units'];

const withoutServerData = (db) => {
  const copy = { ...db };

  SERVER_KEYS.forEach((key) => delete copy[key]);

  return copy;
};

// Menyesuaikan data lama yang sudah tersimpan di browser.
function loadDatabase() {
  const db = loadFromStorage(STORAGE_KEY, seedData);

  // Data lama (termasuk kata sandi teks biasa) dibuang dari browser.
  SERVER_KEYS.forEach((key) => {
    db[key] = [];
  });

  if (db && db.ann) {
    db.ann.forEach((announcement) => {
      if (!announcement.file) {
        announcement.file = announcement.title + '.pdf';
      }
    });
  }

  if (db && db.ev) {
    db.ev.forEach((event) => {
      if (event.type === 'Wajib Hadir') {
        event.type = 'Wajib';
      } else if (event.type === 'Terbuka untuk warga') {
        event.type = 'Opsional';
      }
    });
  }

  return db;
}

export function useAppState() {
  // Data aplikasi dan sesi login
  const [db, setDb] = useState(loadDatabase);
  const [user, setUserState] = useState(() =>
    getToken() ? loadFromStorage('s3u', null) : null,
  );

  // Keluar (null) juga menghapus token login.
  const setUser = useCallback((value, token) => {
    if (token !== undefined || value === null) setToken(value ? token : '');

    setUserState(value);
  }, []);

  // Navigasi
  const [screen, setScreen] = useState('welcome');
  const [tab, setTab] = useState('Beranda');
  const [page, setPage] = useState(null);
  const [modal, setModal] = useState(null);

  // Tampilan dan filter
  const [fontSize, setFontSize] = useState(() => loadFromStorage('s3fs', 'Normal'));
  const [query, setQuery] = useState('');
  const [categoryTab, setCategoryTab] = useState('Semua');
  const [listTab, setListTab] = useState('Semua');
  const [statusTab, setStatusTab] = useState('Semua');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  // Isian form
  const [error, setError] = useState('');
  const [firstInput, setFirstInput] = useState('');
  const [secondInput, setSecondInput] = useState('');
  const [photo, setPhoto] = useState('');

  useEffect(() => {
    saveToStorage(STORAGE_KEY, withoutServerData(db));
  }, [db]);

  useEffect(() => {
    saveToStorage('s3u', user);
  }, [user]);

  useEffect(() => {
    saveToStorage('s3fs', fontSize);
    document.documentElement.style.fontSize = FONT_SIZES[fontSize];
    document.documentElement.setAttribute('data-fs', fontSize);
  }, [fontSize]);

  // Sesi ditolak server (habis / akun dihapus): kembali ke layar awal.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      setScreen('welcome');
    });
  }, [setUser]);

  // Memuat data dari server sesuai peran pengguna yang masuk.
  const reloadDirectory = useCallback(async () => {
    if (!user) return;

    const isOfficer = user.role === 'admin';
    const canManageAccounts =
      isOfficer && (user.level === 'Administrator' || user.level === 'RW');

    const [kon, warga, acc] = await Promise.all([
      api.listContacts(),
      isOfficer ? api.listResidents() : [],
      canManageAccounts ? api.listAccounts() : [],
    ]);
    const community = await api.getCommunity();

    setDb((current) => ({
      ...current,
      ...community,
      // Bentuk lama [nama, nomor] dipertahankan; elemen ke-3 adalah id.
      kon: kon.map((c) => [c.name, c.phone, c.id]),
      warga,
      acc,
    }));
  }, [user]);

  useEffect(() => {
    reloadDirectory().catch((e) => {
      setModal({
        type: 'msg',
        title: 'Gagal memuat data',
        message: e.message || 'Data tidak dapat dimuat dari server.',
      });
    });
  }, [reloadDirectory]);

  // Mengubah salinan data, lalu menyimpannya sebagai state baru.
  const updateDb = useCallback(
    async (change) => {
      const next = JSON.parse(JSON.stringify(db));

      change(next);

      const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);
      const byId = (list) => new Map(list.map((item) => [item.id, item]));

      try {
        const oldAnnouncements = byId(db.ann);
        for (const item of next.ann) {
          if (same(oldAnnouncements.get(item.id), item)) continue;
          await api.saveAnnouncement(oldAnnouncements.has(item.id) ? item.id : null, {
            title: item.title,
            body: item.body,
            category: item.cat,
            validFrom: item.pub || new Date().toISOString().slice(0, 10),
            validUntil: item.until,
            attachment: item.attachment || '',
            filename: item.file,
          });
        }

        const oldEvents = byId(db.ev);
        for (const event of next.ev) {
          const previous = oldEvents.get(event.id);
          if (
            !previous ||
            !same(
              [
                previous.title,
                previous.date,
                previous.t1,
                previous.t2,
                previous.place,
                previous.type,
              ],
              [event.title, event.date, event.t1, event.t2, event.place, event.type],
            )
          ) {
            await api.saveActivity(previous ? event.id : null, {
              name: event.title,
              date: event.date,
              startTime: (event.t1 || '19.00').replace('.', ':'),
              endTime: event.t2 ? event.t2.replace('.', ':') : '',
              place: event.place,
              attendanceType: event.type,
            });
          }
          if (!previous) continue;

          const oldRsvp = previous.rsvp || {};
          const newRsvp = event.rsvp || {};
          if (
            user.role === 'warga' &&
            oldRsvp[user.name] !== newRsvp[user.name] &&
            typeof newRsvp[user.name] === 'boolean'
          ) {
            await api.confirmAttendance(event.id, newRsvp[user.name]);
          }
          if (!same(previous.res, event.res) && event.res) {
            await api.saveMeetingResult(event.id, {
              decision: event.res.dec.join('\n'),
              followUp: event.res.fu.join('\n'),
            });
          }
        }

        const oldReports = byId(db.rep);
        const nextReports = byId(next.rep);
        for (const report of db.rep) {
          if (!nextReports.has(report.id)) await api.deleteReport(report.id);
        }
        for (const report of next.rep) {
          const previous = oldReports.get(report.id);
          if (!previous) {
            await api.saveReport(null, {
              title: report.title,
              description: report.text,
              category: report.cat,
              location: report.loc,
              anonymous: report.anon,
              photo: report.photos?.[0] || '',
            });
            continue;
          }

          if (
            !same(
              [
                previous.title,
                previous.text,
                previous.cat,
                previous.loc,
                previous.anon,
                previous.photos,
              ],
              [
                report.title,
                report.text,
                report.cat,
                report.loc,
                report.anon,
                report.photos,
              ],
            )
          ) {
            const addedPhoto = (report.photos || []).find(
              (photo) => !(previous.photos || []).includes(photo),
            );
            await api.saveReport(report.id, {
              title: report.title,
              description: report.text,
              category: report.cat,
              location: report.loc,
              anonymous: report.anon,
              photo: addedPhoto || '',
            });
          }
          if (previous.prio !== report.prio) {
            await api.setReportPriority(report.id, report.prio);
          }
          if (
            previous.status !== report.status ||
            previous.note !== report.note ||
            previous.doneFoto !== report.doneFoto
          ) {
            await api.handleReport(report.id, {
              status: report.status,
              note: report.note,
              completionPhoto: report.doneFoto || '',
            });
          }
          if (user.role === 'warga') {
            const wasSupported = (previous.votes || []).includes(user.name);
            const isSupported = (report.votes || []).includes(user.name);
            if (wasSupported !== isSupported) {
              await api.setReportSupport(report.id, isSupported);
            }
          }
        }

        const faqIds = new Set(next.faq.map((faq) => faq[2]).filter(Boolean));
        for (const faq of db.faq) {
          if (faq[2] && !faqIds.has(faq[2])) await api.deleteFaq(faq[2]);
        }
        for (let index = 0; index < next.faq.length; index += 1) {
          const faq = next.faq[index];
          const previous = db.faq.find((item) => item[2] === faq[2]);
          if (!previous || !same(previous.slice(0, 2), faq.slice(0, 2))) {
            await api.saveFaq(previous ? faq[2] : null, {
              question: faq[0],
              answer: faq[1],
              sortOrder: index,
            });
          }
        }

        const community = await api.getCommunity();
        setDb((current) => ({ ...current, ...community }));
        return true;
      } catch (e) {
        setModal({
          type: 'msg',
          title: 'Gagal menyimpan data',
          message: e.message || 'Data tidak berhasil disimpan ke server.',
        });
        return false;
      }
    },
    [db, setModal, user],
  );

  return {
    db,
    updateDb,
    user,
    setUser,
    reloadDirectory,
    screen,
    setScreen,
    tab,
    setTab,
    page,
    setPage,
    modal,
    setModal,
    fontSize,
    setFontSize,
    query,
    setQuery,
    categoryTab,
    setCategoryTab,
    listTab,
    setListTab,
    statusTab,
    setStatusTab,
    from,
    setFrom,
    to,
    setTo,
    error,
    setError,
    firstInput,
    setFirstInput,
    secondInput,
    setSecondInput,
    photo,
    setPhoto,
  };
}
