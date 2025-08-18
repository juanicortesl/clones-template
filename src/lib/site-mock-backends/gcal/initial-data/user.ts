import { GCalUser, GCalUserPreferences } from "../types";
import { getCurrentDate, formatDate } from "../utils";
import { commonPeople } from "@/lib/site-utils/common-data";

export const anthropicUser: GCalUser = {
  id: "self",
  email: commonPeople.shaya.email,
  displayName: commonPeople.shaya.name,
  avatar: commonPeople.shaya.avatar,
  timezone: "America/Los_Angeles",
  primaryCalendarId: "primary",
};

export const amazonUser: GCalUser = {
  id: "self",
  email: commonPeople.inigo.email,
  displayName: commonPeople.inigo.name,
  avatar: commonPeople.inigo.avatar,
  timezone: "America/Los_Angeles",
  primaryCalendarId: "primary",
};
// User preferences
export const userPreferences: GCalUserPreferences = {
  showWeekends: true,
  showDeclinedEvents: false,
  showCompletedTasks: true,
  showAppointmentSchedules: true,
  defaultView: "month",
  lastViewedDate: formatDate(getCurrentDate()),
};
