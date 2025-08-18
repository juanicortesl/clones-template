"use client";

// We use the type indirectly in the component
import "@/lib/site-mock-backends/gcal/types";

import React, { useMemo, memo, FC } from "react";
import { useRouter } from "next/navigation";
import { colorOptions } from "../utils/color";
import { getRecurrenceDisplayText } from "../utils/recurrence";
import { useGCalUI } from "./GCalUIContext";
import { Button } from "./ui/Button";
import { useRecurringModal } from "./RecurringModalContext";
// DateTime type is used in commented function
import { IconEdit } from "./icons/icon-edit";
import { IconTrash } from "./icons/icon-trash";
import { IconLocation } from "./icons/icon-location";
import { IconDescription } from "./icons/icon-description";
import { IconReminder } from "./icons/icon-reminder";
import { IconAttendees } from "./icons/icon-attendees";
import { IconCalendar } from "./icons/icon-calendar";
import { Popover } from "./popover";
import {
  formatDateTime,
  parseISO,
  isSameDay,
  isSameMonth,
} from "@/app/(gated)/sites/gcal/utils/timeGrid";
import {
  useEvent,
  useGCalOperations,
  useCurrentUser,
  useEventAttendees,
  useCalendar,
} from "@/lib/site-mock-backends/gcal/selectors";
import {
  isAllDayEvent,
  isTimedEvent,
} from "@/lib/site-mock-backends/gcal/types";

type EventPopoverProps = {
  eventId: string;
};

const EventPopover: FC<EventPopoverProps> = memo(function EventPopover({
  eventId,
}) {
  const event = useEvent(eventId)!;
  const calendar = useCalendar(event.calendarId)!;
  const { closePopover, activePopover } = useGCalUI();
  const router = useRouter();
  const currentUser = useCurrentUser();
  const attendees = useEventAttendees(eventId);

  // Check if the current user is the owner of the calendar
  const isCalendarOwner = calendar.accessRole === "owner";

  const responseCounts = useMemo(() => {
    const responses = { yes: 0, no: 0, maybe: 0, awaiting: 0 };

    if (attendees && attendees.length > 0) {
      attendees.forEach((attendee) => {
        if (attendee.responseStatus === "accepted") responses.yes++;
        else if (attendee.responseStatus === "declined") responses.no++;
        else if (attendee.responseStatus === "tentative") responses.maybe++;
        else if (attendee.responseStatus === "needsAction")
          responses.awaiting++;
      });
    }

    const { yes, no, maybe, awaiting } = responses;
    const parts = [];

    if (yes > 0) parts.push(`${yes} yes`);
    if (no > 0) parts.push(`${no} no`);
    if (maybe > 0) parts.push(`${maybe} maybe`);
    if (awaiting > 0) parts.push(`${awaiting} awaiting`);

    return parts.join(", ");
  }, [attendees]);

  // Get the current user's response status from attendees
  const userAttendee = attendees.find(
    (attendee) =>
      attendee.email === currentUser.email || (attendee as any).self,
  );
  const userResponse = userAttendee?.responseStatus || "needsAction";

  const { promptForEditRecurrenceMode } = useRecurringModal();
  const { updateUserEventResponse, deleteEvent } = useGCalOperations();

  if (!event || activePopover == null) {
    return null;
  }

  const eventColor =
    event.color ?? calendar.backgroundColor ?? colorOptions.peacock.color;

  const getFormattedDateTime = () => {
    // For events with specific date and time
    if (isTimedEvent(event)) {
      const startDate = parseISO(event.start.dateTime);
      const endDate = parseISO(event.end.dateTime);

      // Check if start and end dates are on the same day
      const sameDay = isSameDay(startDate, endDate);

      if (sameDay) {
        // Format: "Wednesday, March 19⋅7:00 – 11:00pm"
        return `${formatDateTime(
          startDate,
          "EEE, MMM d, yyyy",
        )}⋅${formatDateTime(startDate, "h:mm a")} – ${formatDateTime(
          endDate,
          "h:mm a",
        )}`;
      } else {
        // Format: "March 18, 2025, 3:45pm – March 19, 2025, 3:15pm"
        return `${formatDateTime(
          startDate,
          "MMM d, yyyy, h:mm a",
        )} – ${formatDateTime(endDate, "MMM d, yyyy, h:mm a")}`;
      }
    }
    // For all-day events
    else if (isAllDayEvent(event)) {
      const startDate = parseISO(event.start.date);
      const endDate = parseISO(event.end.date);

      // Check if it's a single-day event
      const sameDay = isSameDay(startDate, endDate);

      if (sameDay) {
        // Format: "Wednesday, March 19"
        return formatDateTime(startDate, "EEE, MMM d, yyyy");
      } else {
        // Multi-day event: Format: "March 18 – 21, 2025"
        // If same month and year
        if (
          isSameMonth(startDate, endDate) &&
          startDate.year === endDate.year
        ) {
          return `${formatDateTime(startDate, "MMM d")} – ${formatDateTime(
            endDate,
            "d, yyyy",
          )}`;
        } else if (startDate.year === endDate.year) {
          // Same year, different month
          return `${formatDateTime(startDate, "MMM d")} – ${formatDateTime(
            endDate,
            "MMM d, yyyy",
          )}`;
        } else {
          // Different year
          return `${formatDateTime(
            startDate,
            "MMM d, yyyy",
          )} – ${formatDateTime(endDate, "MMM d, yyyy")}`;
        }
      }
    }
    return "";
  };

  // Get start date as DateTime for recurrence display - not used currently but kept for future use
  /* const getEventStartDateTime = (): DateTime => {
    if (event.start.dateTime) {
      return parseISO(event.start.dateTime);
    } else if (event.start.date) {
      return parseISO(event.start.date);
    }
    return DateTime.local();
  }; */

  return (
    <Popover
      className="w-[460px]"
      headerContent={
        isCalendarOwner && (
          <>
            <Button
              variant="icon"
              size="circle"
              className="text-gray-500"
              onClick={() => {
                router.push(`/eventedit/${event.id}`);
                closePopover();
              }}
              aria-label="Edit event"
            >
              <IconEdit className="h-4 w-4" />
            </Button>
            <Button
              variant="icon"
              size="circle"
              className="text-gray-500"
              onClick={async () => {
                if (event.recurrence) {
                  try {
                    const mode = await promptForEditRecurrenceMode({
                      title: "Delete recurring event",
                    });
                    deleteEvent({
                      eventId: event.id,
                      editRecurrenceMode: mode,
                    });
                    closePopover();
                  } catch {
                    // User cancelled the operation
                  }
                } else {
                  deleteEvent({ eventId: event.id });
                  closePopover();
                }
              }}
              aria-label="Delete event"
            >
              <IconTrash className="h-4 w-4" />
            </Button>
          </>
        )
      }
      content={
        <>
          {/* Header - removed the buttons from here */}
          <div className="mb-2 flex">
            <div className="mt-1.5 mr-2 flex w-8 shrink-0 justify-center">
              <div
                className="h-4 w-4 rounded-md"
                style={{
                  backgroundColor: eventColor ?? calendar.backgroundColor,
                }}
              />
            </div>
            <div className="grow">
              <h2 className="mb-1 text-xl font-medium">
                {event.summary || "(No title)"}
              </h2>
              <div className="text-sm text-gray-600">
                <div>{getFormattedDateTime()}</div>
                {event.recurrence && (
                  <div className="mt-0.5">
                    {getRecurrenceDisplayText(event.recurrence)}
                  </div>
                )}
              </div>
            </div>
          </div>

          {event.location && (
            <div className="flex">
              <div className="mr-2 flex w-8 shrink-0 justify-center text-gray-500">
                <IconLocation />
              </div>
              <div>
                <div className="text-gray-700">{event.location}</div>
              </div>
            </div>
          )}

          {event.description && (
            <div className="flex">
              <div className="mr-2 flex w-8 shrink-0 justify-center text-gray-500">
                <IconDescription />
              </div>
              <div>
                <div className="whitespace-pre-line text-gray-700">
                  {event.description}
                </div>
              </div>
            </div>
          )}

          {event.reminders &&
            event.reminders.overrides &&
            event.reminders.overrides.length > 0 && (
              <div className="flex">
                <div className="mr-2 flex w-8 shrink-0 justify-center text-gray-500">
                  <IconReminder />
                </div>
                <div>
                  <div className="text-gray-700">
                    {event.reminders.overrides.map((reminder, index) => (
                      <div key={index}>
                        {reminder.minutes
                          ? `${reminder.minutes} ${
                              reminder.minutes === 1 ? "minute" : "minutes"
                            } before${
                              reminder.method === "email" ? ", as email" : ""
                            }`
                          : reminder.method === "email"
                            ? "Email notification"
                            : "Notification"}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

          {event.attendees &&
            event.attendees.length > 0 &&
            attendees.filter((a) => !a.organizer).length > 0 && (
              <div className="flex">
                <div className="mr-2 flex w-8 shrink-0 justify-center text-gray-500">
                  <IconAttendees />
                </div>
                <div className="flex-1">
                  <div className="mb-2 text-sm text-gray-500">
                    {responseCounts}
                  </div>
                  <div className="space-y-2">
                    {attendees.map((attendee) => (
                      <div
                        key={attendee.email}
                        className="flex items-center justify-between"
                      >
                        <div className="flex items-center">
                          {attendee.avatar ? (
                            <img
                              src={attendee.avatar}
                              alt={attendee.displayName}
                              className="mr-2 h-8 w-8 rounded-full"
                            />
                          ) : (
                            <div className="mr-2 flex h-8 w-8 items-center justify-center rounded-full bg-gray-200">
                              <span className="font-medium text-gray-600">
                                {attendee.displayName!.substring(0, 1)}
                              </span>
                            </div>
                          )}
                          <div>
                            <div className="text-sm font-medium">
                              {attendee.displayName}
                              {(attendee as any).self && " (You)"}
                              {attendee.organizer && " (Organizer)"}
                            </div>
                            <div className="text-xs text-gray-500">
                              {attendee.email}
                            </div>
                          </div>
                        </div>
                        <div>
                          {attendee.responseStatus === "accepted" && (
                            <span className="text-xs text-green-500">✓</span>
                          )}
                          {attendee.responseStatus === "declined" && (
                            <span className="text-xs text-red-500">✗</span>
                          )}
                          {attendee.responseStatus === "tentative" && (
                            <span className="text-xs text-yellow-500">?</span>
                          )}
                          {attendee.responseStatus === "needsAction" && (
                            <span className="text-xs text-gray-500">?</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

          {/* Calendar info moved to the bottom */}
          <div className="flex">
            <div className="mr-2 flex w-8 shrink-0 justify-center text-gray-500">
              <IconCalendar />
            </div>
            <div>
              <div className="text-gray-700">{calendar.summary}</div>
            </div>
          </div>
        </>
      }
      footerClassName="bg-slate-100"
      footerContent={
        event.extendedProperties?.private?.["type"] !== "task" &&
        attendees.filter((a) => !a.organizer).length > 0 && (
          <div className="flex items-center justify-between">
            <div className="font-medium text-gray-700">Going?</div>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => {
                  updateUserEventResponse({
                    eventId: event.id,
                    response: "accepted",
                  });
                }}
                variant={userResponse === "accepted" ? "primary" : "outline"}
                size="sm"
                className={`rounded-full px-4 py-1 ${
                  userResponse === "accepted"
                    ? "bg-blue-500 hover:bg-blue-600"
                    : ""
                }`}
              >
                Yes
              </Button>

              <Button
                onClick={() => {
                  updateUserEventResponse({
                    eventId: event.id,
                    response: "declined",
                  });
                }}
                variant={userResponse === "declined" ? "primary" : "outline"}
                size="sm"
                className={`rounded-full px-4 py-1 ${
                  userResponse === "declined"
                    ? "bg-red-500 hover:bg-red-600"
                    : ""
                }`}
              >
                No
              </Button>

              <Button
                onClick={() => {
                  updateUserEventResponse({
                    eventId: event.id,
                    response: "tentative",
                  });
                }}
                variant={userResponse === "tentative" ? "primary" : "outline"}
                size="sm"
                className={`rounded-full px-4 py-1 ${
                  userResponse === "tentative"
                    ? "bg-yellow-500 hover:bg-yellow-600"
                    : ""
                }`}
              >
                Maybe
              </Button>
            </div>
          </div>
        )
      }
    />
  );
});

export default EventPopover;
