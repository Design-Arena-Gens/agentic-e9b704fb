export type ZoneInfo = {
  id: string; // IANA time zone id
  label?: string; // optional user label
};

export type ZonedNow = {
  zone: string;
  iso: string;
  formatted: string;
  offsetMinutes: number; // minutes from UTC
  isDst: boolean;
};

export function getSupportedTimeZones(): string[] {
  if (typeof (Intl as any).supportedValuesOf === 'function') {
    try {
      return (Intl as any).supportedValuesOf('timeZone') as string[];
    } catch {}
  }
  // Fallback minimal set
  return [
    'UTC',
    'Europe/London',
    'Europe/Berlin',
    'America/New_York',
    'America/Chicago',
    'America/Denver',
    'America/Los_Angeles',
    'America/Sao_Paulo',
    'Asia/Dubai',
    'Asia/Kolkata',
    'Asia/Singapore',
    'Asia/Tokyo',
    'Australia/Sydney'
  ];
}

export function formatWithZone(date: Date, timeZone: string, opts?: Intl.DateTimeFormatOptions) {
  const fmt = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
    ...opts
  });
  return fmt.formatToParts(date);
}

export function getOffsetMinutes(date: Date, timeZone: string): number {
  // Compute offset of the target zone relative to UTC, in minutes
  // Approach: get the zoned time components and build a Date in UTC, difference yields offset
  const parts = formatWithZone(date, timeZone);
  const get = (type: string) => Number(parts.find(p => p.type === type)?.value || '0');
  const Y = get('year');
  const M = get('month');
  const D = get('day');
  const h = get('hour');
  const m = get('minute');
  const s = get('second');
  // Date.UTC expects monthIndex 0-11
  const utcMillisOfZoned = Date.UTC(Y, M - 1, D, h, m, s);
  const zoneEpoch = utcMillisOfZoned;
  const actualEpoch = date.getTime();
  // Offset minutes = (actualEpoch - zoneEpoch) / 60000
  // Positive if local clock is ahead of UTC
  return Math.round((actualEpoch - zoneEpoch) / 60000);
}

export function isDstActive(date: Date, timeZone: string): boolean {
  // Heuristic: compare offset in January vs July
  const year = date.getUTCFullYear();
  const jan = new Date(Date.UTC(year, 0, 1, 0, 0, 0));
  const jul = new Date(Date.UTC(year, 6, 1, 0, 0, 0));
  const offJan = getOffsetMinutes(jan, timeZone);
  const offJul = getOffsetMinutes(jul, timeZone);
  const current = getOffsetMinutes(date, timeZone);
  const standard = Math.max(offJan, offJul); // standard is usually the larger (less negative) offset
  return current !== standard;
}

export function getZonedNow(timeZone: string): ZonedNow {
  const now = new Date();
  const parts = formatWithZone(now, timeZone);
  const display = parts
    .filter(p => p.type !== 'literal')
    .reduce((acc, p) => ({ ...acc, [p.type]: p.value }), {} as Record<string, string>);
  const formatted = `${display.year}-${display.month}-${display.day} ${display.hour}:${display.minute}:${display.second}`;
  return {
    zone: timeZone,
    iso: new Date().toISOString(),
    formatted,
    offsetMinutes: getOffsetMinutes(now, timeZone),
    isDst: isDstActive(now, timeZone)
  };
}

export function convertFromBase(base: Date, toZone: string): { date: Date; formatted: string } {
  // Convert base (treated as absolute instant) to representation in target zone
  const parts = formatWithZone(base, toZone);
  const get = (type: string) => parts.find(p => p.type === type)?.value || '';
  const formatted = `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}`;
  return { date: base, formatted };
}

export function parseLocalDateTimeToUTC(localISO: string): Date {
  // localISO like '2025-11-18T13:30' (no timezone) -> interpret in local time, convert to UTC Date
  const [date, time] = localISO.split('T');
  const [y, m, d] = date.split('-').map(Number);
  const [hh, mm] = (time || '00:00').split(':').map(Number);
  return new Date(y, (m - 1), d, hh, mm);
}
