"use client";

import React, { memo, FC } from "react";
import { useVisibleCalendarIds } from "../../utils/calendar";
import TimeGridView from "./TimeGridView";
import {
  formatDateTime,
  parseISO,
  addDays,
} from "@/app/(gated)/sites/gcal/utils/timeGrid";
import {
  useTimedEventsByDateRange,
  useAllDayOrMultiDayEventsByDateRange,
  useActiveDate,
} from "@/lib/site-mock-backends/gcal/selectors";

const FourDaysView: FC = memo(function FourDaysView() {
  const activeDate = useActiveDate();

  // Create array of 4 days starting from current date
  const days = [];
  for (let i = 0; i < 4; i++) {
    days.push(addDays(parseISO(activeDate), i));
  }

  // Calculate date range for the 4 days view
  const startDateStr = formatDateTime(days[0]!, "yyyy-MM-dd'T'00:00:00");
  const endDateStr = formatDateTime(
    addDays(days[3]!, 1),
    "yyyy-MM-dd'T'00:00:00",
  );

  const visibleCalendarIds = useVisibleCalendarIds();

  // Get time-based events for the current 4 days
  const timedEvents = useTimedEventsByDateRange(
    visibleCalendarIds,
    startDateStr,
    endDateStr,
  );

  // Get all-day events for the date range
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

export default FourDaysView;
