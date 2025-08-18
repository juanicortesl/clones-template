"use client";

import React, { Fragment, useEffect, useRef, memo, FC } from "react";
import { DateTime } from "luxon";
import { useGCalUI } from "../GCalUIContext";
import CalendarEventItem from "../CalendarEventItem";
import GhostCalendarEventItem from "../GhostCalendarEventItem";
import useDragToCreateEvent from "../../hooks/useDragToCreateEvent";
import useDragToMoveEvent from "../../hooks/useDragToMoveEvent";
import useDragToResizeEvent from "../../hooks/useDragToResizeEvent";
import { useRecurringModal } from "../RecurringModalContext";
import { getEventDateTimes } from "../../utils/events";
import { colorOptions } from "../../utils/color";
import {
  isSameDay,
  isBefore,
  isAfter,
} from "@/app/(gated)/sites/gcal/utils/timeGrid";
import {
  useCalendars,
  useEvents,
  useGCalOperations,
  useMeetingWith,
  useMyCalendars,
} from "@/lib/site-mock-backends/gcal/selectors";
import { mockNow, mockTimezone } from "@/lib/site-utils/time";
import {
  CalendarEvent,
  isAllDayEvent,
  isTimedEvent,
  TimedEvent,
} from "@/lib/site-mock-backends/gcal/types";
import { isNotNullish } from "@/types/utils";

/**
 * Represents an event's position info in the time grid (start hour, day index, etc.)
 */
type PositionedEvent = {
  event: CalendarEvent;
  day: string;
  dayIndex: number;
  startHour: number;
  endHour: number;
  duration: number;
  column?: number;
  maxColumns?: number;
};

/**
 * Helper: check if event spans the given day
 */
function timedEventSpansDay(event: TimedEvent, day: DateTime): boolean {
  const { start: eventStart, end: eventEnd } = getEventDateTimes(event);
  return eventStart < day.plus({ days: 1 }) && eventEnd > day;
}

/**
 * Convert a single event into possibly multiple "positioned" slices
 * if it spans multiple days
 */
function getPositionedTimedEventSlices(
  event: TimedEvent,
  days: DateTime[],
): PositionedEvent[] {
  const { start: startDateTime, end: endDateTime } = getEventDateTimes(event);

  // Which days does this event span?
  const matchedDays = days.filter((day) => timedEventSpansDay(event, day));
  if (matchedDays.length === 0) return [];

  // For each day, figure out the portion of time that belongs to that day
  return matchedDays.map((day) => {
    // Start boundary for that day
    const dayStart = day.startOf("day");
    // End boundary for that day
    const dayEnd = day.endOf("day");

    const displayStart = isSameDay(day, startDateTime)
      ? startDateTime
      : dayStart;
    const displayEnd = isSameDay(day, endDateTime) ? endDateTime : dayEnd;

    const startHour = displayStart.hour + displayStart.minute / 60.0;
    const endHour = displayEnd.hour + displayEnd.minute / 60.0;
    const duration = endHour - startHour;

    return {
      event,
      day: day.toFormat("yyyy-MM-dd"),
      dayIndex: days.findIndex((d) => isSameDay(d, day)),
      startHour,
      endHour,
      duration,
    };
  });
}

/**
 * Build a list of all events split by day slices
 */
function positionTimedEvents(
  timeEvents: TimedEvent[],
  days: DateTime[],
): PositionedEvent[] {
  const slices: PositionedEvent[] = [];
  timeEvents.forEach((evt) => {
    const splitted = getPositionedTimedEventSlices(evt, days);
    slices.push(...splitted);
  });
  return slices;
}

/**
 * Assign columns for overlapping events in the same day.
 * This function mutates the given positionedEvents array in place.
 */
function assignEventColumns(
  positionedEvents: PositionedEvent[],
  days: DateTime[],
) {
  const dayEventColumns: Record<string, PositionedEvent[]> = {};
  days.forEach((day) => {
    const key = day.toFormat("yyyy-MM-dd");
    dayEventColumns[key] = [];
  });

  positionedEvents.forEach((pe) => {
    dayEventColumns[pe.day]!.push(pe);
  });

  // For each day, sort & assign columns
  Object.keys(dayEventColumns).forEach((dateStr) => {
    const dayEvents = dayEventColumns[dateStr]!;
    // Sort by start time, then by longer duration first
    dayEvents.sort(
      (a, b) => a.startHour - b.startHour || b.duration - a.duration,
    );

    // We'll track occupancy for 15-min blocks
    const columnOccupancy: boolean[][] = Array(24 * 4)
      .fill(null)
      .map(() => []);

    dayEvents.forEach((pe) => {
      const startBlock = Math.floor(pe.startHour * 4);
      const endBlock = Math.ceil(pe.endHour * 4);

      // find first available column
      let column = 0;
      let found = false;
      while (!found) {
        found = true;
        for (let block = startBlock; block < endBlock; block++) {
          if (columnOccupancy[block]![column]) {
            found = false;
            column++;
            break;
          }
        }
      }

      // Mark occupancy
      for (let block = startBlock; block < endBlock; block++) {
        columnOccupancy[block]![column] = true;
      }

      // compute max columns in that time range
      let maxCols = 1;
      for (let block = startBlock; block < endBlock; block++) {
        maxCols = Math.max(
          maxCols,
          columnOccupancy[block]!.filter(Boolean).length,
        );
      }

      pe.column = column;
      pe.maxColumns = maxCols;
    });
  });
}

/**
 * Positions all-day events in rows to handle overlapping events efficiently
 */
function positionAllDayEvents(
  events: CalendarEvent[],
  days: DateTime[],
): {
  events: Array<{
    event: CalendarEvent;
    startIndex: number;
    endIndex: number;
    row: number;
  }>;
  totalRows: number;
} {
  // Return early if no events
  if (events.length === 0) return { events: [], totalRows: 0 };

  // Format dates to simplify comparison
  const dayStrings = days.map((day) => day.toFormat("yyyy-MM-dd"));

  // Calculate span for each event
  const positionedEvents = events.map((event) => {
    const { start: eventStart, end: eventEnd } = getEventDateTimes(event);
    const startDate = eventStart.toFormat("yyyy-MM-dd");
    // For all-day events, end date is already inclusive in our implementation
    const endDateStr = eventEnd.toFormat("yyyy-MM-dd");

    // Find the start and end indices in our days array
    const startIndex = Math.max(0, dayStrings.indexOf(startDate));
    const endIndex = Math.min(
      days.length - 1,
      endDateStr && dayStrings.indexOf(endDateStr) !== -1
        ? dayStrings.indexOf(endDateStr)
        : days.length - 1,
    );

    return {
      event,
      startIndex,
      endIndex,
      row: 0, // Will be assigned in the next step
    };
  });

  // Sort events by start date and then by duration (longer events first)
  positionedEvents.sort((a, b) => {
    if (a.startIndex !== b.startIndex) return a.startIndex - b.startIndex;
    return b.endIndex - b.startIndex - (a.endIndex - a.startIndex);
  });

  // Assign rows to avoid overlaps (greedy algorithm)
  const rows: number[] = []; // Tracks end index of last event in each row

  positionedEvents.forEach((event) => {
    // Find the first row where this event can fit
    let row = 0;
    while (row < rows.length && event.startIndex <= (rows[row] ?? -1)) {
      row++;
    }

    // If we found a row, use it; otherwise create a new row
    if (row < rows.length) {
      rows[row] = event.endIndex;
    } else {
      rows.push(event.endIndex);
    }

    event.row = row;
  });

  return {
    events: positionedEvents,
    totalRows: rows.length,
  };
}

type TimeGridViewProps = {
  days: DateTime[];
  timedEvents: TimedEvent[];
  allDayOrMultiDayEvents: CalendarEvent[];
  activeDate: string;
};

const TimeGridView: FC<TimeGridViewProps> = memo(function TimeGridView({
  days,
  timedEvents,
  allDayOrMultiDayEvents,
}) {
  const now = mockNow();
  const {
    eventFormState,
    showGhostEvent: showGhostEventLegacy,
    activePopover,
    openCreateEventForm,
  } = useGCalUI();
  const calendarsRecord = useCalendars();
  const calendars = useMyCalendars();
  const meetingWith = useMeetingWith();
  const { changeEventDates, setView, setActiveDate } = useGCalOperations();
  const hours = Array.from({ length: 24 }, (_, i) => i);

  // Time grid ref
  const timeGridRef = useRef<HTMLDivElement>(null);

  // Use the drag-to-create hook
  const {
    isDragging: isDraggingCreate,
    handleMouseDown,
    getGhostEventProps,
  } = useDragToCreateEvent({
    timeGridRef,
    days,
    openCreateEventForm,
  });

  const events = useEvents();
  const { promptForEditRecurrenceMode } = useRecurringModal();
  async function changeEventDatesWithPrompt(
    eventId: string,
    start: string,
    end: string,
    method: "drag-to-resize" | "drag-to-move" | "edit-form",
  ) {
    if (events[eventId]!.recurrence) {
      try {
        const mode = await promptForEditRecurrenceMode({
          title: "Edit recurring event",
        });
        changeEventDates({
          eventId,
          start,
          end,
          method,
          editRecurrenceMode: mode,
        });
      } catch {
        // User cancelled the operation
      }
    } else {
      changeEventDates({ eventId, start, end, method });
    }
  }

  // Use the drag-to-move hook
  const {
    handleEventMouseDown,
    getGhostMoveProps,
    isEventBeingDragged,
    isDragging: isDraggingMove,
  } = useDragToMoveEvent({
    timeGridRef,
    days,
    changeEventDates: changeEventDatesWithPrompt,
    isDraggingCreate,
    calendars,
    timeEvents: timedEvents,
  });

  // Add the drag-to-resize hook
  const { handleResizeMouseDown, getGhostResizeProps, isEventBeingResized } =
    useDragToResizeEvent({
      timeGridRef,
      days,
      changeEventDates: changeEventDatesWithPrompt,
      isDraggingCreate,
      isDraggingMove,
      calendars,
      timeEvents: timedEvents,
    });

  // rename 'ghostEvent' => 'createFormGhostEvent'
  const createFormGhostEvent = React.useMemo(() => {
    if (
      !showGhostEventLegacy ||
      activePopover?.type !== "create" ||
      eventFormState.allDay
    ) {
      return null;
    }
    const startDateTime = DateTime.fromISO(eventFormState.start, {
      zone: mockTimezone(),
    });
    const endDateTime = DateTime.fromISO(eventFormState.end, {
      zone: mockTimezone(),
    });
    const dayIndex = days.findIndex((day) => isSameDay(day, startDateTime));
    if (dayIndex === -1) return null;

    const startHour = startDateTime.hour + startDateTime.minute / 60;
    const endHour = endDateTime.hour + endDateTime.minute / 60;
    const duration = endHour - startHour;

    return {
      dayIndex,
      startHour,
      endHour,
      duration,
      summary: eventFormState.summary || "(No title)",
      calendarId: eventFormState.calendarId,
    };
  }, [showGhostEventLegacy, activePopover?.type, eventFormState, days]);

  // For all-day events, we do a separate ghost
  const allDayGhostEvent = React.useMemo(() => {
    if (
      !showGhostEventLegacy ||
      activePopover?.type !== "create" ||
      !eventFormState.allDay
    ) {
      return null;
    }
    const startDate = eventFormState.start.includes("T")
      ? eventFormState.start.split("T")[0]
      : eventFormState.start;
    const dayIndex = days.findIndex(
      (day) => day.toFormat("yyyy-MM-dd") === startDate,
    );
    if (dayIndex === -1) return null;

    return {
      dayIndex,
      summary: eventFormState.summary || "(No title)",
      calendarId: eventFormState.calendarId,
      created: "",
      creator: {
        email: "",
        self: true,
        id: "",
        displayName: "",
        primaryCalendarId: "",
      },
      updated: "",
      organizer: {
        email: "",
        self: true,
        id: "",
        displayName: "",
        primaryCalendarId: "",
      },
      status: "confirmed" as const,
      isGhost: true, // Special flag to identify this as a ghost
    };
  }, [showGhostEventLegacy, activePopover?.type, eventFormState, days]);

  /****************************************************************
   * Prepare positioned events
   ****************************************************************/
  const positionedEvents = React.useMemo(() => {
    const evts = positionTimedEvents(timedEvents, days);
    assignEventColumns(evts, days);
    return evts;
  }, [timedEvents, days]);

  // Position the all-day events
  const { events: positionedAllDayEvents, totalRows } = React.useMemo(() => {
    // If we have a ghost event for all-day creation, include it in positioning
    const eventsToPosition = [...allDayOrMultiDayEvents];

    // Add ghost event to positioning if needed
    if (allDayGhostEvent && allDayGhostEvent.dayIndex < days.length) {
      const ghostDate = days[allDayGhostEvent.dayIndex]?.toFormat("yyyy-MM-dd");
      if (ghostDate) {
        // Create a temporary ghost event object
        const ghostEventObj = {
          id: "ghost-event",
          recurringEventId: `ghost-event`,
          summary: allDayGhostEvent.summary,
          start: { date: ghostDate },
          end: { date: ghostDate },
          calendarId: allDayGhostEvent.calendarId,
          // Add any other required fields with defaults
          created: "",
          creator: {
            email: "",
            self: true,
            id: "",
            displayName: "",
            primaryCalendarId: "",
          },
          updated: "",
          organizer: {
            email: "",
            self: true,
            id: "",
            displayName: "",
            primaryCalendarId: "",
          },
          status: "confirmed" as const,
          isGhost: true, // Special flag to identify this as a ghost
        };
        eventsToPosition.push(ghostEventObj as CalendarEvent);
      }
    }

    return positionAllDayEvents(eventsToPosition, days);
  }, [allDayOrMultiDayEvents, days, allDayGhostEvent]);

  // Minimum height based on number of rows (14px per row, + 8px padding)
  const allDayRowHeight = Math.max(28, totalRows * 22 + 8);

  /*
   * Current time indicator
   */
  const showCurrentTimeIndicator = days.some((day) => isSameDay(day, now));
  const currentDayIndex = days.findIndex((day) => isSameDay(day, now));

  const currentTimeIndicatorTop = now.hour * 60 + now.minute - 1;
  useEffect(() => {
    const timeGridEl = timeGridRef.current;
    if (timeGridEl != null) {
      timeGridEl.scrollTop =
        currentTimeIndicatorTop - timeGridEl.clientHeight / 2;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex h-full flex-col">
      {/* Day headers */}
      <div className="flex border-b border-gray-200">
        <div className="w-16 shrink-0"></div>
        {days.map((day, index) => (
          <div
            key={index}
            className={`flex flex-1 ${
              days.length === 1 ? "justify-start pl-4" : "justify-center"
            } p-2`}
          >
            <div className="flex flex-col items-center">
              <div
                className={`mb-1 text-[11px] font-medium tracking-wider uppercase ${
                  isSameDay(day, now) ? "text-blue-600" : "text-gray-600"
                }`}
              >
                {day.toFormat("EEE")}
              </div>
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-full text-2xl font-medium ${
                  isSameDay(day, now)
                    ? "bg-blue-600 text-white"
                    : "text-gray-800 hover:bg-gray-100"
                } cursor-pointer`}
                onClick={() => {
                  const dateStr = day.toFormat("yyyy-MM-dd");
                  setActiveDate({ date: dateStr });
                  setView({ view: "day" });
                }}
              >
                {day.toFormat("d")}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* All-day events row */}
      <div className="border-b border-gray-200">
        <div className="flex">
          <div className="w-16 shrink-0 py-2 pr-2 text-right text-xs text-gray-500">
            All day
          </div>
          <div
            className="relative flex-1"
            style={{ minHeight: `${allDayRowHeight}px` }}
          >
            {/* Grid background - one cell per day */}
            <div className="absolute inset-0 flex">
              {days.map((day, index) => (
                <div
                  key={`grid-${index}`}
                  className={`flex-1 cursor-pointer ${
                    days.length > 1
                      ? "border-l border-gray-100 first:border-l-0"
                      : ""
                  }`}
                  onClick={() => {
                    // If user clicks in all-day area, create an all-day event
                    const dateStr = day.toFormat("yyyy-MM-dd");
                    openCreateEventForm(dateStr, true);
                  }}
                />
              ))}
            </div>

            {/* Continuous all-day events */}
            {positionedAllDayEvents.map((eventPos, idx) => {
              const { event, startIndex, endIndex, row } = eventPos;

              // Skip rendering the ghost here - we'll handle it differently
              if ((event as any).isGhost) return null;

              const colWidth = 100 / days.length;
              const left = `${startIndex * colWidth}%`;
              const width = `calc(${
                (endIndex - startIndex + 1) * colWidth
              }% - 12px)`;

              return (
                <div
                  key={`allday-${event.id}-${idx}`}
                  className="absolute"
                  style={{
                    left,
                    width,
                    top: `${row * 22 + 4}px`,
                    zIndex: 10 - row,
                  }}
                >
                  <CalendarEventItem
                    event={event}
                    isAllDay={true}
                    showTime={false}
                    variant={days.length === 1 ? "day" : "week"}
                    isBeingDragged={isEventBeingDragged(event.id)}
                    isBeingResized={isEventBeingResized(event.id)}
                  />
                </div>
              );
            })}

            {/* Ghost for all-day create - rendered using the positioned data */}
            {allDayGhostEvent &&
              positionedAllDayEvents.some((e) => (e.event as any).isGhost) &&
              (() => {
                const ghostPos = positionedAllDayEvents.find(
                  (e) => (e.event as any).isGhost,
                )!;
                const colWidth = 100 / days.length;
                const left = `${ghostPos.startIndex * colWidth}%`;
                const width = `calc(${
                  (ghostPos.endIndex - ghostPos.startIndex + 1) * colWidth
                }% - 12px)`;

                return (
                  <div
                    className="absolute"
                    style={{
                      left,
                      width,
                      top: `${ghostPos.row * 22 + 4}px`,
                      zIndex: 20,
                    }}
                  >
                    <GhostCalendarEventItem
                      calendarColor={
                        calendars[allDayGhostEvent.calendarId]
                          ?.backgroundColor || colorOptions.peacock.color
                      }
                      summary={allDayGhostEvent.summary}
                      opacity={0.7}
                      isAllDay={true}
                    />
                  </div>
                );
              })()}
          </div>
        </div>
      </div>

      {/* Time grid */}
      <div className="flex-1 overflow-y-auto" ref={timeGridRef}>
        <div className="relative">
          {/* Hour lines */}
          {hours.map((hour) => (
            <div key={hour} className="flex">
              <div
                className="w-16 shrink-0 pr-2 text-right text-xs text-gray-500"
                style={{ height: "60px", position: "relative" }}
              >
                {hour > 0 && (
                  <div
                    style={{
                      position: "absolute",
                      right: "8px",
                      top: "-7px",
                    }}
                  >
                    {hour < 12
                      ? `${hour} AM`
                      : hour === 12
                        ? "12 PM"
                        : `${hour - 12} PM`}
                  </div>
                )}
              </div>
              {days.length === 1 ? (
                <div
                  className="time-grid-cell relative h-[60px] flex-1 border-t border-gray-200"
                  onMouseDown={(e) => handleMouseDown(e, 0)}
                >
                  <div className="absolute top-[30px] right-0 left-0 border-t border-gray-100"></div>
                  <div className="absolute top-[15px] right-0 left-0 border-t border-gray-50"></div>
                  <div className="absolute top-[45px] right-0 left-0 border-t border-gray-50"></div>
                </div>
              ) : (
                <div className="flex flex-1">
                  {days.map((day, idx) => (
                    <div
                      key={idx}
                      className="time-grid-cell relative h-[60px] flex-1 border-t border-l border-gray-200 first:border-l-0"
                      onMouseDown={(e) => handleMouseDown(e, idx)}
                    >
                      <div className="absolute top-[30px] right-0 left-0 border-t border-gray-100"></div>
                      <div className="absolute top-[15px] right-0 left-0 border-t border-gray-50"></div>
                      <div className="absolute top-[45px] right-0 left-0 border-t border-gray-50"></div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Positioned events */}
          <div className="pointer-events-none absolute top-0 right-0 left-16 h-full">
            {positionedEvents.map((pe, idx) => {
              // TODO(axel): This code is fucking NASTY. We definitely need to rework it.
              // For now, some context:
              // - `gridColWidth` is the width of the grid column.
              // - `column` and `maxColumns` refer to a different concept:
              //   the number of conflicting events at the same time, which must be shown side-by-side.
              // - `attendeeEventColors` are the fake duplicated "events" that are actually the same event,
              //   but shown in different calendars because the calendar owners are attendees of the event.

              const {
                event,
                dayIndex,
                startHour,
                duration,
                column: conflictingEventColIndex = 0,
                maxColumns: conflictingEventMaxCols = 1,
              } = pe;

              const attendeeEventColors = (event.attendees ?? [])
                .map((a) => {
                  const calendarId = meetingWith.find(
                    (m) => m.email === a.email,
                  )?.primaryCalendarId;
                  if (calendarId == null) {
                    return null;
                  }
                  return calendarsRecord[calendarId]?.backgroundColor;
                })
                .filter(isNotNullish);

              const topPx = `${Math.floor(startHour * 60) - 1}px`;
              const heightPx = `${Math.ceil(duration * 60) + 1}px`;

              const gridColWidth = 100 / days.length;
              const eventWidth =
                gridColWidth /
                conflictingEventMaxCols /
                (attendeeEventColors.length + 1);
              const width =
                attendeeEventColors.length === 0
                  ? `calc(${eventWidth}% - 12px)`
                  : // When there are fake events to show, we only want to subtract 12px from the last one.
                    `${eventWidth}%`;
              const left = `${dayIndex * gridColWidth + conflictingEventColIndex * eventWidth}%`;

              return (
                <Fragment key={`${event.id}-${dayIndex}-${idx}`}>
                  <CalendarEventItem
                    event={event}
                    variant={days.length === 1 ? "day" : "week"}
                    top={topPx}
                    height={heightPx}
                    width={width}
                    left={left}
                    zIndex={conflictingEventColIndex + 1}
                    isBeingDragged={isEventBeingDragged(event.id)}
                    isBeingResized={isEventBeingResized(event.id)}
                    onEventMouseDown={handleEventMouseDown}
                    onResizeHandleMouseDown={
                      isTimedEvent(event) ? handleResizeMouseDown : undefined
                    }
                  />
                  {attendeeEventColors.map((color, i) => (
                    <CalendarEventItem
                      key={`${event.id}-${dayIndex}-${idx}-${i}`}
                      style={{
                        backgroundColor: color,
                        borderLeftColor: color,
                      }}
                      event={event}
                      variant={days.length === 1 ? "day" : "week"}
                      top={topPx}
                      height={heightPx}
                      width={
                        i < attendeeEventColors.length - 1
                          ? width
                          : `calc(${width} - 12px)`
                      }
                      left={`calc(${left} + ${(i + 1) * eventWidth}%)`}
                      zIndex={conflictingEventColIndex + 1}
                      isBeingDragged={isEventBeingDragged(event.id)}
                      isBeingResized={isEventBeingResized(event.id)}
                      onEventMouseDown={handleEventMouseDown}
                      onResizeHandleMouseDown={
                        isTimedEvent(event) ? handleResizeMouseDown : undefined
                      }
                    />
                  ))}
                </Fragment>
              );
            })}
            {/* createFormGhostEvent -> ghost for event creation via form */}
            {createFormGhostEvent && (
              <GhostCalendarEventItem
                top={`${Math.floor(createFormGhostEvent.startHour * 60) - 1}px`}
                height={`${
                  Math.ceil(createFormGhostEvent.duration * 60) + 1
                }px`}
                width={days.length === 1 ? "80%" : `${90 / days.length}%`}
                left={
                  days.length === 1
                    ? "10%"
                    : `${
                        createFormGhostEvent.dayIndex * (100 / days.length) +
                        5 / days.length
                      }%`
                }
                calendarColor={
                  calendars[createFormGhostEvent.calendarId]?.backgroundColor ||
                  colorOptions.peacock.color
                }
                summary={createFormGhostEvent.summary}
                startTimeFormatted={DateTime.fromISO(eventFormState.start, {
                  zone: mockTimezone(),
                }).toFormat("h:mm a")}
                opacity={0.7}
              />
            )}
            {/* Ghost for drag-to-create new event */}
            {(() => {
              const ghostProps = getGhostEventProps();
              if (!ghostProps) return null;

              return (
                <GhostCalendarEventItem
                  top={ghostProps.top}
                  height={ghostProps.height}
                  width={ghostProps.width}
                  left={ghostProps.left}
                  calendarColor={ghostProps.calendarColor}
                  eventColor={ghostProps.eventColor}
                  startTimeFormatted={ghostProps.startTimeFormatted}
                  endTimeFormatted={ghostProps.endTimeFormatted}
                  opacity={0.7}
                />
              );
            })()}
            {/* Ghost for moving an existing event */}
            {(() => {
              const ghostProps = getGhostMoveProps();
              if (!ghostProps) return null;

              return (
                <GhostCalendarEventItem
                  top={ghostProps.top}
                  height={ghostProps.height}
                  width={ghostProps.width}
                  left={ghostProps.left}
                  calendarColor={ghostProps.calendarColor}
                  eventColor={ghostProps.eventColor}
                  summary={ghostProps.summary}
                  startTimeFormatted={ghostProps.startTimeFormatted}
                  endTimeFormatted={ghostProps.endTimeFormatted}
                  zIndex={50}
                  opacity={1.0}
                />
              );
            })()}
            {/* Ghost for resizing an existing event */}
            {(() => {
              const ghostProps = getGhostResizeProps();
              if (!ghostProps) return null;

              return (
                <GhostCalendarEventItem
                  top={ghostProps.top}
                  height={ghostProps.height}
                  width={ghostProps.width}
                  left={ghostProps.left}
                  calendarColor={ghostProps.calendarColor}
                  eventColor={ghostProps.eventColor}
                  summary={ghostProps.summary}
                  startTimeFormatted={ghostProps.startTimeFormatted}
                  endTimeFormatted={ghostProps.endTimeFormatted}
                  zIndex={50}
                  opacity={1.0}
                />
              );
            })()}
          </div>

          {/* Current time indicator */}
          {showCurrentTimeIndicator && (
            <div className="absolute top-0 right-0 left-0 flex">
              <div className="w-16 shrink-0"></div>
              <div className="relative flex-1">
                <div
                  className="absolute z-20 border-t border-red-500"
                  style={{
                    top: currentTimeIndicatorTop,
                    left:
                      days.length === 1
                        ? "0"
                        : `${(currentDayIndex / days.length) * 100}%`,
                    width: days.length === 1 ? "100%" : `${100 / days.length}%`,
                  }}
                >
                  <div className="absolute -top-2 -left-1 h-3 w-3 rounded-full bg-red-500"></div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

export default TimeGridView;
