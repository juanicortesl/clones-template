"use client";

import React, { memo, FC } from "react";
import { useVisibleCalendarIds } from "../../utils/calendar";
import TimeGridView from "./TimeGridView";
import {
  formatDateTime,
  parseISO,
  addDays,
  startOfWeek,
  endOfWeek,
} from "@/app/(gated)/sites/gcal/utils/timeGrid";
import {
  useShowWeekends,
  useTimedEventsByDateRange,
  useAllDayOrMultiDayEventsByDateRange,
  useActiveDate,
} from "@/lib/site-mock-backends/gcal/selectors";

const WeekView: FC = memo(function WeekView() {
  const showWeekends = useShowWeekends();
  const activeDate = useActiveDate();

  // Week boundaries based on activeDate instead of now
  const activeDateObj = parseISO(activeDate);
  const weekStartsOn = showWeekends ? 0 : 1; // 0 = Sunday, 1 = Monday
  const weekStart = startOfWeek(activeDateObj, weekStartsOn);
  const weekEnd = endOfWeek(activeDateObj, weekStartsOn);

  // Create array of days in this week
  const days = [];
  let currentDay = weekStart;

  // We need to make sure we loop for exactly 7 days (or 5 if hiding weekends)
  // Using a fixed number of iterations instead of date comparison
  const numberOfDays = showWeekends ? 7 : 5;

  for (let i = 0; i < numberOfDays; i++) {
    days.push(currentDay);
    currentDay = addDays(currentDay, 1);
  }

  // Get events for the current week
  const startDateStr = formatDateTime(weekStart, "yyyy-MM-dd'T'00:00:00");
  const endDateStr = formatDateTime(weekEnd, "yyyy-MM-dd'T'23:59:59");

  const visibleCalendarIds = useVisibleCalendarIds();

  // Use the selectors from selectors.ts instead of filtering manually
  const timedEvents = useTimedEventsByDateRange(
    visibleCalendarIds,
    startDateStr,
    endDateStr,
  );

  // Replace useAllDayEventsForDays with useAllDayEventsByDateRange to get continuous events
  const allDayOrMultiDayEvents = useAllDayOrMultiDayEventsByDateRange(
    visibleCalendarIds,
    startDateStr,
    endDateStr,
  );

  return (
    <TimeGridView
      days={days}
      timedEvents={timedEvents}
      allDayOrMultiDayEvents={allDayOrMultiDayEvents}
      activeDate={activeDate}
    />
  );
});

export default WeekView;
