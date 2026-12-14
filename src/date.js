export const CURRENT_USER = 'Nam';
export const DEFAULT_ROOMS_DATE = '2026-12-14';
export const DEFAULT_BOOKING_DATE = '2026-12-16';

export function formatDateVN(isoDate) {
  if (!isoDate) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}
