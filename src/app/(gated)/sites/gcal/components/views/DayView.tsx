"use client";

import React, { memo, FC } from "react";
import { useVisibleCalendarIds } from "../../utils/calendar";
import TimeGridView from "./TimeGridView";
import { parseISO } from "@/app/(gated)/sites/gcal/utils/timeGrid";
import {
  useAllDayOrMultiDayEventsByDateRange,
  useTimedEventsByDateRange,
  useActiveDate,
} from "@/lib/site-mock-backends/gcal/selectors";

const DayView: FC = memo(function DayView() {
  const activeDate = useActiveDate();

  const visibleCalendarIds = useVisibleCalendarIds();

  // Create date range for the single day
  const startDateStr = `${activeDate}T00:00:00`;
  const endDateStr = `${activeDate}T23:59:59`;

  // Get all-day events using the date range selector
  const allDayOrMultiDayEvents = useAllDayOrMultiDayEventsByDateRange(
    visibleCalendarIds,
    startDateStr,
    endDateStr,
  );

  // Use the selector utility to get time events directly
  const timedEvents = useTimedEventsByDateRange(
    visibleCalendarIds,
    startDateStr,
    endDateStr,
  );

  // Create a single-day array for the TimeGridView component
  const days = [parseISO(activeDate)];

  return (
    <TimeGridView
      days={days}
      timedEvents={timedEvents}
      allDayOrMultiDayEvents={allDayOrMultiDayEvents}
      activeDate={activeDate}
    />
  );
});

export default DayView;
