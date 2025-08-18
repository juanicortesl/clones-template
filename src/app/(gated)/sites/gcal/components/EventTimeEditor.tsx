"use client";

import React from "react";
import { DatePicker } from "./DatePicker";
import { TimePicker } from "./TimePicker";
import { Button } from "./ui/Button";
import { RecurrenceDropdown } from "./RecurrenceDropdown";
import {
  formatDateTime,
  parseISO,
  isSameDay,
  setHours,
  setMinutes,
  addMinutes,
  isBefore,
  isAfter,
} from "@/app/(gated)/sites/gcal/utils/timeGrid";

// Extract the all-day checkbox into its own component
type AllDayCheckboxProps = {
  isAllDay: boolean;
  id: string;
  onChange: (isAllDay: boolean) => void;
  className?: string;
};

const AllDayCheckbox: React.FC<AllDayCheckboxProps> = ({
  isAllDay,
  id,
  onChange,
  className = "",
}) => {
  return (
    <div className="flex items-center">
      <input
        id={id}
        type="checkbox"
        checked={isAllDay}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 rounded text-blue-500 focus:ring-blue-500"
      />
      <label
        htmlFor={id}
        className={`cursor-pointer pl-3 text-sm text-gray-600 ${className}`}
      >
        All day
      </label>
    </div>
  );
};

type EventTimeEditorProps = {
  formState: {
    start: string;
    end: string;
    allDay: boolean;
    recurrence?: string[];
  };
  updateEventForm: (updates: Partial<Record<string, unknown>>) => void;
  showRepeat?: boolean;
  wideView?: boolean;
};

export const EventTimeEditor: React.FC<EventTimeEditorProps> = ({
  formState,
  updateEventForm,
  showRepeat = true,
  wideView = false,
}) => {
  const handleStartTimeChange = (time: string) => {
    const [hours, minutes] = time.split(":").map(Number);
    const currentStart = parseISO(formState.start);
    const currentEnd = parseISO(formState.end);

    const durationMinutes = Math.round(
      currentEnd.diff(currentStart, "minutes").minutes,
    );

    const newStartDate = setHours(setMinutes(currentStart, minutes!), hours!);
    const newEndDate = addMinutes(newStartDate, durationMinutes);

    updateEventForm({
      start: formatDateTime(newStartDate, "yyyy-MM-dd'T'HH:mm:ss"),
      end: formatDateTime(newEndDate, "yyyy-MM-dd'T'HH:mm:ss"),
    });
  };

  const handleEndTimeChange = (time: string) => {
    const [hours, minutes] = time.split(":").map(Number);
    const startDate = parseISO(formState.start);
    const endDate = parseISO(formState.end);

    let updatedEnd = setHours(setMinutes(endDate, minutes!), hours!);

    if (updatedEnd < startDate) {
      const nextDay = endDate.plus({ days: 1 });
      updatedEnd = setHours(setMinutes(nextDay, minutes!), hours!);
    }

    updateEventForm({
      end: formatDateTime(updatedEnd, "yyyy-MM-dd'T'HH:mm:ss"),
    });
  };

  const getTimeString = (dateString: string) => {
    return formatDateTime(parseISO(dateString), "HH:mm");
  };

  const handleRecurrenceChange = (value: undefined | string[]) => {
    updateEventForm({ recurrence: value });
  };

  // Common handler for all-day toggle to avoid duplication
  const handleAllDayChange = (isAllDay: boolean) => {
    updateEventForm({
      allDay: isAllDay,
      start: isAllDay
        ? formatDateTime(parseISO(formState.start), "yyyy-MM-dd")
        : formatDateTime(parseISO(formState.start), "yyyy-MM-dd'T'HH:mm:ss"),
      end: isAllDay
        ? formatDateTime(parseISO(formState.end), "yyyy-MM-dd")
        : formatDateTime(parseISO(formState.end), "yyyy-MM-dd'T'HH:mm:ss"),
    });
  };

  return (
    <div className={`space-y-3 ${wideView ? "flex flex-col space-y-0" : ""}`}>
      {formState.allDay ? (
        <div
          className={`flex ${
            wideView ? "flex-col space-y-2" : "flex-col space-y-2"
          }`}
        >
          <div className="flex items-center space-x-2">
            <DatePicker
              value={formatDateTime(parseISO(formState.start), "yyyy-MM-dd")}
              onChange={(newDate) => {
                const start = parseISO(newDate);
                const end = parseISO(formState.end);
                if (isAfter(start, end)) {
                  // Start time cannot be after end time.
                  // In this case, set both start and end to the new date.
                  updateEventForm({
                    start: newDate,
                    end: newDate,
                  });
                } else {
                  updateEventForm({
                    start: newDate,
                  });
                }
              }}
            />

            <span className="text-gray-500">{wideView ? "to" : "-"}</span>

            <DatePicker
              value={formatDateTime(parseISO(formState.end), "yyyy-MM-dd")}
              onChange={(newDate) => {
                const start = parseISO(formState.start);
                const end = parseISO(newDate);
                if (isBefore(end, start)) {
                  // End time cannot be before start time.
                  // In this case, set the end time to the start time.
                  updateEventForm({
                    end: formState.start,
                  });
                } else {
                  updateEventForm({
                    end: newDate,
                  });
                }
              }}
            />
          </div>

          <div
            className={`flex items-center justify-start ${
              wideView ? "space-x-2" : ""
            }`}
          >
            <AllDayCheckbox
              id="all-day-checkbox"
              isAllDay={formState.allDay}
              onChange={handleAllDayChange}
              className="my-1 mr-2"
            />

            {showRepeat && wideView && (
              <RecurrenceDropdown
                value={formState.recurrence}
                onChange={handleRecurrenceChange}
                startDate={parseISO(formState.start)}
              />
            )}
          </div>
        </div>
      ) : (
        <div
          className={`flex ${
            wideView ? "flex-col space-y-2" : "flex-col space-y-2"
          }`}
        >
          <div className="flex items-center space-x-2">
            <DatePicker
              value={formatDateTime(parseISO(formState.start), "yyyy-MM-dd")}
              onChange={(newDate) => {
                const startTime = getTimeString(formState.start);
                updateEventForm({
                  start: `${newDate}T${startTime}:00`,
                });

                if (
                  formatDateTime(parseISO(formState.start), "yyyy-MM-dd") ===
                  formatDateTime(parseISO(formState.end), "yyyy-MM-dd")
                ) {
                  const endTime = getTimeString(formState.end);
                  updateEventForm({
                    end: `${newDate}T${endTime}:00`,
                  });
                }
              }}
            />

            <TimePicker
              value={getTimeString(formState.start)}
              onChange={(time) => handleStartTimeChange(time)}
              className="shrink-0"
            />

            <span className="text-gray-500">{wideView ? "to" : "-"}</span>

            <TimePicker
              value={getTimeString(formState.end)}
              onChange={(time) => handleEndTimeChange(time)}
              startTime={
                isSameDay(parseISO(formState.start), parseISO(formState.end))
                  ? getTimeString(formState.start)
                  : undefined
              }
              className="shrink-0"
            />

            {(wideView ||
              !isSameDay(
                parseISO(formState.start),
                parseISO(formState.end),
              )) && (
              <DatePicker
                value={formatDateTime(parseISO(formState.end), "yyyy-MM-dd")}
                onChange={(newDate) => {
                  const endTime = getTimeString(formState.end);
                  updateEventForm({
                    end: `${newDate}T${endTime}:00`,
                  });
                }}
              />
            )}

            {wideView && (
              <Button
                variant="ghost"
                size="sm"
                className="rounded-full px-3 text-sm text-blue-600"
              >
                Time zone
              </Button>
            )}
          </div>

          <div className={`flex items-center justify-start space-x-2`}>
            <AllDayCheckbox
              id="all-day-checkbox-time-view"
              isAllDay={formState.allDay}
              onChange={handleAllDayChange}
              className="mr-2 pl-2"
            />

            {!wideView && (
              <Button
                variant="ghost"
                size="sm"
                className="ml-2 rounded-full px-3 text-sm text-blue-600"
              >
                Time zone
              </Button>
            )}

            {showRepeat && wideView && (
              <RecurrenceDropdown
                value={formState.recurrence}
                onChange={handleRecurrenceChange}
                startDate={parseISO(formState.start)}
              />
            )}
          </div>
        </div>
      )}

      {showRepeat && !wideView && (
        <div className="flex items-center pt-1">
          <RecurrenceDropdown
            value={formState.recurrence}
            onChange={handleRecurrenceChange}
            startDate={parseISO(formState.start)}
          />
        </div>
      )}
    </div>
  );
};
