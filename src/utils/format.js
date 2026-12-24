import { TODAY } from '../constants/config.js';

export const getWhatsappLink = (phone) =>
  'https://wa.me/62' +
  String(phone || '')
    .replace(/\D/g, '')
    .replace(/^0/, '');

export const formatDate = (date) =>
  new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

export const formatDays = (value) =>
  value == null
    ? '-'
    : (Math.round(value * 10) / 10).toString().replace('.', ',') + ' hari';

export const formatPercent = (count, total) =>
  total
    ? (Math.round((count / total) * 1000) / 10).toString().replace('.', ',') + '%'
    : '0%';

export const getPeriodText = (from, to, reports) => {
  const dates = reports.map((r) => r.date).sort();

  if (!from && !to) {
    return (
      'Semua periode' +
      (dates.length
        ? ' (' + formatDate(dates[0]) + ' – ' + formatDate(dates[dates.length - 1]) + ')'
        : '')
    );
  }

  return (
    (from ? formatDate(from) : 'awal') + ' – ' + (to ? formatDate(to) : formatDate(TODAY))
  );
};

export const sortAlphabetically = (a, b) => a.localeCompare(b);
