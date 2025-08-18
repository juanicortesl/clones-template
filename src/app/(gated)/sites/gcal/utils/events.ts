import { DateTime } from "luxon";
import _ from "lodash";
import { parseISO } from "./timeGrid";
import {
  CalendarEvent,
  GCalStoreData,
  isAllDayEvent,
  isTimedEvent,
  isTimestampDate,
  isTimestampDateTime,
  Timestamp,
} from "@/lib/site-mock-backends/gcal/types";
import { createRecurringEventInstances } from "@/lib/site-mock-backends/gcal/utils";
import { assertUnreachable } from "@/types/utils";

export function timestampToStr(t: Timestamp): string {
  if (isTimestampDateTime(t)) {
    return t.dateTime;
  } else if (isTimestampDate(t)) {
    return t.date;
  } else {
    assertUnreachable();
  }
}
export function timestampToDateTime(t: Timestamp): DateTime {
  return parseISO(timestampToStr(t));
}

type EventDateTimes = {
  start: DateTime;
  end: DateTime;
};

export function getEventDateTimes(event: CalendarEvent): EventDateTimes {
  if (isTimedEvent(event)) {
    return {
      start: parseISO(event.start.dateTime),
      end: parseISO(event.end.dateTime),
    };
  } else if (isAllDayEvent(event)) {
    return {
      start: parseISO(event.start.date),
      end: parseISO(event.end.date),
    };
  } else {
    assertUnreachable();
  }
}

export function getStartTimeInMs(event: CalendarEvent): number {
  if (isTimedEvent(event)) {
    return parseISO(event.start.dateTime).toMillis();
  } else if (isAllDayEvent(event)) {
    return parseISO(event.start.date).toMillis();
  } else {
    assertUnreachable();
  }
}

/**
 * Determines which event IDs need to be modified based on the edit recurrence mode
 */
export function getEventsToModify(
  state: GCalStoreData,
  eventId: string,
  editRecurrenceMode?: "single" | "future" | "all",
): string[] {
  const event = state.events[eventId];
  if (!event) return [];

  // If not a recurring event or only modifying a single instance
  if (
    !event.recurringEventId ||
    editRecurrenceMode === "single" ||
    !editRecurrenceMode
  ) {
    return [eventId];
  }

  const recurringId = event.recurringEventId;
  const affectedEvents: string[] = [];

  if (editRecurrenceMode === "all") {
    // All instances of this recurring event
    Object.keys(state.events).forEach((id) => {
      if (state.events[id]!.recurringEventId === recurringId) {
        affectedEvents.push(id);
      }
    });
  } else if (editRecurrenceMode === "future") {
    // Current and future instances
    const currentEventStart = getStartTimeInMs(event);

    Object.keys(state.events).forEach((id) => {
      const currEvent = state.events[id]!;
      if (currEvent.recurringEventId !== recurringId && id !== eventId) {
        return; // skip
      }

      // Include if it's exactly this event OR it's a future event
      const currEventStart = getStartTimeInMs(currEvent);
      if (id === eventId || currEventStart >= currentEventStart) {
        affectedEvents.push(id);
      }
    });
  }

  return affectedEvents;
}

type ApplyEventUpdatesParams = {
  state: GCalStoreData;
  eventId: string;
  updates: Partial<CalendarEvent>;
  editRecurrenceMode?: "single" | "future" | "all";
};

/**
 * Applies updates to an event while maintaining proper relationships between recurring events
 */
export function applyEventUpdates({
  state,
  eventId,
  updates,
  editRecurrenceMode,
}: ApplyEventUpdatesParams): void {
  const event = state.events[eventId];
  if (event == null) return;

  // If recurrence is being updated, delete all the current recurring instances.
  if (`recurrence` in updates) {
    const eventsToModify = getEventsToModify(
      state,
      eventId,
      editRecurrenceMode,
    );
    const eventIdsToDelete = eventsToModify.filter((id) => id !== eventId);
    eventIdsToDelete.forEach((id) => {
      delete state.events[id];
    });
  }

  const timeUpdates = getTimeUpdates(event, updates);

  for (const id of getEventsToModify(state, eventId, editRecurrenceMode)) {
    const e = state.events[id]!;
    if (timeUpdates != null) {
      applyTimeUpdates(e, timeUpdates);
    }
    Object.assign(e, _.omit(updates, ["start", "end"]));
  }

  // Regenerate recurring instances if recurrence was updated
  if (updates.recurrence != null) {
    Object.assign(state.events, createRecurringEventInstances(event));
  }
}

type TimeUpdates = {
  startDaysDelta: number;
} & (TimeUpdatesTimed | TimeUpdatesAllDay);

type TimeUpdatesTimed = {
  type: `timed`;
  startTime: DateTime;
  durationMs: number;
};

type TimeUpdatesAllDay = {
  type: `all-day`;
  durationDays: number;
};

function getTimeUpdates(
  e: CalendarEvent,
  u: Partial<CalendarEvent>,
): TimeUpdates | null {
  if (u.start == null && u.end == null) {
    return null;
  }

  const { start: originalStartTime, end: originalEndTime } =
    getEventDateTimes(e);

  const resultIsTimedEvent =
    (u.start != null && isTimestampDateTime(u.start)) ||
    (u.end != null && isTimestampDateTime(u.end));

  const startTime =
    u.start != null ? timestampToDateTime(u.start) : originalStartTime;
  const endTime = u.end != null ? timestampToDateTime(u.end) : originalEndTime;

  const startDaysDelta = diffDays(startTime, originalStartTime); // How many days to shift the start of the event
  const durationDays = diffDays(endTime, startTime); // The duration for all-day events
  const durationMs = diffMs(endTime, startTime); // The duration for timed event

  return resultIsTimedEvent
    ? {
        type: `timed`,
        startDaysDelta,
        startTime,
        durationMs,
      }
    : {
        type: `all-day`,
        startDaysDelta,
        durationDays,
      };
}

function applyTimeUpdates(e: CalendarEvent, tu: TimeUpdates): void {
  const { start: originalStartTime } = getEventDateTimes(e);

  let startTime = originalStartTime.plus({ days: tu.startDaysDelta });
  if (tu.type === `timed`) {
    startTime = startTime.set({
      hour: tu.startTime.hour,
      minute: tu.startTime.minute,
      second: tu.startTime.second,
    });
  }

  const endTime = startTime.plus(
    tu.type === `timed`
      ? { milliseconds: tu.durationMs }
      : { days: tu.durationDays },
  );

  const start =
    tu.type === `timed`
      ? { dateTime: startTime.toISO()! }
      : { date: startTime.toFormat("yyyy-MM-dd") };
  const end =
    tu.type === `timed`
      ? { dateTime: endTime.toISO()! }
      : { date: endTime.toFormat("yyyy-MM-dd") };

  if (!_.isEqual(e.start, start)) {
    e.start = start;
  }
  if (!_.isEqual(e.end, end)) {
    e.end = end;
  }
}

function diffDays(a: DateTime, b: DateTime): number {
  return a.startOf("day").diff(b.startOf("day"), "days").days;
}
function diffMs(a: DateTime, b: DateTime): number {
  return a.diff(b).milliseconds;
}
