import { z } from "zod";
import {
  CalendarAccessRole,
  CalendarAttendee,
  CalendarEventStatus,
  ConferenceData,
  Reminder,
  RemindersSetting,
  ResponseStatus,
  Transparency,
  Visibility,
} from "@/lib/site-mock-backends/gcal/initial-data/generate/types";

export type GCalStoreData = {
  calendars: Record<string, Calendar>; // calendar id -> calendar
  events: Record<string, CalendarEvent>; // event id -> event
  user: GCalUser;
  users: Record<string, CalendarUser>;
  defaultCalendarId: string;
  // Add user preferences that should persist across page refreshes
  userPreferences: GCalUserPreferences;

  // List of user IDs currently selected for a meeting
  meetingWithIds: string[];
  // Current view
  view: ViewType;
  // Active date for UI navigation
  activeDate: string;
};

export type GCalUserPreferences = {
  showWeekends: boolean;
  showDeclinedEvents: boolean;
  showCompletedTasks: boolean;
  showAppointmentSchedules: boolean;
  defaultView: ViewType;
  lastViewedDate: string; // ISO date string
};

export type ViewType = "day" | "week" | "month" | "year" | "schedule" | "4days";

export type GCalStoreOperations = {
  // Calendar Operations
  toggleCalendarVisibility: (calendarId: string) => void;
  displayOnlyCalendar: (calendarId: string) => void;
  setCalendarBackgroundColor: (calendarId: string, color: string) => void;

  // Event Operations
  createEvent: (eventData: {
    summary: string;
    description?: string;
    location?: string;
    start: { dateTime?: string; date?: string };
    end: { dateTime?: string; date?: string };
    calendarId: string;
    attendees?: Array<
      Omit<CalendarAttendee, "responseStatus"> & {
        responseStatus?: ResponseStatus;
      }
    >;
    visibility?: Visibility;
    transparency?: Transparency;
    guestsCanModify?: boolean;
    guestsCanInviteOthers?: boolean;
    guestsCanSeeGuests?: boolean;
    recurrence?: string[];
    reminders?: {
      useDefault: boolean;
      overrides?: Reminder[];
    };
  }) => string; // returns event ID
  updateEvent: (
    eventId: string,
    updates: Partial<CalendarEvent>,
    editRecurrenceMode?: "single" | "future" | "all",
  ) => void;
  deleteEvent: (
    eventId: string,
    editRecurrenceMode?: "single" | "future" | "all",
  ) => void;
  changeEventDates: (
    eventId: string,
    start: string,
    end: string,
    method: "drag-to-resize" | "drag-to-move" | "edit-form",
    editRecurrenceMode?: "single" | "future" | "all",
  ) => void;
  updateUserEventResponse: (eventId: string, response: ResponseStatus) => void;
  addAttendee: (
    eventId: string,
    attendee: Omit<CalendarAttendee, "responseStatus">,
  ) => void;
  removeAttendee: (eventId: string, attendeeId: string) => void;
  updateAttendeeResponse: (
    eventId: string,
    attendeeId: string,
    response: ResponseStatus,
  ) => void;

  // Reminder Operations
  updateReminders: (
    eventId: string,
    reminders: { useDefault: boolean; overrides?: Reminder[] },
  ) => void;
  addReminder: (eventId: string, reminder: Reminder) => void;
  removeReminder: (eventId: string, reminderIndex: number) => void;

  // User Preference Operations
  updateUserPreferences: (updates: Partial<GCalUserPreferences>) => void;
  toggleShowWeekends: () => void;
  toggleShowDeclinedEvents: () => void;
  toggleShowCompletedTasks: () => void;
  toggleShowAppointmentSchedules: () => void;
  setDefaultView: (view: ViewType) => void;
  setLastViewedDate: (date: string) => void;

  activateMeetingWith: (userId: string) => void;
  deactivateMeetingWith: (userId: string) => void;

  // View Type Operations
  setView: (view: ViewType) => void;
  // Active Date Operations
  setActiveDate: (date: string) => void;
};

export type CalendarUser = {
  id: string;
  email: string;
  displayName: string;
  self?: boolean;
  avatar?: string;
  primaryCalendarId: string;
};

export type Calendar = {
  id: string;
  summary: string;
  description?: string;
  backgroundColor: string;
  foregroundColor: string;
  selected: boolean; // visible in UI
  primary?: boolean;
  accessRole: CalendarAccessRole;
  defaultReminders: Reminder[];
  owner: string; // ID of the user who owns this calendar
};

export type CalendarEvent = {
  id: string;
  calendarId: string; // which calendar this event belongs to
  summary: string;
  description?: string;
  location?: string;
  color?: string; // a hexcode. in the real google calendar it's more complex (they have colorId instead of direct color), but that seems unnecessary
  creator: CalendarUser;
  organizer: CalendarUser;
  start: Timestamp;
  end: Timestamp;
  endTimeUnspecified?: boolean;
  recurrence?: string[]; // RRULE strings
  recurringEventId: string;
  originalStartTime?: Timestamp;
  transparency?: Transparency;
  visibility?: Visibility;
  iCalUID?: string;
  attendees?: CalendarAttendee[];
  attendeesOmitted?: boolean;
  guestsCanModify?: boolean;
  guestsCanInviteOthers?: boolean;
  guestsCanSeeGuests?: boolean;
  extendedProperties?: {
    private?: Record<string, string>;
    shared?: Record<string, string>;
  };
  hangoutLink?: string;
  conferenceData?: ConferenceData;
  reminders?: RemindersSetting;
  status: CalendarEventStatus;
  created: string; // ISO DateTime
  updated: string; // ISO DateTime
};

export const TimestampDateTimeSchema = z.object({
  dateTime: z.string().datetime({
    offset: true,
    local: true,
    message: "Invalid ISO 8601 datetime string",
  }),
});
export type TimestampDateTime = z.infer<typeof TimestampDateTimeSchema>;
export function isTimestampDateTime(
  timestamp: Timestamp,
): timestamp is TimestampDateTime {
  return TimestampDateTimeSchema.safeParse(timestamp).success;
}

export const TimestampDateSchema = z.object({
  date: z.string().date("Invalid YYYY-MM-DD date string"),
});
export type TimestampDate = z.infer<typeof TimestampDateSchema>;
export function isTimestampDate(
  timestamp: Timestamp,
): timestamp is TimestampDate {
  return TimestampDateSchema.safeParse(timestamp).success;
}

export const TimestampSchema = z.union([
  TimestampDateTimeSchema,
  TimestampDateSchema,
]);
export type Timestamp = z.infer<typeof TimestampSchema>;

export type TimedEvent = CalendarEvent & {
  start: TimestampDateTime;
  end: TimestampDateTime;
};
export function isTimedEvent(event: CalendarEvent): event is TimedEvent {
  return isTimestampDateTime(event.start) && isTimestampDateTime(event.end);
}

export type AllDayEvent = CalendarEvent & {
  start: TimestampDate;
  end: TimestampDate;
};
export function isAllDayEvent(event: CalendarEvent): event is AllDayEvent {
  return isTimestampDate(event.start) && isTimestampDate(event.end);
}

export type GCalUser = {
  id: string;
  email: string;
  displayName: string;
  avatar?: string;
  timezone: string;
  primaryCalendarId: string;
};
