import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMonthMatrix,
  formatIndonesianDate,
  formatMonthYear,
  formatTimeClock,
  getGreeting,
  getTimePeriod,
  toISODateLocal,
} from './date';

test('getGreeting maps hours to correct Indonesian greeting', () => {
  assert.equal(getGreeting(6), 'Selamat pagi');
  assert.equal(getGreeting(12), 'Selamat siang');
  assert.equal(getGreeting(16), 'Selamat sore');
  assert.equal(getGreeting(21), 'Selamat malam');
  assert.equal(getGreeting(2), 'Selamat malam');
});

test('getTimePeriod and formatTimeClock return expected values', () => {
  assert.equal(getTimePeriod(6), 'morning');
  assert.equal(getTimePeriod(12), 'afternoon');
  assert.equal(getTimePeriod(16), 'evening');
  assert.equal(getTimePeriod(21), 'night');
  assert.equal(getTimePeriod(2), 'night');
  assert.equal(formatTimeClock(new Date(2026, 0, 1, 7, 5)), '07:05');
  assert.equal(formatTimeClock(new Date(2026, 0, 1, 19, 42)), '19:42');
});

test('formatIndonesianDate formats dates in Bahasa Indonesia', () => {
  const date = new Date(2026, 11, 21); // Monday, 21 Dec 2026
  assert.equal(formatIndonesianDate(date), 'Senin, 21 Desember 2026');
});

test('toISODateLocal preserves local calendar date without UTC shift', () => {
  assert.equal(toISODateLocal(new Date(2026, 0, 5)), '2026-01-05');
});

test('formatMonthYear returns Indonesian month and year', () => {
  assert.equal(formatMonthYear(2026, 11), 'Desember 2026');
});

test('buildMonthMatrix generates 42 Monday-first cells and marks today', () => {
  const today = new Date(2026, 1, 28); // Feb 2026 (non-leap year)
  const cells = buildMonthMatrix(2026, 1, today);
  assert.equal(cells.length, 42);
  // First cell should be a Monday
  assert.equal(cells[0].date.getDay(), 1);
  // Feb 1 2026 is Sunday -> index 6 is Feb 1
  assert.equal(cells[6].isoDate, '2026-02-01');
  assert.equal(cells[6].inCurrentMonth, true);
  // Today should be flagged once
  const todayCells = cells.filter((c) => c.isToday);
  assert.equal(todayCells.length, 1);
  assert.equal(todayCells[0].isoDate, '2026-02-28');
  // Next cell after Feb 28 should be Mar 1
  assert.equal(cells[6 + 28].isoDate, '2026-03-01');
  assert.equal(cells[6 + 28].inCurrentMonth, false);
});
