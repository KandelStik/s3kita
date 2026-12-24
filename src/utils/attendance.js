import { TODAY } from '../constants/config.js';
import { sortAlphabetically } from './format.js';

export const getAttendance = (db, from, to, eventType, isInvalidRange) => {
  const events = isInvalidRange
    ? []
    : db.ev
        .filter(
          (e) =>
            e.date < TODAY &&
            (!from || e.date >= from) &&
            (!to || e.date <= to) &&
            (eventType === 'Semua' || e.type === eventType),
        )
        .sort((x, y) => x.date.localeCompare(y.date) || x.id - y.id);

  const names = [
    ...new Set([
      ...db.warga.map((p) => p.sapa || p.nama),
      ...events.flatMap((e) => Object.keys(e.rsvp || {})),
    ]),
  ].sort(sortAlphabetically);

  const getStatus = (e, n) =>
    e.rsvp && n in e.rsvp ? (e.rsvp[n] ? 'Hadir' : 'Tidak hadir') : 'Belum konfirmasi';

  const rows = names.map((n) => {
    const c = {
      Hadir: 0,
      'Tidak hadir': 0,
      'Belum konfirmasi': 0,
    };

    events.forEach((e) => c[getStatus(e, n)]++);

    const tot = events.length;
    const pct = tot ? Math.round((c['Hadir'] / tot) * 100) : 0;
    const wj = events.filter((e) => e.type === 'Wajib');

    return {
      n,
      title: c['Hadir'],
      type: c['Tidak hadir'],
      b: c['Belum konfirmasi'],
      tot,
      pct,
      wj: wj.length,
      wjMiss: wj.filter((e) => getStatus(e, n) !== 'Hadir').length,
      lbl: tot ? (pct >= 75 ? 'Rajin' : pct >= 50 ? 'Cukup' : 'Jarang hadir') : '-',
    };
  });

  const ranked = [...rows].sort(
    (a, b) => b.pct - a.pct || b.h - a.h || sortAlphabetically(a.n, b.n),
  );

  const per = events.map((e) => {
    const H = names.filter((n) => getStatus(e, n) === 'Hadir');
    const T = names.filter((n) => getStatus(e, n) === 'Tidak hadir');
    const B = names.filter((n) => getStatus(e, n) === 'Belum konfirmasi');

    return {
      e,
      H,
      T,
      B,
      title: H.length,
      type: T.length,
      b: B.length,
      pct: names.length ? Math.round((H.length / names.length) * 100) : 0,
    };
  });

  return {
    evs: events,
    names,
    rows,
    ranked,
    per,
    stt: getStatus,
    avg: per.length ? Math.round(per.reduce((s, x) => s + x.pct, 0) / per.length) : 0,
    jarang: rows.filter((r) => r.lbl === 'Jarang hadir').length,
    rajin: rows.filter((r) => r.lbl === 'Rajin').length,
  };
};
