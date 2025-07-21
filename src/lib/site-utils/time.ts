import { DateTime, Settings } from "luxon";

Settings.defaultZone = mockTimezone();

/**
 * Returns a fixed date for mocking purposes using Luxon.
 * This date is March 14, 2030 at 3:14pm in Austin, TX (Pi day and time).
 * Using UTC ensures consistent behavior across all environments.
 */
export function mockNow(): DateTime<true> {
  // Create the DateTime with validity checking
  const dt = DateTime.fromObject(
    { year: 2030, month: 3, day: 14, hour: 15, minute: 14, second: 0 },
    { zone: mockTimezone() },
  );

  // Verify the DateTime is valid before returning it
  if (!dt.isValid) {
    throw new Error(
      `Invalid mock datetime: ${dt.invalidReason} - ${dt.invalidExplanation}`,
    );
  }

  return dt;
}

/**
 * Returns a fixed date for mocking purposes as a JavaScript Date object.
 * This is the same date/time as mockNow() but as a native JS Date.
 * Useful for APIs that require a standard Date object.
 */
export function mockNowDate(): Date {
  return mockNow().toJSDate();
}

export function mockNowMillis(): number {
  return mockNow().toMillis();
}

/**
 * Returns a fixed timezone for mocking purposes.
 * This is set to America/Chicago (where Austin, TX is located).
 * Use this when you need a consistent timezone across the application.
 */
export function mockTimezone(): string {
  return "America/Chicago";
}

export function getUpcomingDayOfWeek(
  dt: DateTime,
  dayOfWeek: number,
): DateTime {
  const currentDayOfWeek = dt.weekday;

  let daysUntil: number;
  if (currentDayOfWeek < dayOfWeek) {
    daysUntil = dayOfWeek - currentDayOfWeek;
  } else {
    daysUntil = dayOfWeek + (7 - currentDayOfWeek);
  }

  return dt.plus({ days: daysUntil });
}

export function isToday(dt: DateTime): boolean {
  return dt.hasSame(mockNow(), "day");
}

export function formatDate(date: Date, format: string): string {
  return DateTime.fromJSDate(date).toFormat(format);
}
