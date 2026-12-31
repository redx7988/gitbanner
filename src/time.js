export const PHASES = ['dawn', 'day', 'sunset', 'night'];

// Module-level singleton formatters avoid repeated ICU allocation per request
const IST_CLOCK_FMT = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

export const IST_DATE_FMT = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function formatIstDate(dateInput) {
  const dt = dateInput instanceof Date ? dateInput : new Date(dateInput);
  if (Number.isNaN(dt.getTime())) return '';
  return IST_DATE_FMT.format(dt);
}

export function phaseForHour(hour) {
  const h = ((Math.floor(hour) % 24) + 24) % 24;
  if (h >= 5 && h < 7) return 'dawn';
  if (h >= 7 && h < 17) return 'day';
  if (h >= 17 && h < 19) return 'sunset';
  return 'night';
}

export function getClock(now = new Date(), { hour, phase } = {}) {
  const parts = IST_CLOCK_FMT.formatToParts(now);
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
