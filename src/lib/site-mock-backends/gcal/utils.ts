import { DateTime } from "luxon";
import _ from "lodash";
import { CalendarEvent } from "./types";
import { mockNow, mockTimezone } from "@/lib/site-utils/time";
import { getEventDateTimes } from "@/app/(gated)/sites/gcal/utils/events";

// Helper functions to create dates relative to fixed current date
export const getCurrentDate = () => mockNow().startOf("day");
export const formatISO = (date: Date | DateTime | null): string => {
  if (!date) return "";
  if (date instanceof DateTime) {
    return date.toISO() || "";
  }
  // Convert JS Date to Luxon DateTime with proper timezone
  return DateTime.fromJSDate(date, { zone: mockTimezone() }).toISO() || "";
};
export const formatDate = (date: Date | DateTime | null): string => {
  if (!date) return "";
  if (date instanceof DateTime) {
    return date.toFormat("yyyy-MM-dd");
  }
  // Convert JS Date to Luxon DateTime with proper timezone
  return DateTime.fromJSDate(date, { zone: mockTimezone() }).toFormat(
    "yyyy-MM-dd",
  );
};

// Deterministic ID generator
let idCounter = 0;
export function generateDeterministicId(prefix: string): string {
  return `${prefix}-${String(idCounter++).padStart(3, "0")}`;
}

// Helper to create recurring event instances
export function createRecurringEventInstances(
  baseEvent: CalendarEvent,
  count: number = 730, // Default to 730 instances (2 years)
): Record<string, CalendarEvent> {
  const instances: Record<string, CalendarEvent> = {};

  // Add the base event to instances
  instances[baseEvent.id] = baseEvent;

  // If no recurrence defined, return just the base event
  if (!baseEvent.recurrence || baseEvent.recurrence.length === 0) {
    return instances;
  }

  // Determine if it's an all-day event
  const isAllDay = "date" in baseEvent.start;

  // Get the start and end times/dates
  const { start: startDateTime, end: endDateTime } =
    getEventDateTimes(baseEvent);

  // Calculate duration
  const duration = endDateTime.diff(startDateTime);

  // Parse the RRULE
  const rruleString = baseEvent.recurrence.find((rule) =>
    rule.startsWith("RRULE:"),
  );
  if (!rruleString) {
    return instances;
  }

  // Extract RRULE parameters
  const rruleParams = rruleString
    .substring(6)
    .split(";")
    .reduce(
      (acc, param) => {
        const [key, value] = param.split("=");
        acc[key!] = value!;
        return acc;
      },
      {} as Record<string, string>,
    );

  // Extract frequency, interval, and byday
  const frequency = rruleParams["FREQ"] || "DAILY";
  const interval = Number(rruleParams["INTERVAL"] || "1");
  const byDay = rruleParams["BYDAY"] ? rruleParams["BYDAY"].split(",") : [];

  // Create instances
  let nextDate = startDateTime;
  let instanceCount = 0;

  // Optimized approach to avoid the O(n²) complexity
  while (instanceCount < count - 1) {
    // -1 because we already added the base event
    // Calculate next occurrence based on frequency
    if (frequency === "DAILY") {
      nextDate = nextDate.plus({ days: interval });
    } else if (frequency === "WEEKLY") {
      // For weekly recurrence with specific days
      if (byDay.length > 0) {
        const daysMap: Record<string, number> = {
          SU: 0,
          MO: 1,
          TU: 2,
          WE: 3,
          TH: 4,
          FR: 5,
          SA: 6,
        };

        // Convert byDay to weekday numbers
        const byDayNumbers = byDay.map((day) => daysMap[day]);

        // Initial move forward one day
        nextDate = nextDate.plus({ days: 1 });

        // Find next matching day of week
        const currentWeekday = nextDate.weekday % 7;
        let daysToAdd = 0;

        // Find the next day that matches one in byDay
        let found = false;
        for (let i = 0; i < 7; i++) {
          if (byDayNumbers.includes((currentWeekday + i) % 7)) {
            daysToAdd = i;
            found = true;
            break;
          }
        }

        // If no matching day found (shouldn't happen with valid byDay), skip to next week
        if (!found) {
          nextDate = nextDate.plus({ weeks: interval });
          continue;
        }

        nextDate = nextDate.plus({ days: daysToAdd });
      } else {
        // Simple weekly recurrence
        nextDate = nextDate.plus({ weeks: interval });
      }
    } else if (frequency === "MONTHLY") {
      nextDate = nextDate.plus({ months: interval });
    } else if (frequency === "YEARLY") {
      nextDate = nextDate.plus({ years: interval });
    }

    // Generate a unique ID for this instance
    const instanceId = generateDeterministicId(`${baseEvent.id}-instance`);

    // Calculate end date by adding the original duration
    const newEnd = nextDate.plus(duration);

    // Create the instance event
    instances[instanceId] = {
      ...baseEvent,
      id: instanceId,
      recurringEventId: baseEvent.id,
      start: isAllDay
        ? { date: formatDate(nextDate) }
        : { dateTime: formatISO(nextDate) },
      end: isAllDay
        ? { date: formatDate(newEnd) }
        : { dateTime: formatISO(newEnd) },
    };

    instanceCount++;
  }

  return instances;
}

// Helper function to compute delta between existing event and updates
export const computeEventDelta = (
  existingEvent: CalendarEvent,
  updates: Partial<CalendarEvent>,
): Partial<CalendarEvent> => {
  const delta: Partial<CalendarEvent> = {};

  for (const [key, value] of Object.entries(updates) as Array<
    [keyof CalendarEvent, CalendarEvent[keyof CalendarEvent]]
  >) {
    if (key === "start" || key === "end") {
      if (!_.isEqual(existingEvent[key], value)) {
        delta[key] = value as any;
      }
    } else if (key === "reminders") {
      const existingReminders = existingEvent.reminders;
      const newReminders = value as typeof existingEvent.reminders;
      if (
        existingReminders?.useDefault !== newReminders?.useDefault ||
        !_.isEqual(
          existingReminders?.overrides ?? [],
          newReminders?.overrides ?? [],
        )
      ) {
        delta[key] = value as any;
      }
    } else if (key === "attendees" || key === `recurrence`) {
      if (!_.isEqual(existingEvent[key] ?? [], value ?? [])) {
        delta[key] = value as any;
      }
    } else if (key === "conferenceData") {
      if (!_.isEqual(existingEvent[key] ?? null, value ?? null)) {
        delta[key] = value as any;
      }
    } else {
      if (existingEvent[key] !== value) {
        delta[key] = value as any;
      }
    }
  }

  return delta;
};
