"use client";

import React, { memo, FC } from "react";
import { DateTime } from "luxon";
import { mockNow, mockTimezone } from "@/lib/site-utils/time";
import {
  startOfWeek,
  endOfWeek,
} from "@/app/(gated)/sites/gcal/utils/timeGrid";
import {
  useActiveDate,
  useGCalOperations,
} from "@/lib/site-mock-backends/gcal/selectors";

type MiniCalendarProps = {
  month: DateTime;
};

const MiniCalendar: FC<MiniCalendarProps> = memo(function MiniCalendar({
  month,
}) {
  const activeDate = useActiveDate();
  const { setActiveDate } = useGCalOperations();

  const activeDay = DateTime.fromISO(activeDate, { zone: mockTimezone() });
  const today = mockNow(); // Get the mocked "today" date
  const monthStart = month.startOf("month");
  const monthEnd = month.endOf("month");

  // Set week to start on Sunday (0) instead of Monday (1)
  const startDate = startOfWeek(monthStart, 0);
  const endDate = endOfWeek(monthEnd, 0);

  const dateFormat = "d";
  const days = [];
  const rows = [];

  // Create days for the mini calendar
  let day = startDate;
  let formattedDate = "";

  // Header row with day names
  const dayNames = [];
  const dayNameFormat = "EEE";

  for (let i = 0; i < 7; i++) {
    // Use first character of weekday name: S M T W T F S
    const dayName = startDate
      .plus({ days: i })
      .toFormat(dayNameFormat)
      .charAt(0);
    dayNames.push(
      <div
        key={`header-${i}`}
        className="w-6 text-center text-xs text-gray-500"
      >
        {dayName}
      </div>,
    );
  }

  // Generate the calendar grid
  while (day <= endDate) {
    for (let i = 0; i < 7; i++) {
      formattedDate = day.toFormat(dateFormat);
      const dateString = day.toFormat("yyyy-MM-dd");
      const isCurrentMonth = day.hasSame(monthStart, "month");
      const isToday = day.hasSame(today, "day");
      const isActiveDay = day.hasSame(activeDay, "day");

      // Create a day cell styled to match the real Google Calendar
      days.push(
        <button
          key={dateString}
          onClick={() => setActiveDate({ date: dateString })}
          className={`flex h-6 w-6 items-center justify-center text-center text-xs ${
            isCurrentMonth ? "" : "text-gray-300"
          } ${
            isToday
              ? "rounded-full bg-blue-600 text-white" // Strong highlight for today
              : isActiveDay
                ? "rounded-full bg-blue-100" // Light blue background for active day instead of outline
                : "hover:rounded-full hover:bg-gray-100"
          } `}
        >
          {formattedDate}
        </button>,
      );

      day = day.plus({ days: 1 });
    }

    // Create a week row with a copy of the days array
    rows.push(
      <div
        key={`row-${day.minus({ days: 7 }).toFormat("yyyy-MM-dd")}`}
        className="flex justify-between"
      >
        {[...days]} {/* Create a copy of the days array */}
      </div>,
    );

    days.length = 0;
  }

  return (
    <div className="select-none">
      <div className="mb-1 flex justify-between">{dayNames}</div>
      <div className="space-y-1">{rows}</div>
    </div>
  );
});

export default MiniCalendar;
