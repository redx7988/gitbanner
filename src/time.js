export const PHASES = ['dawn', 'day', 'sunset', 'night'];

const DEFAULT_TZ = 'Asia/Kolkata';
const clockFormatters = new Map();
const dateFormatters = new Map();

function getClockFormatter(timeZone = DEFAULT_TZ) {
  const tz = timeZone || DEFAULT_TZ;
  let fmt = clockFormatters.get(tz);
  if (!fmt) {
    try {
      fmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: tz,
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      });
    } catch {
      fmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: DEFAULT_TZ,
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      });
    }
    if (clockFormatters.size < 16) clockFormatters.set(tz, fmt);
  }
  return fmt;
}

function getDateFormatter(timeZone = DEFAULT_TZ) {
  const tz = timeZone || DEFAULT_TZ;
  let fmt = dateFormatters.get(tz);
  if (!fmt) {
    try {
      fmt = new Intl.DateTimeFormat('en-CA', {
        timeZone: tz,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
    } catch {
      fmt = new Intl.DateTimeFormat('en-CA', {
        timeZone: DEFAULT_TZ,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
    }
    if (dateFormatters.size < 16) dateFormatters.set(tz, fmt);
  }
  return fmt;
}

export function formatIstDate(dateInput, timeZone = DEFAULT_TZ) {
  const dt = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(dt.getTime())) return '';
  return getDateFormatter(timeZone).format(dt);
}

export function phaseForHour(hour) {
  const h = ((Math.floor(hour) % 24) + 24) % 24;
  if (h >= 5 && h < 7) return 'dawn';
  if (h >= 7 && h < 17) return 'day';
  if (h >= 17 && h < 19) return 'sunset';
  return 'night';
}

export function getClock(now = new Date(), { hour, phase, timeZone = DEFAULT_TZ } = {}) {
  const parts = getClockFormatter(timeZone).formatToParts(now);
  let resolvedHour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0) % 24;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);

  if (hour !== undefined && hour !== null && hour !== '') {
    const parsed = Number(hour);
    if (Number.isInteger(parsed) && parsed >= 0 && parsed <= 23) {
      resolvedHour = parsed;
    }
  }

  let resolvedPhase = phaseForHour(resolvedHour);
  if (typeof phase === 'string') {
    const normalized = phase.trim().toLowerCase();
    if (PHASES.includes(normalized)) {
      resolvedPhase = normalized;
    }
  }

  const label = `${String(resolvedHour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  return {
    hour: resolvedHour,
    minute,
    label,
    phase: resolvedPhase,
  };
}
