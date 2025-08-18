import { DateObjectUnits, DateTime, type DateTimeOptions } from "luxon";
import { mockTimezone } from "@/lib/site-utils/time";

/**
 * Helper to figure out time from mouse y coordinate in the time grid
 * We do 60px per hour, snapping to 15-minute increments
 */
export function getTimeFromYPosition(
  y: number,
  gridTop: number,
  scrollTop: number,
): number {
  // relative position in the grid
  const relativeY = y - gridTop + scrollTop;
  // 60px = 1 hour, so:
  const hours = relativeY / 60;
  // snap to 15-min increments
  const snappedHours = Math.round(hours * 4) / 4;
  // clamp [0..23.75]
  const clamped = Math.max(0, Math.min(23.75, snappedHours));
  return clamped;
}

/**
 * Given mouse X, find which day index the user is in.
 */
export function getDayIndexFromX(
  x: number,
  gridLeft: number,
  gridWidth: number,
  numDays: number,
) {
  if (numDays <= 1) return 0;
  const relativeX = x - gridLeft;
  if (relativeX < 0) return 0;
  if (relativeX > gridWidth) return numDays - 1;
  const colWidth = gridWidth / numDays;
  const index = Math.floor(relativeX / colWidth);
  return Math.max(0, Math.min(numDays - 1, index));
}

/**
 * Determine if two DateTime objects represent the same day
 */
export function isSameDay(date1: DateTime, date2: DateTime): boolean {
  return date1.hasSame(date2, "day");
}

/**
 * Check if date1 is before date2
 */
export function isBefore(date1: DateTime, date2: DateTime): boolean {
  return date1 < date2;
}

/**
 * Check if date1 is after date2
 */
export function isAfter(date1: DateTime, date2: DateTime): boolean {
  return date1 > date2;
}

export function isSameTime(date1: DateTime, date2: DateTime): boolean {
  return date1.toMillis() === date2.toMillis();
}

/**
 * Format a DateTime to given format
 */
export function formatDateTime(date: DateTime, formatStr: string): string {
  return date.toFormat(formatStr);
}

/**
 * Parse ISO string to DateTime with proper timezone
 * Cached for performance when parsing the same string multiple times
 */
export const parseISO = (() => {
  const cache = new Map<string, DateTime>();

  return function (dateStr: string): DateTime {
    if (cache.has(dateStr)) {
      return cache.get(dateStr)!;
    }

    const result = DateTime.fromISO(dateStr, { zone: mockTimezone() });
    cache.set(dateStr, result);
    return result;
  };
})();

export function parseObject(obj: DateObjectUnits): DateTime {
  return DateTime.fromObject(obj, { zone: mockTimezone() });
}

/**
 * Start of month for a DateTime
 */
export function startOfMonth(date: DateTime): DateTime {
  return date.startOf("month");
}

/**
 * End of month for a DateTime
 */
export function endOfMonth(date: DateTime): DateTime {
  return date.endOf("month");
}

// Define the allowed weekday numbers to match Luxon's requirements
// Note: Including 0 for compatibility with date-fns style APIs
export type WeekdayNumbers = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

/**
 * Start of week for a DateTime
 */
export function startOfWeek(
  date: DateTime,
  weekStartsOn: WeekdayNumbers = 1,
): DateTime {
  // Luxon weekdays: Monday = 1, Sunday = 7
  // Adjust weekStartsOn: treat 0 (Sunday) as 7
  const luxonWeekdayStart = weekStartsOn === 0 ? 7 : weekStartsOn;

  // Calculate difference to move back to the desired start weekday
  const diff = (date.weekday - luxonWeekdayStart + 7) % 7;

  return date.minus({ days: diff }).startOf("day");
}

/**
 * End of week for a DateTime
 */
export function endOfWeek(
  date: DateTime,
  weekStartsOn: WeekdayNumbers = 1,
): DateTime {
  // Start of the week, plus 6 days, ending at the last moment of that day
  return startOfWeek(date, weekStartsOn).plus({ days: 6 }).endOf("day");
}

/**
 * Add days to DateTime
 */
export function addDays(date: DateTime, days: number): DateTime {
  return date.plus({ days });
}

/**
 * Add months to DateTime
 */
export function addMonths(date: DateTime, months: number): DateTime {
  return date.plus({ months });
}

/**
 * Subtract months from DateTime
 */
export function subMonths(date: DateTime, months: number): DateTime {
  return date.minus({ months });
}

/**
 * Add minutes to DateTime
 */
export function addMinutes(date: DateTime, minutes: number): DateTime {
  return date.plus({ minutes });
}

/**
 * Check if two dates are in the same month
 */
export function isSameMonth(date1: DateTime, date2: DateTime): boolean {
  return date1.hasSame(date2, "month");
}

/**
 * Set hours on a DateTime
 */
export function setHours(date: DateTime, hours: number): DateTime {
  return date.set({ hour: hours });
}

/**
 * Set minutes on a DateTime
 */
export function setMinutes(date: DateTime, minutes: number): DateTime {
  return date.set({ minute: minutes });
}

/**
 * Check if a DateTime is valid
 */
export function isValid(date: DateTime): boolean {
  return date.isValid;
}

/**
 * Parse a string to DateTime with a specified format
 */
export function parseWithFormat(
  dateStr: string,
  formatStr: string,
  opts?: DateTimeOptions,
): DateTime {
  return DateTime.fromFormat(dateStr, formatStr, {
    zone: mockTimezone(),
    ...opts,
  });
}
