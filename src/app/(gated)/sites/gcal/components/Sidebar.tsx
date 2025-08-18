"use client";

import { DateTime } from "luxon";
import React, { useEffect, useState, memo, FC } from "react";
import { useGCalUI } from "./GCalUIContext";
import MeetWithPeopleInput from "./MeetWithPeopleInput";
import MiniCalendar from "./MiniCalendar";
import { IconChevronDown } from "./icons/icon-chevron-down";
import { IconChevronLeft } from "./icons/icon-chevron-left";
import { IconChevronRight } from "./icons/icon-chevron-right";
import { IconChevronUp } from "./icons/icon-chevron-up";
import { IconMore } from "./icons/icon-more";
import { IconPlus } from "./icons/icon-plus";
import { Button } from "./ui/Button";
import { Dropdown } from "./ui/dropdown";
import { Menu } from "./ui/menu";
import { ColorGrid } from "./ui/color-grid";
import { cn } from "@/lib/utils/classname";
import { mockTimezone } from "@/lib/site-utils/time";
import {
  useActiveDate,
  useCalendar,
  useGCalOperations,
  useMyCalendars,
} from "@/lib/site-mock-backends/gcal/selectors";
import {
  addMonths,
  formatDateTime,
  parseISO,
  subMonths,
} from "@/app/(gated)/sites/gcal/utils/timeGrid";

type CalendarDropdownProps = {
  calendarId: string;
};

const CalendarDropdown: FC<CalendarDropdownProps> = memo(
  function CalendarDropdown({ calendarId }) {
    const calendar = useCalendar(calendarId)!;
    const { displayOnlyCalendar, setCalendarBackgroundColor } =
      useGCalOperations();
    const options = [
      {
        label: "Display this only",
        onClick: () => displayOnlyCalendar({ calendarId }),
      },
      {
        label: "Settings and sharing",
        onClick: () => {},
        disabled: true,
      },
    ];

    return (
      <Dropdown<HTMLButtonElement>
        renderTrigger={({ onClick, ref }) => (
          <Button
            ref={ref}
            onClick={onClick}
            variant="icon"
            size="icon"
            className="h-8 w-8 p-0"
          >
            <IconMore />
          </Button>
        )}
        renderChildren={({ onClose }) => (
          <>
            <Menu options={options} onOptionClick={onClose} />
            <ColorGrid
              className="grid-cols-6 border-t px-2 py-3"
              selectedColor={calendar.backgroundColor}
              onColorSelect={(color) => {
                setCalendarBackgroundColor({
                  calendarId,
                  color,
                });
                onClose();
              }}
            />
          </>
        )}
      />
    );
  },
);

const Sidebar: FC = memo(function Sidebar() {
  const [myCalendarsCollapsed, setMyCalendarsCollapsed] = useState(false);
  const [otherCalendarsCollapsed, setOtherCalendarsCollapsed] = useState(false);
  const activeDate = useActiveDate();
  const { openCreateEventForm } = useGCalUI();
  const [currentMonth, setCurrentMonth] = useState(
    DateTime.now().setZone(mockTimezone()),
  );

  useEffect(() => {
    setCurrentMonth(parseISO(activeDate));
  }, [activeDate]);

  const calendars = useMyCalendars();
  const { toggleCalendarVisibility } = useGCalOperations();

  const nextMonth = () => {
    setCurrentMonth((prev) => addMonths(prev, 1));
  };

  const prevMonth = () => {
    setCurrentMonth((prev) => subMonths(prev, 1));
  };

  const toggleMyCalendars = () => {
    setMyCalendarsCollapsed(!myCalendarsCollapsed);
  };

  const toggleOtherCalendars = () => {
    setOtherCalendarsCollapsed(!otherCalendarsCollapsed);
  };

  const createOptions = [
    {
      label: "Event",
      onClick: () => {
        openCreateEventForm(activeDate, false);
      },
    },
    {
      label: "Out of office",
      onClick: () => {
        openCreateEventForm(activeDate, true);
      },
      disabled: true,
    },
    {
      label: "Task",
      onClick: () => {
        openCreateEventForm(activeDate, true);
      },
      disabled: true,
    },
    {
      label: "Appointment schedule",
      onClick: () => {},
      disabled: true,
    },
  ];

  return (
    <div className={cn("flex h-full w-60 flex-col overflow-y-auto px-6 py-4")}>
      <div className="mb-6">
        <Dropdown<HTMLButtonElement>
          renderTrigger={({ onClick, ref }) => (
            <Button
              ref={ref}
              onClick={onClick}
              variant="outline"
              className="w-full justify-between shadow-xs"
            >
              <span className="flex items-center">
                <IconPlus className="mr-1" />
                Create
              </span>
              <IconChevronDown />
            </Button>
          )}
          renderChildren={({ onClose }) => (
            <Menu options={createOptions} onOptionClick={onClose} />
          )}
        />
      </div>

      <div className="mb-6">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-medium text-gray-600">
            {formatDateTime(currentMonth, "MMMM yyyy")}
          </h2>
          <div className="flex gap-1">
            <button
              onClick={prevMonth}
              className="rounded p-1 hover:bg-gray-100"
              aria-label="Previous month"
            >
              <IconChevronLeft />
            </button>
            <button
              onClick={nextMonth}
              className="rounded p-1 hover:bg-gray-100"
              aria-label="Next month"
            >
              <IconChevronRight />
            </button>
          </div>
        </div>

        <MiniCalendar month={currentMonth} />
      </div>

      <div className="mb-6">
        <div className="mb-2">
          <h2 className="text-sm font-medium text-gray-600">Meet with...</h2>
        </div>

        <MeetWithPeopleInput />
      </div>

      <div className="mb-4">
        <h2
          className="mb-2 flex cursor-pointer items-center justify-between text-sm font-medium text-gray-600"
          onClick={toggleMyCalendars}
        >
          <span>My calendars</span>
          <button className="rounded p-1 hover:bg-gray-100">
            <IconChevronUp
              className={`text-gray-500 transition-transform ${
                myCalendarsCollapsed ? "rotate-180" : ""
              }`}
            />
          </button>
        </h2>

        {!myCalendarsCollapsed && (
          <ul className="flex flex-col">
            {Object.values(calendars)
              .filter((calendar) => calendar.accessRole === "owner")
              .toSorted((a, b) => {
                if (a.primary && !b.primary) {
                  return -1;
                }
                if (!a.primary && b.primary) {
                  return 1;
                }
                return 0;
              })
              .map((calendar) => (
                <li
                  key={calendar.id}
                  className="group flex h-8 items-center justify-between gap-1 pr-1"
                >
                  <div className="flex flex-1 items-center gap-2 overflow-hidden">
                    <input
                      type="checkbox"
                      id={`calendar-${calendar.id}`}
                      checked={calendar.selected}
                      onChange={() =>
                        toggleCalendarVisibility({ calendarId: calendar.id })
                      }
                      className="h-4.5 w-4.5 shrink-0 rounded"
                      style={{ accentColor: calendar.backgroundColor }}
                    />
                    <label
                      htmlFor={`calendar-${calendar.id}`}
                      className="flex-1 cursor-pointer truncate text-sm"
                    >
                      {calendar.summary}
                    </label>
                  </div>
                  <div className="hidden shrink-0 group-hover:flex">
                    <CalendarDropdown calendarId={calendar.id} />
                  </div>
                </li>
              ))}
          </ul>
        )}
      </div>

      <div>
        <h2
          className="mb-2 flex cursor-pointer items-center justify-between text-sm font-medium text-gray-600"
          onClick={toggleOtherCalendars}
        >
          <span>Other calendars</span>
          <button className="rounded p-1 hover:bg-gray-100">
            <IconChevronUp
              className={`text-gray-500 transition-transform ${
                otherCalendarsCollapsed ? "rotate-180" : ""
              }`}
            />
          </button>
        </h2>

        {!otherCalendarsCollapsed && (
          <ul className="flex flex-col">
            {Object.values(calendars)
              .filter((calendar) => calendar.accessRole !== "owner")
              .map((calendar) => (
                <li
                  key={calendar.id}
                  className="group flex h-8 items-center justify-between gap-1 pr-1"
                >
                  <div className="flex flex-1 items-center gap-2 overflow-hidden">
                    <input
                      type="checkbox"
                      id={`calendar-${calendar.id}`}
                      checked={calendar.selected}
                      onChange={() =>
                        toggleCalendarVisibility({ calendarId: calendar.id })
                      }
                      className="h-4.5 w-4.5 shrink-0 rounded"
                      style={{ accentColor: calendar.backgroundColor }}
                    />
                    <label
                      htmlFor={`calendar-${calendar.id}`}
                      className="flex-1 cursor-pointer truncate text-sm"
                    >
                      {calendar.summary}
                    </label>
                  </div>
                  <div className="hidden shrink-0 group-hover:flex">
                    <CalendarDropdown calendarId={calendar.id} />
                  </div>
                </li>
              ))}
          </ul>
        )}
      </div>
    </div>
  );
});

export default Sidebar;
