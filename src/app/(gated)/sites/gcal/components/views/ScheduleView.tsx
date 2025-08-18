"use client";

import React, { memo, FC } from "react";
// import { DateTime } from "luxon";
import { useGCalUI } from "../GCalUIContext";
import { useVisibleCalendarIds } from "../../utils/calendar";
import { getEventDateTimes } from "../../utils/events";
import { colorOptions } from "../../utils/color";
import {
  formatDateTime,
  parseISO,
  addDays,
  isSameDay,
  addMonths,
} from "@/app/(gated)/sites/gcal/utils/timeGrid";
import {
  useEventsByDateRange,
  useMyCalendars,
  useActiveDate,
} from "@/lib/site-mock-backends/gcal/selectors";
import { mockNow } from "@/lib/site-utils/time";
import { cn } from "@/lib/utils/classname";
import {
  isAllDayEvent,
  isTimedEvent,
} from "@/lib/site-mock-backends/gcal/types";

const ScheduleView: FC = memo(function ScheduleView() {
  const { setActivePopover, activePopover } = useGCalUI();
  const activeDate = useActiveDate();
  const startDate = activeDate;
  const endDate = formatDateTime(
    addMonths(parseISO(activeDate), 1),
    "yyyy-MM-dd'T'HH:mm:ss",
  );
  const visibleCalendarIds = useVisibleCalendarIds();
  const events = useEventsByDateRange(visibleCalendarIds, startDate, endDate);
  const calendars = useMyCalendars();

  // Group events by day
  const eventsByDay: Record<string, typeof events> = {};
  const dates: string[] = [];

  // Generate 30 days
  for (let i = 0; i < 30; i++) {
    const date = addDays(parseISO(activeDate), i);
    const dateStr = formatDateTime(date, "yyyy-MM-dd");
    dates.push(dateStr);
    eventsByDay[dateStr] = [];
  }

  // Assign events to days
  events.forEach((event) => {
    const eventDate = getEventDateTimes(event).start.toFormat("yyyy-MM-dd");
    // Only add the event if it's in our date range
    if (dates.includes(eventDate)) {
      if (!eventsByDay[eventDate]) {
        eventsByDay[eventDate] = [];
      }
      eventsByDay[eventDate]!.push(event);
    }
  });

  // Sort events within each day
  Object.keys(eventsByDay).forEach((dateStr) => {
    eventsByDay[dateStr]!.sort((a, b) => {
      // All-day events come first
      if (isAllDayEvent(a) && isTimedEvent(b)) return -1;
      if (isTimedEvent(a) && isAllDayEvent(b)) return 1;

      // Sort by start time for time-based events
      if (isTimedEvent(a) && isTimedEvent(b)) {
        return a.start.dateTime.localeCompare(b.start.dateTime);
      }

      // Sort by title for all-day events
      return a.summary.localeCompare(b.summary);
    });
  });

  const today = mockNow();

  // Handler to open event popover when an event is clicked
  const handleEventClick = (e: React.MouseEvent, eventId: string) => {
    e.stopPropagation();
    setActivePopover({
      type: "event",
      eventId,
      anchorRect: { x: e.clientX, y: e.clientY, width: 0, height: 0 },
    });
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="divide-y divide-gray-200">
        {dates
          .filter((dateStr) => eventsByDay[dateStr]!.length > 0)
          .map((dateStr) => {
            const date = parseISO(dateStr);
            const dayEvents = eventsByDay[dateStr]!;

            return (
              <div key={dateStr} className="flex py-2">
                {/* Date column - left side */}
                <div className="pl-4">
                  <div className="flex items-center">
                    <div
                      className={`mr-2 flex h-8 w-8 items-center justify-center ${
                        isSameDay(date, today)
                          ? "rounded-full bg-blue-600 text-white"
                          : "text-gray-800"
                      }`}
                    >
                      <span className="text-xl font-medium">
                        {formatDateTime(date, "d")}
                      </span>
                    </div>
                    <div className="mt-1 w-[80px] shrink-0 text-xs text-gray-500 uppercase">
                      {formatDateTime(date, "MMM, EEE")}
                    </div>
                  </div>
                </div>

                {/* Events column - right side */}
                <div className="flex-1">
                  <div>
                    {dayEvents.map((event) => {
                      const calendar = calendars[event.calendarId];
                      const eventColor =
                        event.color ||
                        calendar?.backgroundColor ||
                        colorOptions.peacock.color;

                      let timeText = "All day";
                      if (isTimedEvent(event)) {
                        timeText = `${formatDateTime(
                          parseISO(event.start.dateTime),
                          "h:mm",
                        )} – ${formatDateTime(
                          parseISO(event.end.dateTime),
                          "h:mm a",
                        )}`;
                      }

                      return (
                        <div
                          key={event.id}
                          className={cn(
                            `mr-3 flex cursor-pointer items-center rounded-full px-3 py-1.5 hover:bg-gray-100`,
                            activePopover?.type === "event" &&
                              activePopover.eventId === event.id &&
                              "shadow-lg",
                          )}
                          onClick={(e) => handleEventClick(e, event.id)}
                        >
                          <div className="mr-3 shrink-0">
                            <div
                              className="h-3 w-3 rounded-full"
                              style={{ backgroundColor: eventColor }}
                            ></div>
                          </div>
                          <div className="w-40 shrink-0 text-sm text-gray-700">
                            {timeText}
                          </div>
                          <div className="flex-1 text-sm">{event.summary}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
});

export default ScheduleView;
