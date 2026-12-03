import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  formatCreditDeltaLabel,
  formatDurationLabel,
  formatRatingSummary,
  formatRelativeTime,
  getInitials,
} from './formatters';

describe('formatRatingSummary', () => {
  it.each([
    [null, 0, 'No reviews yet'],
    [undefined, undefined, 'No reviews yet'],
    [4.2, 0, 'No reviews yet'],
    [null, 3, 'No reviews yet'],
    [5, 1, '5.0 from 1 review'],
    [4.25, 12, '4.3 from 12 reviews'],
  ])('formats %s over %s reviews as %s', (average, count, expected) => {
    expect(formatRatingSummary(average, count)).toBe(expected);
  });
});

describe('formatDurationLabel', () => {
  it.each([
    [undefined, null],
    [null, null],
    [0, null],
    [-5, null],
    [45, '45 min'],
    [60, '1h'],
    [90, '1h 30m'],
    [125, '2h 5m'],
  ])('formats %s minutes as %s', (minutes, expected) => {
    expect(formatDurationLabel(minutes)).toBe(expected);
  });
});

describe('getInitials', () => {
  it('uses the first and last name', () => {
    expect(getInitials('Md Sohanur Islam Shuvo')).toBe('MS');
  });

  it('uses the first two letters of a single name', () => {
    expect(getInitials('juyel')).toBe('JU');
  });

  it('ignores the demo profile suffix', () => {
    expect(getInitials('Arjun Mehta (Demo Profile)')).toBe('AM');
  });

  it('falls back to the brand initials for a blank name', () => {
    expect(getInitials('   ')).toBe('SB');
  });
});

describe('formatCreditDeltaLabel', () => {
  it.each([
    ['CREDIT', '+20 Credits'],
    ['DEBIT', '-20 Credits'],
    ['HOLD', '20 Held'],
    ['RELEASE', '20 Unheld'],
  ] as const)('labels a %s of 20 credits as "%s"', (direction, text) => {
    expect(formatCreditDeltaLabel(20, direction).text).toBe(text);
  });
});

describe('formatRelativeTime', () => {
  const now = new Date('2026-12-03T12:00:00Z');
  const ago = (milliseconds: number) => new Date(now.getTime() - milliseconds).toISOString();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(now);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    [30_000, 'Just now'],
    [5 * 60_000, '5m ago'],
    [3 * 3_600_000, '3h ago'],
    [2 * 86_400_000, '2d ago'],
  ])('formats a timestamp %i ms old as "%s"', (age, expected) => {
    expect(formatRelativeTime(ago(age))).toBe(expected);
  });

  it('switches to a calendar date after a week', () => {
    expect(formatRelativeTime(ago(10 * 86_400_000))).not.toMatch(/ago$/);
  });
});
