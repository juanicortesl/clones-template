import { DateTime } from "luxon";
// import { mockTimezone } from "@/lib/site-utils/time";
import { useShallow } from "zustand/react/shallow";
import { useMemo } from "react";
import {
  CalendarEvent,
  CalendarUser,
  GCalUser,
  Calendar,
  GCalUserPreferences,
  ViewType,
  isAllDayEvent,
  isTimedEvent,
  TimedEvent,
} from "./types";
import { gCalStoreOperationDefinitions } from "./operations";
import { useGCalStore } from ".";
import {
  Reminder,
  ResponseStatus,
} from "@/lib/site-mock-backends/gcal/initial-data/generate/types";
import {
  parseISO,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  isBefore,
  isAfter,
  formatDateTime,
  isSameTime,
} from "@/app/(gated)/sites/gcal/utils/timeGrid";
import { StripState } from "@/types/sites";
import { getEventDateTimes } from "@/app/(gated)/sites/gcal/utils/events";
import { assertUnreachable } from "@/types/utils";

// User selectors
export function useCurrentUser(): GCalUser {
  return useGCalStore((state) => state.user);
}
export function useUsers(): Record<string, CalendarUser> {
  return useGCalStore((state) => state.users);
}
export function useDefaultCalendarId(): string {
  return useGCalStore((state) => state.defaultCalendarId);
}

// Calendar selectors
export function useCalendars(): Record<string, Calendar> {
  return useGCalStore((state) => state.calendars);
}
export function useMyCalendars(): Record<string, Calendar> {
  const calendars = useGCalStore((state) => state.calendars);
  const currentUser = useGCalStore((state) => state.user);

  return Object.fromEntries(
    Object.entries(calendars).filter(
      ([, calendar]) => calendar.owner === currentUser.id,
    ),
  );
}
export function useCalendar(calendarId: string): Calendar | undefined {
  return useGCalStore((state) => state.calendars[calendarId]);
}
export function useCalendarDefaultReminders(calendarId: string): Reminder[] {
  const calendar = useCalendar(calendarId);
  return calendar?.defaultReminders ?? [];
}

// Event selectors
export function useEvents(): Record<string, CalendarEvent> {
  return useGCalStore((state) => state.events);
}
export function useEvent(eventId: string): CalendarEvent | undefined {
  return useGCalStore((state) => state.events[eventId]);
}

// Helper function for event date filtering
function isInDateRange(
  event: CalendarEvent,
  rangeStart: DateTime,
  rangeEnd: DateTime,
): boolean {
  const { start: eventStart, end: eventEnd } = getEventDateTimes(event);
  // Event starts before range ends AND event ends after range starts
  return (
    (isSameTime(eventStart, rangeEnd) || isBefore(eventStart, rangeEnd)) &&
    (isSameTime(eventEnd, rangeStart) || isAfter(eventEnd, rangeStart))
  );
}

// Events by date range
export function useEventsByDateRange(
  calendarIds: string[],
  start: string,
  end: string,
): CalendarEvent[] {
  const events = useGCalStore((state) => state.events);

  const rangeStart = parseISO(start);
  const rangeEnd = parseISO(end);

  return Object.values(events).filter(
    (event) =>
      calendarIds.includes(event.calendarId) &&
      isInDateRange(event, rangeStart, rangeEnd),
  );
}

// Events for a specific day
export function useEventsForDay(
  calendarIds: string[],
  dateStr: string,
): CalendarEvent[] {
  const day = parseISO(dateStr);
  const dayStart = day.startOf("day");
  const dayEnd = day.endOf("day");

  return useEventsByDateRange(
    calendarIds,
    formatDateTime(dayStart, "yyyy-MM-dd'T'HH:mm:ss"),
    formatDateTime(dayEnd, "yyyy-MM-dd'T'HH:mm:ss"),
  );
}

// Events for a specific week
export function useEventsForWeek(
  calendarIds: string[],
  dateStr: string,
): CalendarEvent[] {
  const date = parseISO(dateStr);
  // Use 0 as weekStartsOn for Sunday (compatible with date-fns style)
  const weekStart = startOfWeek(date, 0);
  const weekEnd = endOfWeek(date);

  return useEventsByDateRange(
    calendarIds,
    formatDateTime(weekStart, "yyyy-MM-dd'T'HH:mm:ss"),
    formatDateTime(weekEnd, "yyyy-MM-dd'T'HH:mm:ss"),
  );
}

// Events for a specific month
export function useEventsForMonth(
  calendarIds: string[],
  dateStr: string,
): CalendarEvent[] {
  const date = parseISO(dateStr);
  const monthStart = startOfMonth(date);
  const monthEnd = endOfMonth(date);

  return useEventsByDateRange(
    calendarIds,
    formatDateTime(monthStart, "yyyy-MM-dd'T'HH:mm:ss"),
    formatDateTime(monthEnd, "yyyy-MM-dd'T'HH:mm:ss"),
  );
}

// Tasks
export function useTasks(): CalendarEvent[] {
  const events = useGCalStore((state) => state.events);

  return Object.values(events).filter(
    (event) => event.extendedProperties?.private?.["type"] === "task",
  );
}

// Completed tasks
export function useCompletedTasks(): CalendarEvent[] {
  const tasks = useTasks();

  return tasks.filter(
    (task) => task.extendedProperties?.private?.["completed"] === "true",
  );
}

// Incomplete tasks
export function useIncompleteTasks(): CalendarEvent[] {
  const tasks = useTasks();

  return tasks.filter(
    (task) => task.extendedProperties?.private?.["completed"] !== "true",
  );
}

// User preference selectors
export function useUserPreferences(): GCalUserPreferences {
  return useGCalStore((state) => state.userPreferences);
}
export function useShowWeekends(): boolean {
  return useGCalStore((state) => state.userPreferences.showWeekends);
}
export function useShowDeclinedEvents(): boolean {
  return useGCalStore((state) => state.userPreferences.showDeclinedEvents);
}
export function useShowCompletedTasks(): boolean {
  return useGCalStore((state) => state.userPreferences.showCompletedTasks);
}
export function useShowAppointmentSchedules(): boolean {
  return useGCalStore(
    (state) => state.userPreferences.showAppointmentSchedules,
  );
}
export function useDefaultView(): ViewType {
  return useGCalStore((state) => state.userPreferences.defaultView);
}
export function useLastViewedDate(): string {
  return useGCalStore((state) => state.userPreferences.lastViewedDate);
}

// Current view selector
export function useView(): ViewType {
  return useGCalStore((state) => state.view);
}

// Active date selector
export function useActiveDate(): string {
  return useGCalStore((state) => state.activeDate);
}

// Filter events based on user preferences
export function useFilteredEvents(): CalendarEvent[] {
  const events = useGCalStore((state) => state.events);
  const showDeclinedEvents = useShowDeclinedEvents();
  const showCompletedTasks = useShowCompletedTasks();
  const userId = useGCalStore((state) => state.user.id);

  return Object.values(events).filter((event) => {
    // Filter out declined events if preference is set
    if (!showDeclinedEvents) {
      const userAttendee = event.attendees?.find((a) => a.email === userId);
      if (userAttendee && userAttendee.responseStatus === "declined") {
        return false;
      }
    }

    // Filter out completed tasks if preference is set
    if (
      !showCompletedTasks &&
      event.extendedProperties?.private?.["type"] === "task" &&
      event.extendedProperties?.private?.["completed"] === "true"
    ) {
      return false;
    }

    return true;
  });
}

export function useGCalOperations(): StripState<
  typeof gCalStoreOperationDefinitions
> {
  return useGCalStore(
    useShallow((state) => ({
      toggleCalendarVisibility: state.toggleCalendarVisibility,
      displayOnlyCalendar: state.displayOnlyCalendar,
      setCalendarBackgroundColor: state.setCalendarBackgroundColor,
      createEvent: state.createEvent,
      updateEvent: state.updateEvent,
      deleteEvent: state.deleteEvent,
      changeEventDates: state.changeEventDates,
      updateUserEventResponse: state.updateUserEventResponse,
      addAttendee: state.addAttendee,
      removeAttendee: state.removeAttendee,
      updateAttendeeResponse: state.updateAttendeeResponse,
      // Reminder operations
      updateReminders: state.updateReminders,
      addReminder: state.addReminder,
      removeReminder: state.removeReminder,
      // Add user preference operations
      updateUserPreferences: state.updateUserPreferences,
      toggleShowWeekends: state.toggleShowWeekends,
      toggleShowDeclinedEvents: state.toggleShowDeclinedEvents,
      toggleShowCompletedTasks: state.toggleShowCompletedTasks,
      toggleShowAppointmentSchedules: state.toggleShowAppointmentSchedules,
      setDefaultView: state.setDefaultView,
      setLastViewedDate: state.setLastViewedDate,
      // Meeting participants operations
      activateMeetingWith: state.activateMeetingWith,
      deactivateMeetingWith: state.deactivateMeetingWith,
      setView: state.setView,
      setActiveDate: state.setActiveDate,
    })),
  );
}

// All-day events for a specific day
export function useAllDayEventsForDay(
  calendarIds: string[],
  dateStr: string,
): CalendarEvent[] {
  return useEventsForDay(calendarIds, dateStr).filter(isAllDayEvent);
}

// Helper to identify all-day events (including multi-day or very long events)
export function isAllDayOrMultiDayEvent(event: CalendarEvent): boolean {
  // Explicit all-day events have a date property
  if (isAllDayEvent(event)) return true;

  // Consider events spanning 24 hours or longer as all-day events
  if (isTimedEvent(event)) {
    const { start: startDateTime, end: endDateTime } = getEventDateTimes(event);
    // If event spans 24 hours or more, consider it an all-day event
    const hoursDiff = endDateTime.diff(startDateTime, "hours").hours;
    return hoursDiff >= 24;
  }

  assertUnreachable();
}

// Get all-day events for a date range
export function useAllDayOrMultiDayEventsByDateRange(
  calendarIds: string[],
  start: string,
  end: string,
): CalendarEvent[] {
  const events = useEventsByDateRange(calendarIds, start, end);
  return events.filter(isAllDayOrMultiDayEvent);
}

// Get time-based events for a date range
export function useTimedEventsByDateRange(
  calendarIds: string[],
  start: string,
  end: string,
): TimedEvent[] {
  const events = useEventsByDateRange(calendarIds, start, end);
  const allDayOrMultiDayEvents = useAllDayOrMultiDayEventsByDateRange(
    calendarIds,
    start,
    end,
  );
  return events.filter(
    (event) => !allDayOrMultiDayEvents.includes(event),
  ) as TimedEvent[];
}

// Get all-day events for specific days
export function useAllDayOrMultiDayEventsForDays(
  calendarIds: string[],
  days: DateTime[],
): CalendarEvent[][] {
  const startDateStr = formatDateTime(days[0]!, "yyyy-MM-dd'T'00:00:00");
  const endDateStr = formatDateTime(
    addDays(days[days.length - 1]!, 1),
    "yyyy-MM-dd'T'00:00:00",
  );

  const allDayOrMultiDayEvents = useAllDayOrMultiDayEventsByDateRange(
    calendarIds,
    startDateStr,
    endDateStr,
  );

  return days.map((day) => {
    return allDayOrMultiDayEvents.filter((event) => {
      const { start: eventStart, end: eventEnd } = getEventDateTimes(event);
      if (isAllDayEvent(event)) {
        // In the Google Calendar UI, an all-day event with end date X is displayed until day X (inclusive)
        // For events ending on the same day they start, they should appear on that day
        return day >= eventStart && day < addDays(eventEnd, 1);
      } else if (isTimedEvent(event)) {
        // Check if day is within event date range
        return eventStart < day.plus({ days: 1 }) && day <= eventEnd;
      }
      assertUnreachable();
    });
  });
}

// Get full user information for event attendees
// Define a type for the combined attendee/user info
type EventAttendeeUser = CalendarUser & {
  responseStatus: ResponseStatus;
  organizer: boolean;
  optional: boolean;
};

export function useEventAttendees(eventId: string): EventAttendeeUser[] {
  const event = useEvent(eventId);
  const users = useGCalStore((state) => state.users);

  if (!event || !event.attendees) {
    return [];
  }

  // Map attendees to full user objects with response status
  return event.attendees.map((attendee) => {
    // Find the user by email
    const userMatch = Object.values(users).find(
      (user) => user.email === attendee.email,
    );

    // Return combined user info with response status
    return {
      // Use matched user data or create minimal user from attendee email
      ...(userMatch || {
        id: attendee.email,
        email: attendee.email,
        displayName: attendee.email.split("@")[0]!, // Fallback display name
        avatar: `https://i.pravatar.cc/150?u=${attendee.email}`, // Fallback avatar
        primaryCalendarId: ``, // Or provide a sensible default/handle this case
      }),
      responseStatus: attendee.responseStatus,
      organizer: attendee.organizer ?? false,
      optional: attendee.optional ?? false,
    };
  });
}

// Meeting participants selector
export function useMeetingWith(): CalendarUser[] {
  const users = useUsers();
  const meetingWithIds = useGCalStore((state) => state.meetingWithIds);

  // Return the full CalendarUser objects for the IDs in meetingWith
  // Filter out potential undefined users if an ID doesn't match
  return useMemo(() => {
    return meetingWithIds
      .map((id) => users[id])
      .filter((user): user is CalendarUser => user != null);
  }, [users, meetingWithIds]);
}
