"use client";

import React, { memo, FC } from "react";
import DayView from "./views/DayView";
import WeekView from "./views/WeekView";
import MonthView from "./views/MonthView";
import YearView from "./views/YearView";
import FourDaysView from "./views/FourDaysView";
import ScheduleView from "./views/ScheduleView";
import { useView } from "@/lib/site-mock-backends/gcal/selectors";

const CalendarView: FC = memo(function CalendarView() {
  // Get view and activeDate from context/store
  // const { activeDate } = useGCalUI(); // Keep activeDate from UI context -- Removed, unused
  const view = useView(); // Get view from Zustand store

  return (
    <div className="h-full w-full overflow-auto rounded-[24px] bg-white">
      {view === "day" && <DayView />}
      {view === "week" && <WeekView />}
      {view === "month" && <MonthView />}
      {view === "year" && <YearView />}
      {view === "4days" && <FourDaysView />}
      {view === "schedule" && <ScheduleView />}
    </div>
  );
});

export default CalendarView;
