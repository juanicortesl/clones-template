import {
  Calendar,
  CalendarEvent,
  CalendarUser,
  GCalStoreData,
  GCalUser,
} from "../../types";
import { createRecurringEventInstances, formatISO } from "../../utils";
import { userPreferences } from "../user";
import {
  CalendarEventParams,
  CalendarParams,
  CalendarUserParams,
  GCalStoreDataParams,
  GCalUserParams,
} from "./types";
import {
  getPrimaryCalendarId,
  getCalendarOwnerId,
  PRIMARY_CALENDAR_ID,
  SELF_USER_ID,
} from "./utils";
import { mockNow } from "@/lib/site-utils/time";
import { getRecurrenceFromParam } from "@/app/(gated)/sites/gcal/utils/recurrence";
import { parseISO } from "@/app/(gated)/sites/gcal/utils/timeGrid";
import { colorOptions } from "@/app/(gated)/sites/gcal/utils/color";
import { dateStringSchema } from "@/lib/utils/zod";

export function createGCalDataset(
  params: GCalStoreDataParams,
  mini: boolean = false,
): GCalStoreData {
  const user = createGCalUser(params.user);

  const users = Object.fromEntries(
    Object.entries(params.users).map(([calendarUserId, calendarUserParams]) => [
      calendarUserId,
      createCalendarUser(calendarUserParams),
    ]),
  );

  const calendars = Object.fromEntries(
    Object.entries(params.calendars).map(([calendarId, calendarParams]) => [
      calendarId,
      createCalendar(calendarParams),
    ]),
  );

  const events = Object.fromEntries(
    Object.entries(params.events)
      .map(([, eventParams]) =>
        Object.entries(createCalendarEvents(eventParams, users, mini)),
      )
      .flat(),
  );

  return {
    calendars,
    events,
    user,
    users,
    defaultCalendarId: PRIMARY_CALENDAR_ID,
    userPreferences,
    meetingWithIds: [],
    view: "week",
    activeDate: mockNow().toFormat("yyyy-MM-dd"),
  };
}

export function createGCalUser({
  email,
  displayName,
}: GCalUserParams): GCalUser {
  return {
    id: SELF_USER_ID,
    email,
    displayName,
    timezone: "America/Los_Angeles",
    primaryCalendarId: PRIMARY_CALENDAR_ID,
  };
}

export function createCalendarUser({
  id,
  email,
  displayName,
}: CalendarUserParams): CalendarUser {
  return {
    id,
    email,
    displayName,
    primaryCalendarId: getPrimaryCalendarId(id),
  };
}

export function createCalendar({
  id,
  summary,
  backgroundColor: backgroundColorParam,
  defaultReminders,
  accessRole,
}: CalendarParams): Calendar {
  const ownerId = getCalendarOwnerId(id);
  return {
    id,
    summary,
    backgroundColor: colorOptions[backgroundColorParam].color,
    foregroundColor: "#FFFFFF",
    selected: ownerId === SELF_USER_ID,
    primary: id === PRIMARY_CALENDAR_ID,
    accessRole: accessRole ?? (ownerId === SELF_USER_ID ? "owner" : "reader"),
    defaultReminders,
    owner: ownerId,
  };
}

export function createCalendarEvents(
  {
    id,
    creatorId = SELF_USER_ID,
    calendarId,
    summary,
    start,
    end,
    recurrence: recurrenceParam,
    ...options
  }: CalendarEventParams,
  users: Record<string, CalendarUser>,
  mini = false,
): Record<string, CalendarEvent> {
  const events: Record<string, CalendarEvent> = {};

  const now = mockNow();

  const isAllDay = dateStringSchema.safeParse(start).success;

  const event: CalendarEvent = {
    id,
    calendarId,
    summary,
    creator: users[creatorId]!,
    organizer: users[creatorId]!,
    start: isAllDay ? { date: start } : { dateTime: start },
    end: isAllDay ? { date: end } : { dateTime: end },
    status: "confirmed",
    created: formatISO(now.minus({ days: 30 })),
    updated: formatISO(now.minus({ days: 30 })),
    reminders: {
      useDefault: true,
      overrides: [],
    },
    recurringEventId: id,
    recurrence: getRecurrenceFromParam(recurrenceParam, parseISO(start)),
    ...options,
  };

  if (event.recurrence != null && !mini) {
    Object.assign(events, createRecurringEventInstances(event));
  } else {
    events[id] = event;
  }

  return events;
}
