export const gcalOperationsDocs = `
// Calendar Operations
function toggleCalendarVisibility(calendarId: string): void
function displayOnlyCalendar(calendarId: string): void
function setCalendarBackgroundColor(calendarId: string, color: string): void

// Event Operations
function createEvent(eventData: {
  summary: string;
  description?: string;
  location?: string;
  start: Timestamp;
  end: Timestamp;
  calendarId: string;
  attendees?: Array<{ email: string; responseStatus?: ResponseStatus; organizer?: boolean }>;
  visibility?: Visibility;
  transparency?: Transparency;
  guestsCanModify?: boolean;
  guestsCanInviteOthers?: boolean;
  guestsCanSeeGuests?: boolean;
  recurrence?: string[];
  reminders?: { useDefault: boolean; overrides?: Reminder[] };
}): string // returns newly created event ID

function updateEvent(eventId: string, updates: Partial<CalendarEvent>, editRecurrenceMode?: "single" | "future" | "all"): void
function deleteEvent(eventId: string, editRecurrenceMode?: "single" | "future" | "all"): void
function changeEventDates(eventId: string, start: string, end: string, method: "drag-to-resize" | "drag-to-move" | "edit-form", editRecurrenceMode?: "single" | "future" | "all"): void

function updateUserEventResponse(eventId: string, response: ResponseStatus): void
// Updates the current user's response status to an event (e.g., "accepted", "declined").

function addAttendee(eventId: string, attendee: { email: string; organizer?: boolean }): void
function removeAttendee(eventId: string, attendeeEmail: string): void
function updateAttendeeResponse(eventId: string, attendeeEmail: string, response: ResponseStatus): void

// Reminder Operations
function updateReminders(eventId: string, reminders: { useDefault: boolean; overrides?: Reminder[] }): void
function addReminder(eventId: string, reminder: Reminder): void
function removeReminder(eventId: string, reminderIndex: number): void
// Removing the last reminder sets reminders back to default.


// User Preference Operations
function updateUserPreferences(updates: Partial<GCalUserPreferences>): void
function toggleShowWeekends(): void
function toggleShowDeclinedEvents(): void
function toggleShowCompletedTasks(): void
function toggleShowAppointmentSchedules(): void
function setDefaultView(view: ViewType): void
function setLastViewedDate(date: string): void

// Meeting Participants Operations
function activateMeetingWith(userId: string): void
function deactivateMeetingWith(userId: string): void

// View Type Operations
function setView(view: ViewType): void

// Active Date Operations
function setActiveDate(date: string): void
`.trim();
