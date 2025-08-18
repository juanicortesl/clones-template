"use client";

import React, { HTMLAttributes, useState } from "react";
import { twMerge } from "tailwind-merge";
import { memo, FC } from "react";
import { colorOptions } from "../utils/color";
import { useGCalUI } from "./GCalUIContext";
import {
  CalendarEvent,
  isTimedEvent,
} from "@/lib/site-mock-backends/gcal/types";
import { useCalendar } from "@/lib/site-mock-backends/gcal/selectors";
import {
  formatDateTime,
  parseISO,
} from "@/app/(gated)/sites/gcal/utils/timeGrid";

type BaseCalendarEventItemProps = {
  event: CalendarEvent;
  isAllDay?: boolean;
  showTime?: boolean;
  variant?: "day" | "week" | "month";
  width?: string;
  height?: string;
  top?: string;
  left?: string;
  /*
   * Z-index for events, used to make overlapping events appear in the correct order
   */
  zIndex?: number;
  /*
   * Indicates if this event is currently being dragged (so we can reduce its opacity)
   */
  isBeingDragged?: boolean;
  /*
   * Indicates if this event is currently being resized
   */
  isBeingResized?: boolean;
  /*
   * Callback: Notifies parent that user started dragging this event
   */
  onEventMouseDown?: (event: CalendarEvent, e: React.MouseEvent) => void;
  /*
   * Callback: Notifies parent that user started resizing this event
   */
  onResizeHandleMouseDown?: (event: CalendarEvent, e: React.MouseEvent) => void;
};

type CalendarEventItemProps = BaseCalendarEventItemProps &
  Omit<HTMLAttributes<HTMLDivElement>, keyof BaseCalendarEventItemProps>;

const CalendarEventItem: FC<CalendarEventItemProps> = memo(
  function CalendarEventItem({
    event,
    isAllDay = false,
    showTime = true,
    variant = "day",
    width,
    height,
    top,
    left,
    zIndex,
    isBeingDragged = false,
    isBeingResized = false,
    onEventMouseDown,
    onResizeHandleMouseDown,

    style,
    ...passProps
  }) {
    const calendar = useCalendar(event.calendarId);
    const { setActivePopover, activePopover } = useGCalUI();

    const handleClick = (e: React.MouseEvent) => {
      e.stopPropagation();

      // Get coordinates of the click target for proper positioning
      const rect = e.currentTarget.getBoundingClientRect();

      // Calculate the position based on the event element's bounds
      setActivePopover({
        type: "event",
        eventId: event.id,
        anchorRect: rect,
      });
    };

    const handleMouseDown = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (onEventMouseDown) {
        onEventMouseDown(event, e);
      }
    };

    const handleResizeMouseDown = (e: React.MouseEvent) => {
      e.stopPropagation();
      if (onResizeHandleMouseDown) {
        onResizeHandleMouseDown(event, e);
      }
    };

    const getEventTimeRange = () => {
      if (!showTime || !isTimedEvent(event)) {
        return null;
      }

      const startTime = parseISO(event.start.dateTime);
      const endTime = parseISO(event.end.dateTime);

      const startHours = startTime.hour;
      const endHours = endTime.hour;
      const sameAmPm =
        (startHours < 12 && endHours < 12) ||
        (startHours >= 12 && endHours >= 12);

      if (sameAmPm) {
        return `${formatDateTime(startTime, "h:mm")} - ${formatDateTime(
          endTime,
          "h:mma",
        ).toLowerCase()}`;
      } else {
        return `${formatDateTime(
          startTime,
          "h:mma",
        ).toLowerCase()} - ${formatDateTime(endTime, "h:mma").toLowerCase()}`;
      }
    };

    // Get event parameters
    const calendarColor =
      calendar?.backgroundColor || colorOptions.peacock.color;
    const eventColor = event.color || calendarColor;
    const isShortEvent = height
      ? parseInt(height.replace(/[^0-9]/g, "")) < 20
      : false;
    const isActive =
      activePopover?.type === "event" && activePopover.eventId === event.id;

    // MONTH VIEW
    if (variant === "month") {
      return (
        <div
          {...passProps}
          className={twMerge(
            "pointer-events-auto mb-[1px] flex cursor-pointer items-center overflow-hidden rounded-md py-[1px] pr-1 pl-[3px] text-xs leading-4 whitespace-nowrap text-white hover:brightness-110",
            isBeingDragged || isBeingResized ? "opacity-30" : "opacity-100",
            isActive ? "shadow-lg" : "",
          )}
          style={{
            backgroundColor: eventColor,
            borderLeft: `4px solid ${calendarColor}`,
            ...style,
          }}
          onClick={handleClick}
          onMouseDown={handleMouseDown}
        >
          <div
            className="mr-1 h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: calendarColor }}
          />
          <div className="truncate">
            {event.summary ? event.summary : "(No title)"}
          </div>
        </div>
      );
    }

    // ALL-DAY EVENTS in day/week view
    if (isAllDay) {
      return (
        <div
          {...passProps}
          className={twMerge(
            "pointer-events-auto z-1 mb-1 w-full cursor-pointer overflow-hidden rounded-md py-[2px] pr-1 pl-[3px] text-xs leading-4 whitespace-nowrap text-white hover:brightness-110",
            isBeingDragged || isBeingResized ? "opacity-30" : "opacity-100",
            isActive ? "shadow-lg" : "",
          )}
          style={{
            backgroundColor: eventColor,
            borderLeft: `4px solid ${calendarColor}`,
            ...style,
          }}
          onClick={handleClick}
          onMouseDown={handleMouseDown}
        >
          <div className="truncate">
            {event.summary ? event.summary : "(No title)"}
          </div>
        </div>
      );
    }

    // DAY/WEEK VIEW for time-based events
    return (
      <div
        {...passProps}
        className={twMerge(
          "pointer-events-auto absolute cursor-pointer overflow-hidden rounded-md py-1 pr-1 pl-[3px] text-xs text-white shadow-xs",
          isBeingDragged || isBeingResized
            ? "opacity-30"
            : "opacity-100 hover:brightness-110",
          isShortEvent ? "flex items-center" : "",
          isActive ? "shadow-lg" : "",
          "absolute",
        )}
        style={{
          backgroundColor: eventColor,
          borderLeft: `4px solid ${calendarColor}`,
          width: width || "100%",
          height: height || "auto",
          top: top || 0,
          left: left || 0,
          zIndex: zIndex || 10,
          ...style,
        }}
        onClick={handleClick}
        onMouseDown={handleMouseDown}
      >
        {/* Main event content */}
        {isShortEvent ? (
          // Single line layout for short events
          <div className="flex flex-row items-center">
            <div className="truncate">
              {event.summary ? event.summary : "(No title)"},{" "}
              {getEventTimeRange()}
            </div>
          </div>
        ) : (
          // Two line layout for normal height events
          <div className="flex flex-col">
            <div className="truncate font-medium">
              {event.summary ? event.summary : "(No title)"}
            </div>
            {getEventTimeRange() && (
              <div className="text-xs">{getEventTimeRange()}</div>
            )}
          </div>
        )}

        {/* Resize handle - only for non-all-day events */}
        {!isAllDay && onResizeHandleMouseDown && (
          <div
            className="absolute right-0 bottom-0 left-0 h-2 cursor-ns-resize bg-white/30 opacity-0"
            onMouseDown={handleResizeMouseDown}
          />
        )}
      </div>
    );
  },
);

export default CalendarEventItem;
