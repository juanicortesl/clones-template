export const SELF_USER_ID = `self`;
export const PRIMARY_CALENDAR_ID = `primary`;

export function getPrimaryCalendarId(calendarUserId: string): string {
  return calendarUserId === SELF_USER_ID
    ? PRIMARY_CALENDAR_ID
    : `${calendarUserId}_calendar`;
}

export function getCalendarOwnerId(calendarId: string): string {
  return calendarId.endsWith(`_calendar`)
    ? calendarId.split(`_calendar`)[0]!
    : SELF_USER_ID;
}
