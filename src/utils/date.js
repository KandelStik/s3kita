export const addDays = (isoDate, days) => {
  const date = new Date(isoDate + 'T00:00:00Z');

  date.setUTCDate(date.getUTCDate() + days);

  return date.toISOString().slice(0, 10);
};

export const getDayDifference = (startDate, endDate) =>
  Math.round(
    (new Date(endDate + 'T00:00:00Z') - new Date(startDate + 'T00:00:00Z')) / 864e5,
  );

export const getWeekStart = (iso) =>
  addDays(iso, -((new Date(iso + 'T00:00:00Z').getUTCDay() + 6) % 7));

export const nextMonth = (k) => {
  let y = +k.slice(0, 4);
  let m = +k.slice(5, 7) + 1;

  if (m > 12) {
    m = 1;
    y++;
  }

  return y + '-' + String(m).padStart(2, '0');
};
