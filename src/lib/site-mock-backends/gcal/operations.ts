import { v4 as uuidv4 } from "uuid";

import {
  CalendarEvent,
  GCalStoreData,
  GCalUserPreferences,
  isAllDayEvent,
  Timestamp,
  ViewType,
} from "./types";
import { createRecurringEventInstances } from "./utils";
import {
  CalendarAttendee,
  Reminder,
  ResponseStatus,
  Transparency,
  Visibility,
} from "@/lib/site-mock-backends/gcal/initial-data/generate/types";
import { mockNow } from "@/lib/site-utils/time";
import { OperationDefinitions } from "@/types/sites";
import {
  applyEventUpdates,
  getEventsToModify,
} from "@/app/(gated)/sites/gcal/utils/events";

// Calendar Operations
function toggleCalendarVisibility(
  state: GCalStoreData,
  params: { calendarId: string },
) {
  const { calendarId } = params;
  if (state.calendars[calendarId]) {
    state.calendars[calendarId].selected =
      !state.calendars[calendarId].selected;
  }
}

function displayOnlyCalendar(
  state: GCalStoreData,
  params: { calendarId: string },
) {
  const { calendarId } = params;
  for (const calendar of Object.values(state.calendars)) {
    calendar.selected = calendar.id === calendarId;
  }
}

function setCalendarBackgroundColor(
  state: GCalStoreData,
  params: { calendarId: string; color: string },
) {
  const { calendarId, color } = params;
  state.calendars[calendarId]!.backgroundColor = color;
}

// Event Operations
function createEvent(
  state: GCalStoreData,
  params: {
    eventData: {
      summary: string;
      description?: string;
      color?: string;
      location?: string;
      start: Timestamp;
      end: Timestamp;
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
    };
  },
) {
  const { eventData } = params;
  const id = uuidv4();

  // TODO: We should just do `...eventData` here instead of manually copying each field.
  // We just had a bug where the `color` field was not being copied over.
  // Some other fields may still be missing.
  const newEvent: CalendarEvent = {
    id,
    calendarId: eventData.calendarId,
    summary: eventData.summary,
    description: eventData.description,
    color: eventData.color,
    location: eventData.location,
    creator: state.user,
    organizer: state.user,
    start: eventData.start,
    end: eventData.end,
    endTimeUnspecified: false,
    status: "confirmed",
    transparency: eventData.transparency || "opaque",
    visibility: eventData.visibility || "default",
    created: mockNow().toISO(),
    updated: mockNow().toISO(),
    reminders: eventData.reminders || {
      useDefault: true,
      overrides: [],
    },
    recurrence: eventData.recurrence,
    recurringEventId: id,
    guestsCanModify: eventData.guestsCanModify || false,
    guestsCanInviteOthers: eventData.guestsCanInviteOthers !== false,
    guestsCanSeeGuests: eventData.guestsCanSeeGuests !== false,
    attendees: [
      ...(eventData.attendees?.map((attendee) => ({
        ...attendee,
        responseStatus:
          attendee.responseStatus || ("needsAction" as ResponseStatus),
      })) || []),
    ],
  };

  state.events[id] = newEvent;

  if (newEvent.recurrence) {
    Object.assign(state.events, createRecurringEventInstances(newEvent));
  }

  return id;
}

function updateEvent(
  state: GCalStoreData,
  params: {
    eventId: string;
    updates: Partial<CalendarEvent>;
    editRecurrenceMode?: "single" | "future" | "all";
  },
) {
  applyEventUpdates({ state, ...params });
}

function deleteEvent(
  state: GCalStoreData,
  params: {
    eventId: string;
    editRecurrenceMode?: "single" | "future" | "all";
  },
) {
  const { eventId, editRecurrenceMode } = params;
  const event = state.events[eventId];

  if (!event) return;

  const eventsToDelete = getEventsToModify(state, eventId, editRecurrenceMode);

  eventsToDelete.forEach((id) => {
    delete state.events[id];
  });
}

function changeEventDates(
  state: GCalStoreData,
  params: {
    eventId: string;
    start: string;
    end: string;
    method: "drag-to-resize" | "drag-to-move" | "edit-form";
    editRecurrenceMode?: "single" | "future" | "all";
  },
) {
  const { eventId, start, end, editRecurrenceMode } = params;
  const event = state.events[eventId];

  if (!event) return;

  const updateData: Partial<CalendarEvent> = {};

  if (isAllDayEvent(event)) {
    updateData.start = { date: start };
    updateData.end = { date: end };
  } else {
    updateData.start = { dateTime: start };
    updateData.end = { dateTime: end };
  }

  applyEventUpdates({
    state,
    eventId,
    updates: updateData,
    editRecurrenceMode,
  });
}

function updateUserEventResponse(
  state: GCalStoreData,
  params: { eventId: string; response: ResponseStatus },
) {
  const { eventId, response } = params;
  const event = state.events[eventId];
  const userEmail = state.user.email;

  if (!event) return;

  const attendees = event.attendees || [];
  const attendeeIndex = attendees.findIndex((a) => a.email === userEmail);

  if (attendeeIndex >= 0) {
    state.events[eventId]!.attendees![attendeeIndex]!.responseStatus = response;
  } else {
    if (!state.events[eventId]!.attendees) {
      state.events[eventId]!.attendees = [];
    }

    state.events[eventId]!.attendees!.push({
      email: state.user.email,
      responseStatus: response,
      organizer: event.organizer.email === state.user.email,
    });
  }
  state.events[eventId]!.updated = mockNow().toISO();
}

function addAttendee(
  state: GCalStoreData,
  params: {
    eventId: string;
    attendee: Omit<CalendarAttendee, "responseStatus">;
  },
) {
  const { eventId, attendee } = params;
  const event = state.events[eventId];

  if (!event) return;

  if (!state.events[eventId]!.attendees) {
    state.events[eventId]!.attendees = [];
  }

  const existingIndex = state.events[eventId]!.attendees!.findIndex(
    (a) => a.email === attendee.email,
  );

  if (existingIndex < 0) {
    state.events[eventId]!.attendees!.push({
      ...attendee,
      responseStatus: "needsAction" as ResponseStatus,
    });
  }
  state.events[eventId]!.updated = mockNow().toISO();
}

function removeAttendee(
  state: GCalStoreData,
  params: { eventId: string; attendeeEmail: string },
) {
  const { eventId, attendeeEmail } = params;
  const event = state.events[eventId];

  if (!event || !event.attendees) return;

  const attendeeIndex = state.events[eventId]!.attendees!.findIndex(
    (a) => a.email === attendeeEmail,
  );

  if (attendeeIndex >= 0) {
    state.events[eventId]!.attendees!.splice(attendeeIndex, 1);
  }
  state.events[eventId]!.updated = mockNow().toISO();
}

function updateAttendeeResponse(
  state: GCalStoreData,
  params: {
    eventId: string;
    attendeeEmail: string;
    response: ResponseStatus;
  },
) {
  const { eventId, attendeeEmail, response } = params;
  const event = state.events[eventId];

  if (!event || !event.attendees) return;

  const attendeeIndex = state.events[eventId]!.attendees!.findIndex(
    (a) => a.email === attendeeEmail,
  );

  if (attendeeIndex >= 0) {
    state.events[eventId]!.attendees![attendeeIndex]!.responseStatus = response;
  }
  state.events[eventId]!.updated = mockNow().toISO();
}

// Reminder operations
function updateReminders(
  state: GCalStoreData,
  params: {
    eventId: string;
    reminders: { useDefault: boolean; overrides?: Reminder[] };
  },
) {
  const { eventId, reminders } = params;
  const event = state.events[eventId];

  if (!event) return;

  state.events[eventId]!.reminders = reminders;
  state.events[eventId]!.updated = mockNow().toISO();
}

function addReminder(
  state: GCalStoreData,
  params: { eventId: string; reminder: Reminder },
) {
  const { eventId, reminder } = params;
  const event = state.events[eventId];

  if (!event) return;

  if (!state.events[eventId]!.reminders) {
    state.events[eventId]!.reminders = {
      useDefault: false,
      overrides: [reminder],
    };
  } else {
    const currentOverrides = state.events[eventId]!.reminders!.overrides || [];
    state.events[eventId]!.reminders!.overrides = [
      ...currentOverrides,
      reminder,
    ];
    state.events[eventId]!.reminders!.useDefault = false;
  }
  state.events[eventId]!.updated = mockNow().toISO();
}

function removeReminder(
  state: GCalStoreData,
  params: { eventId: string; reminderIndex: number },
) {
  const { eventId, reminderIndex } = params;
  const event = state.events[eventId];

  if (!event || !event.reminders || !event.reminders.overrides) return;

  const overrides = [...state.events[eventId]!.reminders!.overrides!];
  overrides.splice(reminderIndex, 1);

  state.events[eventId]!.reminders!.overrides = overrides;

  if (overrides.length === 0) {
    state.events[eventId]!.reminders!.useDefault = true;
  }
  state.events[eventId]!.updated = mockNow().toISO();
}

// User Preference Operations
function updateUserPreferences(
  state: GCalStoreData,
  params: { updates: Partial<GCalUserPreferences> },
) {
  const { updates } = params;
  state.userPreferences = {
    ...state.userPreferences,
    ...updates,
  };
}

function toggleShowWeekends(state: GCalStoreData) {
  state.userPreferences.showWeekends = !state.userPreferences.showWeekends;
}

function toggleShowDeclinedEvents(state: GCalStoreData) {
  state.userPreferences.showDeclinedEvents =
    !state.userPreferences.showDeclinedEvents;
}

function toggleShowCompletedTasks(state: GCalStoreData) {
  state.userPreferences.showCompletedTasks =
    !state.userPreferences.showCompletedTasks;
}

function toggleShowAppointmentSchedules(state: GCalStoreData) {
  state.userPreferences.showAppointmentSchedules =
    !state.userPreferences.showAppointmentSchedules;
}

function setDefaultView(state: GCalStoreData, params: { view: ViewType }) {
  const { view } = params;
  state.userPreferences.defaultView = view;
}

function setLastViewedDate(state: GCalStoreData, params: { date: string }) {
  const { date } = params;
  state.userPreferences.lastViewedDate = date;
}

// Meeting Participants Operations
function activateMeetingWith(state: GCalStoreData, params: { userId: string }) {
  const { userId } = params;
  if (state.users[userId] && !state.meetingWithIds.includes(userId)) {
    state.meetingWithIds.push(userId);
  }
}

function deactivateMeetingWith(
  state: GCalStoreData,
  params: { userId: string },
) {
  const { userId } = params;
  state.meetingWithIds = state.meetingWithIds.filter((id) => id !== userId);
}

// View Type Operations
function setView(state: GCalStoreData, params: { view: ViewType }) {
  const { view } = params;
  state.view = view;
}

// Active Date Operations
function setActiveDate(state: GCalStoreData, params: { date: string }) {
  const { date } = params;
  state.activeDate = date;
}

export const gCalStoreOperationDefinitions = {
  // Calendar Operations
  toggleCalendarVisibility,
  displayOnlyCalendar,
  setCalendarBackgroundColor,

  // Event Operations
  createEvent,
  updateEvent,
  deleteEvent,
  changeEventDates,
  updateUserEventResponse,
  addAttendee,
  removeAttendee,
  updateAttendeeResponse,

  // Reminder operations
  updateReminders,
  addReminder,
  removeReminder,

  // User Preference Operations
  updateUserPreferences,
  toggleShowWeekends,
  toggleShowDeclinedEvents,
  toggleShowCompletedTasks,
  toggleShowAppointmentSchedules,
  setDefaultView,
  setLastViewedDate,

  // Meeting Participants Operations
  activateMeetingWith,
  deactivateMeetingWith,

  // View Type Operations
  setView,

  // Active Date Operations
  setActiveDate,
} satisfies OperationDefinitions<GCalStoreData>;
