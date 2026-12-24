import { MONTH_NAMES } from '../constants/config.js';
import { addDays, getDayDifference, getWeekStart, nextMonth } from './date.js';

export const makeVotes = (n) =>
  Array.from(
    {
      length: n,
    },
    (_, i) => 'w' + i,
  );

export const isOwnReport = (report, user) =>
  user.role === 'warga' &&
  (report.ownH && user.house
    ? report.ownH === user.house
    : (report.own || report.by) === user.name);

export const getReporterName = (report, user) =>
  report.anon && isOwnReport(report, user) ? 'Anonim (Anda)' : report.by;

export const sortByDateDesc = (x, y) => y.date.localeCompare(x.date) || y.id - x.id;

export const analyzeReports = (reports) => {
  const countBy = (f) => {
    const m = {};

    reports.forEach((r) => {
      const k = f(r);

      m[k] = (m[k] || 0) + 1;
    });

    return Object.entries(m).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  };

  const statusCounts = {
    Diterima: 0,
    Diproses: 0,
    Selesai: 0,
  };

  reports.forEach((r) => {
    statusCounts[r.status] = (statusCounts[r.status] || 0) + 1;
  });

  const average = (l, f) =>
    l.length ? l.reduce((s, r) => s + f(r), 0) / l.length : null;

  return {
    n: reports.length,
    st: statusCounts,
    pct: reports.length ? Math.round((statusCounts.Selesai / reports.length) * 100) : 0,
    cat: countBy((r) => r.cat),
    loc: countBy((r) => (r.loc || '-').trim()),
    prio: reports.filter((r) => r.prio).length,
    votes: reports.reduce((s, r) => s + r.votes.length, 0),
    avgDone: average(
      reports.filter((r) => r.status === 'Selesai' && r.prog && r.prog.Selesai),
      (r) => getDayDifference(r.date, r.prog.Selesai),
    ),
    avgResp: average(
      reports.filter((r) => r.prog && r.prog.Diproses),
      (r) => getDayDifference(r.date, r.prog.Diproses),
    ),
  };
};

export const getReportTrend = (reports) => {
  if (!reports.length) {
    return {
      unit: '',
      rows: [],
      max: 0,
    };
  }

  const dates = reports.map((r) => r.date).sort();
  const firstDate = dates[0];
  const lastDate = dates[dates.length - 1];
  const isWeekly = getDayDifference(firstDate, lastDate) <= 90;
  const key = (d) => (isWeekly ? getWeekStart(d) : d.slice(0, 7));

  const getLabel = (k) =>
    isWeekly
      ? +k.slice(8, 10) + '/' + +k.slice(5, 7)
      : MONTH_NAMES[+k.slice(5, 7) - 1] + ' ' + k.slice(2, 4);

  const keys = [];
  let c = key(firstDate);
  const end = key(lastDate);

  while (c <= end) {
    keys.push(c);
    c = isWeekly ? addDays(c, 7) : nextMonth(c);
  }

  const rows = keys
    .slice(-12)
    .map((k) => [getLabel(k), reports.filter((r) => key(r.date) === k).length]);

  return {
    unit: isWeekly ? 'Per minggu (tanggal awal minggu)' : 'Per bulan',
    rows,
    max: Math.max(1, ...rows.map((x) => x[1])),
  };
};
