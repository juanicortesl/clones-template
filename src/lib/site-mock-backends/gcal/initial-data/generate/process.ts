import { produce } from "immer";
import { GCalStoreDataParams } from "./types";
import {
  getPrimaryCalendarId,
  PRIMARY_CALENDAR_ID,
  SELF_USER_ID,
} from "./utils";
import { getRandomColor } from "@/app/(gated)/sites/gcal/utils/color";

export function processGCalStoreDataParams(
  params: GCalStoreDataParams,
): GCalStoreDataParams {
  return produce(params, (draft) => {
    if (!(SELF_USER_ID in draft.users)) {
      draft.users[SELF_USER_ID] = {
        id: SELF_USER_ID,
        email: draft.user.email,
        displayName: draft.user.displayName,
      };
    }

    const calendarBackgroundColors = Object.values(draft.calendars).map(
      (c) => c.backgroundColor,
    );

    if (!(`primary` in draft.calendars)) {
      const backgroundColor = getRandomColor(calendarBackgroundColors);
      calendarBackgroundColors.push(backgroundColor);
      draft.calendars[PRIMARY_CALENDAR_ID] = {
        id: PRIMARY_CALENDAR_ID,
        summary: draft.user.displayName,
        backgroundColor,
        defaultReminders: [{ method: "popup", minutes: 10 }],
      };
    }

    if (!(`holidays` in draft.calendars)) {
      const holidaysBackgroundColor = getRandomColor(calendarBackgroundColors);
      calendarBackgroundColors.push(holidaysBackgroundColor);
      draft.calendars[`holidays`] = {
        id: `holidays`,
        summary: `Holidays in United States`,
        backgroundColor: holidaysBackgroundColor,
        defaultReminders: [],
        accessRole: `reader`,
      };
    }

    if (!(`birthdays` in draft.calendars)) {
      const birthdaysBackgroundColor = getRandomColor(calendarBackgroundColors);
      calendarBackgroundColors.push(birthdaysBackgroundColor);
      draft.calendars[`birthdays`] = {
        id: `birthdays`,
        summary: `Birthdays`,
        backgroundColor: birthdaysBackgroundColor,
        defaultReminders: [],
        accessRole: `reader`,
      };
    }

    for (const { id, displayName } of Object.values(draft.users)) {
      const primaryCalendarId = getPrimaryCalendarId(id);
      if (primaryCalendarId in draft.calendars) {
        continue;
      }
      const backgroundColor = getRandomColor(calendarBackgroundColors);
      calendarBackgroundColors.push(backgroundColor);
      draft.calendars[primaryCalendarId] = {
        id: primaryCalendarId,
        summary: displayName,
        backgroundColor,
        defaultReminders: [{ method: "popup", minutes: 10 }],
      };
    }

    for (const { attendees } of Object.values(draft.events)) {
      if (
        attendees == null ||
        attendees.length === 0 ||
        attendees.some((a) => a.organizer)
      ) {
        continue;
      }

      const userAttendee = attendees.find((a) => a.email === draft.user.email);
      if (userAttendee != null) {
        userAttendee.responseStatus = "accepted";
        userAttendee.organizer = true;
      } else {
        attendees.unshift({
          email: draft.user.email,
          responseStatus: "accepted",
          organizer: true,
        });
      }
    }
  });
}
