import { TODAY } from '../constants/config.js';
import { getDayDifference } from '../utils/date.js';

// Menambahkan data turunan dan aksi bersama ke state aplikasi.
export function getAppContext(state) {
  const {
    db,
    user,
    query,
    setTab,
    setPage,
    setModal,
    setPhoto,
    setError,
    setFirstInput,
    setSecondInput,
    setCategoryTab,
    setListTab,
    setStatusTab,
  } = state;

  // Peran pengguna yang sedang masuk
  const role = user.role;
  const isAdmin = role === 'admin';
  // Data akun sendiri berasal dari sesi login (kata sandi tidak ada di browser).
  const myAccount = isAdmin
    ? { name: user.name, role: user.level, rw: user.rw || '', rt: user.rt || '' }
    : {};
  const level = isAdmin ? user.level || myAccount.role || 'RT' : null;

  // Pengumuman, kegiatan, dan laporan
  const activeAnnouncements = db.ann.filter((x) => x.until >= TODAY);
  const expiredAnnouncements = db.ann.filter((x) => x.until < TODAY);
  const upcomingEvents = db.ev.filter((event) => event.date >= TODAY);
  const pastEvents = db.ev.filter((event) => event.date < TODAY);
  const eventsWithoutResult = pastEvents.filter((event) => !event.res);

  const sortedReports = [...db.rep].sort(
    (x, y) =>
      (isAdmin ? y.prio - x.prio : 0) || y.date.localeCompare(x.date) || y.id - x.id,
  );

  const matchesQuery = (text) => {
    return !query || text.toLowerCase().includes(query.toLowerCase());
  };

  const getNextId = (list) => {
    return Math.max(0, ...list.map((item) => item.id)) + 1;
  };

  const getTimeAgo = (date) => {
    const days = getDayDifference(date, TODAY);

    return days <= 0 ? 'hari ini' : days + ' hari lalu';
  };

  const changeTab = (tabName) => {
    setTab(tabName);
    setPage(null);
    setCategoryTab('Semua');
    setListTab('Semua');
    setStatusTab('Semua');
  };

  const editReport = (report) => {
    setPhoto('');
    setError('');
    setModal({ type: 'new', r: report });
  };

  const deleteReport = (report) => {
    setModal({ type: 'del', r: report });
  };

  const processReport = (report) => {
    setFirstInput(report.status === 'Diterima' ? 'Diproses' : 'Selesai');
    setSecondInput(report.note);
    setPhoto('');
    setModal({ type: 'proc', r: report });
  };

  return {
    ...state,
    role,
    isAdmin,
    myAccount,
    level,
    activeAnnouncements,
    expiredAnnouncements,
    upcomingEvents,
    pastEvents,
    eventsWithoutResult,
    sortedReports,
    matchesQuery,
    getNextId,
    getTimeAgo,
    changeTab,
    editReport,
    deleteReport,
    processReport,
    todayLabel: new Date(TODAY).toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
  };
}
