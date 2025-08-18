"use client";

import React, { memo, FC } from "react";
import { DateTime } from "luxon";
import { useGCalUI } from "../GCalUIContext";
import CalendarEventItem from "../CalendarEventItem";
import { useVisibleCalendarIds } from "../../utils/calendar";
import {
  useActiveDate,
  useEventsForDay,
  useShowWeekends,
} from "@/lib/site-mock-backends/gcal/selectors";
import { mockNow, mockTimezone } from "@/lib/site-utils/time";
import {
  startOfWeek,
  endOfWeek,
} from "@/app/(gated)/sites/gcal/utils/timeGrid";
import { isTimedEvent } from "@/lib/site-mock-backends/gcal/types";
import { isAllDayEvent } from "@/lib/site-mock-backends/gcal/types";
import { assertUnreachable } from "@/types/utils";
import { CalendarEvent } from "@/lib/site-mock-backends/gcal/types";

type MonthViewDayContentProps = {
  dayStr: string;
  isToday: boolean;
  isCurrentMonth: boolean;
  openCreateEventForm: (date: string, allDay: boolean) => void;
};

const MonthViewDayContent: FC<MonthViewDayContentProps> = memo(
  function MonthViewDayContent({
    dayStr,
    isToday,
    isCurrentMonth,
    openCreateEventForm,
  }) {
    const visibleCalendarIds = useVisibleCalendarIds();
    // Now we can safely use hooks at the top level of this component
    const eventsForDay = useEventsForDay(visibleCalendarIds, dayStr);

    const allDayEventsList = eventsForDay.filter(
      (event) =>
        isAllDayEvent(event) ||
        (isTimedEvent(event) &&
          parseInt(
            DateTime.fromISO(event.end.dateTime, {
              zone: mockTimezone(),
            }).toFormat("H"),
          ) -
            parseInt(
              DateTime.fromISO(event.start.dateTime!, {
                zone: mockTimezone(),
              }).toFormat("H"),
            ) >=
            10),
    );

    const timeEvents = eventsForDay.filter(isTimedEvent).filter(
      (event) =>
        parseInt(
          DateTime.fromISO(event.end.dateTime, {
            zone: mockTimezone(),
          }).toFormat("H"),
        ) -
          parseInt(
            DateTime.fromISO(event.start.dateTime!, {
              zone: mockTimezone(),
            }).toFormat("H"),
          ) <
        10,
    );

    // Sort events
    allDayEventsList.sort((a, b) => {
      const aDate = isAllDayEvent(a)
        ? a.start.date
        : isTimedEvent(a)
          ? a.start.dateTime
          : assertUnreachable();
      const bDate = isAllDayEvent(b)
        ? b.start.date
        : isTimedEvent(b)
          ? b.start.dateTime
          : assertUnreachable();
      return aDate.localeCompare(bDate);
    });

    timeEvents.sort((a, b) => {
      return a.start.dateTime.localeCompare(b.start.dateTime);
    });

    // Limit visible events and calculate "more" count
    const visibleAllDayEvents = allDayEventsList.slice(0, 2);
    const visibleTimeEvents = timeEvents.slice(
      0,
      3 - visibleAllDayEvents.length,
    );
    const moreCount =
      allDayEventsList.length +
      timeEvents.length -
      visibleAllDayEvents.length -
      visibleTimeEvents.length;

    return (
      <div
        className={`h-full overflow-hidden border-b border-l border-gray-200 p-1 ${
          isCurrentMonth ? "" : "bg-gray-50"
        }`}
        onClick={() => openCreateEventForm(dayStr, true)}
      >
        <div className="mb-1 flex items-center justify-center">
          <span
            className={`flex h-6 w-6 items-center justify-center text-xs ${
              isToday
                ? "rounded-full bg-blue-500 text-white"
                : isCurrentMonth
                  ? "text-gray-900"
                  : "text-gray-400"
            }`}
          >
            {DateTime.fromISO(dayStr, { zone: mockTimezone() }).toFormat("d")}
          </span>
        </div>

        <div className="space-y-0.5">
          {visibleAllDayEvents.map((event) => (
            <CalendarEventItem
              key={`all-day-${event.id}`}
              event={event}
              isAllDay={true}
              showTime={false}
              variant="month"
            />
          ))}

          {visibleTimeEvents.map((event) => (
            <CalendarEventItem
              key={`time-${event.id}`}
              event={event}
              showTime={true}
              variant="month"
            />
          ))}

          {moreCount > 0 && (
            <div className="pl-2 text-xs text-gray-500">{moreCount} more</div>
          )}
        </div>
      </div>
    );
  },
);

const MonthView: FC = memo(function MonthView() {
  const activeDate = useActiveDate();
  const { openCreateEventForm } = useGCalUI();
  const showWeekends = useShowWeekends();
  const now = mockNow();

  const daysOfWeek = showWeekends
    ? ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
    : ["Mon", "Tue", "Wed", "Thu", "Fri"];

  // Get days for the current month
  const monthStart = DateTime.fromISO(activeDate, {
    zone: mockTimezone(),
  }).startOf("month");
  const monthEnd = monthStart.endOf("month");

  // Use the same approach as MiniCalendar.tsx for determining week start
  const weekStartDay = showWeekends ? 0 : 1; // 0 for Sunday, 1 for Monday
  const startDate = startOfWeek(monthStart, weekStartDay);
  const endDate = endOfWeek(monthEnd, weekStartDay);

  const rows = [];
  let days = [];
  let day = startDate.startOf("day");

  // Populate header row with day names
  const dayNames = daysOfWeek.map((dayName, index) => (
    <div
      key={index}
      className="flex items-center justify-center border-l border-gray-200 px-2 pt-2 pb-1 text-center"
    >
      <span className="text-[11px] font-medium tracking-wider text-gray-600 uppercase">
        {dayName}
      </span>
    </div>
  ));

  // Create the days for the calendar
  while (day <= endDate) {
    for (let i = 0; i < (showWeekends ? 7 : 5); i++) {
      const dayStr = day.toFormat("yyyy-MM-dd");
      const isToday = day.hasSame(now, "day");
      const isCurrentMonth = day.hasSame(monthStart, "month");

      days.push(
        <MonthViewDayContent
          key={dayStr}
          dayStr={dayStr}
          isToday={isToday}
          isCurrentMonth={isCurrentMonth}
          openCreateEventForm={openCreateEventForm}
        />,
      );

      day = day.plus({ days: 1 });
    }

    rows.push(
      <div
        key={`week-${day.toFormat("yyyy-MM-dd")}`}
        className="grid flex-1 grid-cols-7"
      >
        {days}
      </div>,
    );

    days = [];
  }

  return (
    <div className="flex h-full flex-col">
      <div className="grid grid-cols-7">{dayNames}</div>
      <div className="flex flex-1 flex-col overflow-y-auto">{rows}</div>
    </div>
  );
});

export default MonthView;
