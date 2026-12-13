// Calendar math on local dates (time of day is ignored).

export interface Span {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  totalWeeks: number;
  /** true when `end` is before `start`; the span is then measured backwards. */
  negative: boolean;
}

const DAY_MS = 86_400_000;

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

/** Adds months, clamping the day (Jan 31 + 1 month = Feb 28/29). */
function addMonthsClamped(d: Date, months: number): Date {
  const y = d.getFullYear() + Math.floor((d.getMonth() + months) / 12);
  const m = (((d.getMonth() + months) % 12) + 12) % 12;
  return new Date(y, m, Math.min(d.getDate(), daysInMonth(y, m)));
}

/** Whole days between two dates, safe across daylight-saving changes. */
export function daysBetween(a: Date, b: Date): number {
  const ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((ub - ua) / DAY_MS);
}

/** Difference in calendar years, months and days (like counting an age). */
export function diff(startInput: Date, endInput: Date): Span {
  let start = startOfDay(startInput);
  let end = startOfDay(endInput);
  const negative = end < start;
  if (negative) [start, end] = [end, start];

  // Count whole months forward from `start`, then the remaining days.
  let totalMonths =
    (end.getFullYear() - start.getFullYear()) * 12 + end.getMonth() - start.getMonth();
  if (end.getDate() < start.getDate()) totalMonths -= 1;
  const days = daysBetween(addMonthsClamped(start, totalMonths), end);

  const totalDays = daysBetween(start, end);
  return {
    years: Math.floor(totalMonths / 12),
    months: totalMonths % 12,
    days,
    totalDays,
    totalWeeks: Math.floor(totalDays / 7),
    negative,
  };
}

export interface AgeInfo extends Span {
  /** Days left until the next birthday (0 = today). */
  daysToBirthday: number;
  /** Age the person turns on the next birthday. */
  nextAge: number;
  bornWeekday: number;
}

export function age(birth: Date, today: Date = new Date()): AgeInfo | null {
  const b = startOfDay(birth);
  const t = startOfDay(today);
  if (b > t) return null;
  const span = diff(b, t);

  // Feb 29 birthdays fall on Feb 28 in non-leap years.
  const birthdayIn = (year: number) =>
    new Date(year, b.getMonth(), Math.min(b.getDate(), daysInMonth(year, b.getMonth())));

  let next = birthdayIn(t.getFullYear());
  if (next < t) next = birthdayIn(t.getFullYear() + 1);

  return {
    ...span,
    daysToBirthday: daysBetween(t, next),
    nextAge: next.getFullYear() - b.getFullYear(),
    bornWeekday: b.getDay(),
  };
}
