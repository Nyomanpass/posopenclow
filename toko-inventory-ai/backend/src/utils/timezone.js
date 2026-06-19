export const APP_TIMEZONE = 'Asia/Jakarta';

export const sqlNowInAppTimezone = `CURRENT_TIMESTAMP AT TIME ZONE '${APP_TIMEZONE}'`;
export const sqlTodayInAppTimezone = `(CURRENT_TIMESTAMP AT TIME ZONE '${APP_TIMEZONE}')::date`;
export const sqlYesterdayInAppTimezone = `((CURRENT_TIMESTAMP AT TIME ZONE '${APP_TIMEZONE}')::date - INTERVAL '1 day')::date`;

const formatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: APP_TIMEZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export const getDateInAppTimezone = (offsetDays = 0) => {
  const parts = formatter.formatToParts(new Date());
  const year = Number(parts.find((part) => part.type === 'year')?.value);
  const month = Number(parts.find((part) => part.type === 'month')?.value);
  const day = Number(parts.find((part) => part.type === 'day')?.value);

  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + offsetDays);
  return date.toISOString().slice(0, 10);
};
