import { useMemo } from "react";
import {
  useCalendars,
  useCurrentUser,
  useMeetingWith,
} from "@/lib/site-mock-backends/gcal/selectors";

export function useVisibleCalendarIds() {
  const calendars = useCalendars();
  const meetingWith = useMeetingWith();
  const user = useCurrentUser();
  return useMemo(
    () => [
      ...Object.values(calendars)
        .filter((c) => c.owner === user.id && c.selected)
        .map((c) => c.id),
      ...meetingWith.map((u) => u.primaryCalendarId),
    ],
    [calendars, meetingWith, user.id],
  );
}
