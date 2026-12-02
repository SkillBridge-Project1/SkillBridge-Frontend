import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  formatCountdownLabel,
  formatFileSize,
  formatVideoDuration,
  isValidGoogleMeetUrlClient,
} from './timezone';

describe('isValidGoogleMeetUrlClient', () => {
  it.each([
    'https://meet.google.com/abc-defg-hij',
    '  https://meet.google.com/ABC-DEFG-HIJ  ',
  ])('accepts %s', (url) => {
    expect(isValidGoogleMeetUrlClient(url)).toBe(true);
  });

  it.each([
    ['plain http', 'http://meet.google.com/abc-defg-hij'],
    ['a look-alike host', 'https://meet.google.com.evil.example/abc-defg-hij'],
    ['embedded credentials', 'https://user:pass@meet.google.com/abc-defg-hij'],
    ['an explicit port', 'https://meet.google.com:8443/abc-defg-hij'],
    ['a query string', 'https://meet.google.com/abc-defg-hij?authuser=1'],
    ['a malformed meeting code', 'https://meet.google.com/abcd-efg-hij'],
    ['a scheme-less value', 'meet.google.com/abc-defg-hij'],
  ])('rejects %s', (_case, url) => {
    expect(isValidGoogleMeetUrlClient(url)).toBe(false);
  });
});

describe('formatCountdownLabel', () => {
  const now = new Date('2026-12-03T12:00:00Z');
  const inMinutes = (minutes: number) => new Date(now.getTime() + minutes * 60_000).toISOString();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    [-10, 50, 'In progress now'],
    [-120, -60, 'Scheduled window ended'],
    [0.5, 60, 'Starts in 1 min'],
    [45, 105, 'Starts in 45 min'],
    [120, 180, 'Starts in 2h'],
    [150, 210, 'Starts in 2h 30m'],
    [24 * 60, 25 * 60, 'Starts in 1 day'],
    [72 * 60, 73 * 60, 'Starts in 3 days'],
  ])('a session from +%s to +%s minutes reads "%s"', (start, end, expected) => {
    expect(formatCountdownLabel(inMinutes(start), inMinutes(end))).toBe(expected);
  });
});

describe('formatVideoDuration', () => {
  it.each([
    [0, '0:00'],
    [-3, '0:00'],
    [59.9, '0:59'],
    [65, '1:05'],
    [3725, '1:02:05'],
  ])('formats %s seconds as %s', (seconds, expected) => {
    expect(formatVideoDuration(seconds)).toBe(expected);
  });
});

describe('formatFileSize', () => {
  it.each([
    [0, '0 MB'],
    [512 * 1024, '512 KB'],
    [1.5 * 1024 * 1024, '1.5 MB'],
  ])('formats %i bytes as %s', (bytes, expected) => {
    expect(formatFileSize(bytes)).toBe(expected);
  });
});
