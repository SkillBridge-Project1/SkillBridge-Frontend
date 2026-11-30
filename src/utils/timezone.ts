export const SUPPORTED_TIMEZONES = [
  'Asia/Dhaka',
  'UTC',
  'Asia/Kolkata',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Europe/London',
  'Europe/Berlin',
  'America/New_York',
  'America/Chicago',
  'America/Los_Angeles',
  'Australia/Sydney',
] as const;

export function detectLocalTimezone(): string {
  try {
    const resolved = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return resolved || 'Asia/Dhaka';
  } catch {
    return 'Asia/Dhaka';
  }
}

export function getTimezoneOptions(): string[] {
  const local = detectLocalTimezone();
  return Array.from(new Set([local, ...SUPPORTED_TIMEZONES]));
}

export function formatSessionDate(isoDate: string, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      timeZone,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }).format(new Date(isoDate));
  } catch {
    return new Date(isoDate).toDateString();
  }
}

export function formatSessionTime(isoDate: string, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(isoDate));
  } catch {
    return new Date(isoDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}

export function formatSessionTimeRange(
  startIso: string,
  endIso: string,
  timeZone: string
): string {
  return `${formatSessionTime(startIso, timeZone)} - ${formatSessionTime(endIso, timeZone)}`;
}

export function formatCountdownLabel(startIso: string, endIso: string): string {
  const now = Date.now();
  const startMs = new Date(startIso).getTime();
  const endMs = new Date(endIso).getTime();

  if (now >= startMs && now <= endMs) return 'In progress now';
  if (now > endMs) return 'Scheduled window ended';

  const diffMin = Math.floor((startMs - now) / 60_000);
  if (diffMin < 60) return `Starts in ${Math.max(1, diffMin)} min`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) {
    const remMin = diffMin % 60;
    return remMin > 0 ? `Starts in ${diffHours}h ${remMin}m` : `Starts in ${diffHours}h`;
  }
  const diffDays = Math.floor(diffHours / 24);
  return `Starts in ${diffDays} day${diffDays === 1 ? '' : 's'}`;
}

export function isValidGoogleMeetUrlClient(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password || parsed.port || parsed.search) return false;
    if (parsed.hostname.toLowerCase() !== 'meet.google.com') return false;
    return /^\/[a-z]{3}-[a-z]{4}-[a-z]{3}$/i.test(parsed.pathname);
  } catch {
    return false;
  }
}

export function formatVideoDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hours > 0) {
    return `${hours}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes <= 0) return '0 MB';
  const mb = bytes / (1024 * 1024);
  return mb < 1 ? `${Math.round(bytes / 1024)} KB` : `${mb.toFixed(1)} MB`;
}
