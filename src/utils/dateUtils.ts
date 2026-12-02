export const PAST_DATE_ERROR_MESSAGE =
  'Past dates cannot be selected. Please choose today or an upcoming date.';

/**
 * Returns today's date in local timezone as YYYY-MM-DD.
 */
export function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns a local YYYY-MM-DD string offset by `days` from today.
 */
export function getOffsetIsoDate(days: number): string {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Checks whether a YYYY-MM-DD date string is strictly before today.
 */
export function isPastIsoDate(isoDate: string): boolean {
  if (!isoDate) return false;
  return isoDate < getTodayIsoDate();
}

/**
 * Formats YYYY-MM-DD into a human-friendly short label like "Tue, Dec 1".
 */
export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const date = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
  return date.toLocaleDateString('en-IN', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export interface QuickDateOption {
  iso: string;
  label: string;
  subLabel: string;
}

/**
 * Generates quick-touch upcoming date options starting from Today.
 */
export function getUpcomingDateOptions(count = 5): QuickDateOption[] {
  const options: QuickDateOption[] = [];
  for (let i = 0; i < count; i++) {
    const iso = getOffsetIsoDate(i);
    const parts = iso.split('-').map(Number);
    const d = new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
    const shortDate = d.toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
    });
    const weekday = d.toLocaleDateString('en-IN', { weekday: 'short' });

    let label = weekday;
    let subLabel = shortDate;
    if (i === 0) {
      label = 'Today';
    } else if (i === 1) {
      label = 'Tomorrow';
    }

    options.push({ iso, label, subLabel });
  }
  return options;
}

/**
 * Converts a 24-hour "HH:MM" or "HH:MM:SS" string to 12-hour format like "09:30 PM".
 */
export function formatTime12h(time24: string): string {
  if (!time24) return '';
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(hour12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
}

/**
 * Adds `offsetMinutes` to a 24-hour "HH:MM" departure time and returns formatted 12-hour time.
 */
export function addMinutesFormatted12h(departure24: string, offsetMinutes: number): string {
  if (!departure24) return '';
  const [hStr, mStr] = departure24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return departure24;
  const totalMinutes = (h * 60 + m + offsetMinutes) % (24 * 60);
  const nextH = Math.floor(totalMinutes / 60);
  const nextM = totalMinutes % 60;
  return formatTime12h(`${String(nextH).padStart(2, '0')}:${String(nextM).padStart(2, '0')}`);
}
