import { z } from "zod";
import {
  emailSchema,
  nonEmptyStringSchema,
  personNameSchema,
  dateOrDateTimeStringSchema,
} from "@/lib/utils/zod";
import { ColorNameSchema } from "@/app/(gated)/sites/gcal/utils/color";

export const CalendarAccessRoleSchema = z.enum([`reader`, `writer`, `owner`]);
export type CalendarAccessRole = z.infer<typeof CalendarAccessRoleSchema>;

export const ReminderSchema = z.object({
  method: z.enum(["email", "popup"]),
  minutes: z.number(),
});
export type Reminder = z.infer<typeof ReminderSchema>;

export const RemindersSettingSchema = z.object({
  useDefault: z.boolean(),
  overrides: z.array(ReminderSchema).optional(),
});
export type RemindersSetting = z.infer<typeof RemindersSettingSchema>;

export const CalendarEventStatusSchema = z.enum([
  "confirmed",
  "tentative",
  "cancelled",
]);
export type CalendarEventStatus = z.infer<typeof CalendarEventStatusSchema>;

export const ResponseStatusSchema = z.enum([
  "accepted",
  "declined",
  "tentative",
  "needsAction",
]);
export type ResponseStatus = z.infer<typeof ResponseStatusSchema>;

export const CalendarAttendeeSchema = z.object({
  email: emailSchema,
  responseStatus: ResponseStatusSchema,
  organizer: z.boolean().optional(),
  optional: z.boolean().optional(),
});
export type CalendarAttendee = z.infer<typeof CalendarAttendeeSchema>;

export const VisibilitySchema = z.enum(["default", "public", "private"]);
export type Visibility = z.infer<typeof VisibilitySchema>;

export const TransparencySchema = z.enum(["opaque", "transparent"]);
export type Transparency = z.infer<typeof TransparencySchema>;

export const ConferenceDataSchema = z.object({
  entryPoints: z
    .array(
      z.object({
        entryPointType: z.string(),
        uri: z.string(),
        label: z.string().optional(),
        pin: z.string().optional(),
        accessCode: z.string().optional(),
        meetingCode: z.string().optional(),
        passcode: z.string().optional(),
        password: z.string().optional(),
      }),
    )
    .optional(),
  conferenceSolution: z
    .object({
      key: z.object({
        type: z.string(),
      }),
      name: z.string(),
      iconUri: z.string(),
    })
    .optional(),
  conferenceId: z.string().optional(),
});
export type ConferenceData = z.infer<typeof ConferenceDataSchema>;

export const RecurrenceParamSchema = z.enum([
  "daily",
  "weekly",
  "monthly",
  "yearly",
  "weekdays",
]);
export type RecurrenceParam = z.infer<typeof RecurrenceParamSchema>;

// The current logged in user
export const GCalUserParamsSchema = z.object({
  email: emailSchema,
  displayName: personNameSchema,
});
export type GCalUserParams = z.infer<typeof GCalUserParamsSchema>;

// Other users which appear in the logged in user's calendar
export const CalendarUserParamsSchema = z.object({
  id: nonEmptyStringSchema,
  email: emailSchema,
  displayName: personNameSchema,
});
export type CalendarUserParams = z.infer<typeof CalendarUserParamsSchema>;

// Calendars which the logged in user has access to
export const CalendarParamsSchema = z.object({
  id: nonEmptyStringSchema,
  summary: nonEmptyStringSchema,
  backgroundColor: ColorNameSchema,
  defaultReminders: z.array(ReminderSchema),
  accessRole: CalendarAccessRoleSchema.optional(),
});
export type CalendarParams = z.infer<typeof CalendarParamsSchema>;

// Events in the calendars which the logged in user has access to
export const CalendarEventParamsSchema = z.object({
  id: nonEmptyStringSchema,
  creatorId: nonEmptyStringSchema.optional(),
  calendarId: nonEmptyStringSchema,
  summary: z.string(),
  start: dateOrDateTimeStringSchema,
  end: dateOrDateTimeStringSchema,
  recurrence: RecurrenceParamSchema.optional(),
  description: z.string().optional(),
  location: z.string().optional(),
  transparency: TransparencySchema.optional(),
  visibility: VisibilitySchema.optional(),
  attendees: z.array(CalendarAttendeeSchema).optional(),
  guestsCanModify: z.boolean().optional(),
  guestsCanInviteOthers: z.boolean().optional(),
  guestsCanSeeGuests: z.boolean().optional(),
  conferenceData: ConferenceDataSchema.optional(),
  reminders: RemindersSettingSchema.optional(),
  status: CalendarEventStatusSchema.optional(),
});
export type CalendarEventParams = z.infer<typeof CalendarEventParamsSchema>;

// All of the parameters needed for the initial dataset
export const GCalStoreDataParamsSchema = z.object({
  user: GCalUserParamsSchema,
  users: z.record(nonEmptyStringSchema, CalendarUserParamsSchema),
  calendars: z.record(nonEmptyStringSchema, CalendarParamsSchema),
  events: z.record(nonEmptyStringSchema, CalendarEventParamsSchema),
});
export type GCalStoreDataParams = z.infer<typeof GCalStoreDataParamsSchema>;
