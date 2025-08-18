"use client";

import React, { memo, FC } from "react";
import { DateTime } from "luxon";
import {
  formatDateTime,
  parseISO,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameMonth,
  isSameDay,
} from "@/app/(gated)/sites/gcal/utils/timeGrid";
import { mockNow, mockTimezone } from "@/lib/site-utils/time";
import {
  useGCalOperations,
  useActiveDate,
} from "@/lib/site-mock-backends/gcal/selectors";

const YearView: FC = memo(function YearView() {
  const activeDate = useActiveDate();
  const { setView, setActiveDate } = useGCalOperations();

  const currentDateTime = parseISO(activeDate);
  const currentYear = currentDateTime.year;
  const months = [];

  // Generate 12 months
  for (let i = 0; i < 12; i++) {
    const date = DateTime.fromObject(
      { year: currentYear, month: i + 1, day: 1 },
      { zone: mockTimezone() },
    );
    months.push(date);
  }

  return (
    <div className="h-full overflow-y-auto p-4">
      <div className="grid grid-cols-3 gap-6 md:grid-cols-4">
        {months.map((month, monthIndex) => (
          <MonthCalendar
            key={monthIndex}
            month={month}
            currentDate={currentDateTime}
            onSelectDate={(date) => {
              const formattedDate = formatDateTime(date, "yyyy-MM-dd");
              setActiveDate({ date: formattedDate });
              setView({ view: "day" });
            }}
          />
        ))}
      </div>
    </div>
  );
});

type MonthCalendarProps = {
  month: DateTime;
  currentDate: DateTime;
  onSelectDate: (date: DateTime) => void;
};

const MonthCalendar: FC<MonthCalendarProps> = memo(function MonthCalendar({
  month,
  onSelectDate,
}) {
  const today = mockNow();

  const monthStart = startOfMonth(month);
  const monthEnd = endOfMonth(month);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const weeks = [];
  let days = [];
  let day = startDate;

  // Create weeks for this month
  while (day <= endDate) {
    for (let i = 0; i < 7; i++) {
      // Store the current day in a constant to capture it for the onClick handler
      const currentDay = day;
      const dayStr = formatDateTime(day, "yyyy-MM-dd");
      const isCurrentMonth = isSameMonth(day, monthStart);
      const isToday = isSameDay(day, today);

      days.push(
        <div
          key={dayStr}
          className={`relative flex h-6 w-6 items-center justify-center text-center text-xs ${
            isCurrentMonth ? "" : "text-gray-300"
          } ${
            isToday ? "rounded-full bg-blue-600 text-white" : ""
          } cursor-pointer hover:rounded-full hover:bg-gray-100`}
          onClick={() => onSelectDate(currentDay)}
        >
          {formatDateTime(day, "d")}
        </div>,
      );

      day = addDays(day, 1);
    }

    weeks.push(
      <div key={`week-${weeks.length}`} className="flex justify-between">
        {days}
      </div>,
    );

    days = [];
  }

  return (
    <div className="p-2">
      <div className="mb-2 text-left font-medium text-gray-700">
        {formatDateTime(month, "MMMM")}
      </div>
      <div className="grid grid-rows-1 gap-1">
        {/* Day names */}
        <div className="flex justify-between">
          {["S", "M", "T", "W", "T", "F", "S"].map((day, i) => (
            <div key={i} className="w-6 text-center text-xs text-gray-500">
              {day}
            </div>
          ))}
        </div>
        {/* Calendar grid */}
        <div className="space-y-1">{weeks}</div>
      </div>
    </div>
  );
});

export default YearView;
