"use client";

import React, { memo, FC } from "react";
import { twMerge } from "tailwind-merge";

type GhostCalendarEventItemProps = {
  // Positioning (optional for all-day events)
  top?: string;
  height?: string;
  width?: string;
  left?: string;
  // Colors
  calendarColor: string;
  eventColor?: string;
  // Content
  summary?: string;
  // Time display
  startTimeFormatted?: string;
  endTimeFormatted?: string;
  // Visual options
  opacity?: number;
  zIndex?: number;
  // All-day flag
  isAllDay?: boolean;
  // Variant
  variant?: "day" | "week" | "month";
};

const GhostCalendarEventItem: FC<GhostCalendarEventItemProps> = memo(
  function GhostCalendarEventItem({
    top,
    height,
    width,
    left,
    calendarColor,
    eventColor,
    summary,
    startTimeFormatted,
    endTimeFormatted,
    opacity = 0.7,
    zIndex = 40,
    isAllDay = false,
    variant = "day",
  }) {
    const finalEventColor = eventColor || calendarColor;
    const isShortEvent = height
      ? parseInt(height.replace(/[^0-9]/g, "")) < 20
      : false;

    // MONTH VIEW
    if (variant === "month") {
      return (
        <div
          className="pointer-events-none mb-[1px] flex items-center overflow-hidden rounded-md py-[1px] pr-1 pl-[3px] text-xs leading-4 whitespace-nowrap text-white"
          style={{
            backgroundColor: finalEventColor,
            borderLeft: `4px solid ${calendarColor}`,
            opacity,
            zIndex,
          }}
        >
          <div
            className="mr-1 h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: calendarColor }}
          />
          <div className="truncate">{summary ? summary : "(No title)"}</div>
        </div>
      );
    }

    // ALL-DAY EVENTS in day/week view
    if (isAllDay) {
      return (
        <div
          className="pointer-events-none z-1 mb-1 w-full overflow-hidden rounded-md py-[2px] pr-1 pl-[3px] text-xs leading-4 whitespace-nowrap text-white"
          style={{
            backgroundColor: finalEventColor,
            borderLeft: `4px solid ${calendarColor}`,
            opacity,
            zIndex,
          }}
        >
          <div className="truncate">{summary ? summary : "(No title)"}</div>
        </div>
      );
    }

    // DAY/WEEK VIEW for time-based events
    return (
      <div
        className={twMerge(
          "pointer-events-none absolute overflow-hidden rounded-md py-1 pr-1 pl-[3px] text-xs text-white shadow-xs",
          isShortEvent ? "flex items-center" : "",
        )}
        style={{
          backgroundColor: finalEventColor,
          borderLeft: `4px solid ${calendarColor}`,
          width: width || "100%",
          height: height || "auto",
          top: top || "0",
          left: left || "0",
          opacity,
          zIndex,
        }}
      >
        {isShortEvent ? (
          // Single line layout for short events
          <div className="flex flex-row items-center">
            <div className="truncate">
              {summary ? summary : "(No title)"},{" "}
              {startTimeFormatted && endTimeFormatted
                ? `${startTimeFormatted} - ${endTimeFormatted}`
                : ""}
            </div>
          </div>
        ) : (
          // Two line layout for normal height events
          <div className="flex flex-col">
            <div className="truncate font-medium">
              {summary ? summary : "(No title)"}
            </div>
            {startTimeFormatted && (
              <div className="text-xs">
                {startTimeFormatted && endTimeFormatted
                  ? `${startTimeFormatted} - ${endTimeFormatted}`
                  : startTimeFormatted}
              </div>
            )}
          </div>
        )}
      </div>
    );
  },
);

export default GhostCalendarEventItem;
