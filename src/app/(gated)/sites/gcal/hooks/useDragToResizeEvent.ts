import { useState, useCallback, useEffect, RefObject } from "react";
import { DateTime } from "luxon";
import { getEventDateTimes } from "../utils/events";
import { colorOptions, getLighterShade } from "../utils/color";
import { CalendarEvent } from "@/lib/site-mock-backends/gcal/types";
import { getTimeFromYPosition } from "@/app/(gated)/sites/gcal/utils/timeGrid";
import { mockTimezone } from "@/lib/site-utils/time";

type ResizeState = {
  pending: boolean;
  isResizing: boolean;
  eventId?: string;
  originalStart?: DateTime;
  originalEnd?: DateTime;
  dayIndex?: number;
  startY?: number;
  newEndISO?: string;
};

type GhostResizeEventProps = {
  top: string;
  height: string;
  width: string;
  left: string;
  summary: string;
  startTimeFormatted: string;
  endTimeFormatted: string;
  calendarColor: string;
  eventColor?: string;
};

type UseDragToResizeEventProps = {
  timeGridRef: RefObject<HTMLDivElement | null>;
  days: DateTime[];
  changeEventDates: (
    eventId: string,
    newStart: string,
    newEnd: string,
    method: "drag-to-resize" | "drag-to-move" | "edit-form",
  ) => void;
  isDraggingCreate: boolean;
  isDraggingMove: boolean;
  calendars: Record<string, { backgroundColor: string; accessRole: string }>;
  timeEvents: CalendarEvent[];
};

type UseDragToResizeEventReturn = {
  handleResizeMouseDown: (event: CalendarEvent, e: React.MouseEvent) => void;
  getGhostResizeProps: () => GhostResizeEventProps | null;
  isEventBeingResized: (eventId: string) => boolean;
  isResizing: boolean;
};

/**
 * Custom hook for handling drag-to-resize event functionality in calendar
 */
export default function useDragToResizeEvent({
  timeGridRef,
  days,
  changeEventDates,
  isDraggingCreate,
  isDraggingMove,
  calendars,
  timeEvents,
}: UseDragToResizeEventProps): UseDragToResizeEventReturn {
  const [resizeState, setResizeState] = useState<ResizeState>({
    pending: false,
    isResizing: false,
  });

  // Handler for mousedown on the resize handle of an event
  const handleResizeMouseDown = useCallback(
    (event: CalendarEvent, e: React.MouseEvent) => {
      e.stopPropagation();
      if (e.button !== 0) return;

      // If user is in the middle of drag-create or drag-move, ignore
      if (isDraggingCreate || isDraggingMove) return;

      // Check if user has permission to modify this event
      const calendar = calendars[event.calendarId];
      if (!calendar || calendar.accessRole === "reader") return;

      // For safety
      if (!timeGridRef.current) return;

      const { start: startDate, end: endDate } = getEventDateTimes(event);

      // day index is whichever day the event's start is in
      const dayIndex = days.findIndex(
        (d) => d.toFormat("yyyy-MM-dd") === startDate.toFormat("yyyy-MM-dd"),
      );
      const clampedDayIndex = dayIndex === -1 ? 0 : dayIndex;

      setResizeState({
        pending: true,
        isResizing: false,
        eventId: event.id,
        originalStart: startDate,
        originalEnd: endDate,
        dayIndex: clampedDayIndex,
        startY: e.clientY,
      });
    },
    [isDraggingCreate, isDraggingMove, days, timeGridRef, calendars],
  );

  // Effect for global mouse/key events
  useEffect(() => {
    if (!resizeState.pending && !resizeState.isResizing) {
      return;
    }

    function handleMouseMove(e: MouseEvent) {
      if (!timeGridRef.current || !resizeState.eventId) return;

      const gridRect = timeGridRef.current.getBoundingClientRect();
      const scrollTop = timeGridRef.current.scrollTop;

      const {
        pending,
        isResizing,
        originalStart,
        originalEnd,
        dayIndex,
        startY,
      } = resizeState;

      if (!originalStart || !originalEnd || dayIndex === undefined) return;

      // Check if we should switch from pending -> isResizing
      if (pending && !isResizing) {
        const movedDist = Math.abs(e.clientY - (startY ?? 0));
        if (movedDist > 5) {
          setResizeState((prev) => ({
            ...prev,
            pending: false,
            isResizing: true,
          }));
        }
        return;
      }

      // If we are not truly resizing yet
      if (!isResizing) {
        return;
      }

      // Now we are isResizing for real - calculate the new end time
      const mouseHour = getTimeFromYPosition(
        e.clientY,
        gridRect.top,
        scrollTop,
      );

      // Ensure the end time is at least 15 minutes after the start time
      const startHour = originalStart.hour + originalStart.minute / 60;
      const minEndHour = startHour + 0.25; // 15 minutes minimum
      const clampedEndHour = Math.max(minEndHour, Math.min(24, mouseHour));

      const endHoursInt = Math.floor(clampedEndHour);
      const endMinutesInt = Math.floor((clampedEndHour - endHoursInt) * 60);

      const dateStr = days[dayIndex]!.toFormat("yyyy-MM-dd");
      const newEndISO = `${dateStr}T${String(endHoursInt).padStart(
        2,
        "0",
      )}:${String(endMinutesInt).padStart(2, "0")}:00`;

      // Store the new end time in state so the ghost can reflect it
      setResizeState((prev) => ({
        ...prev,
        newEndISO,
      }));
    }

    function handleMouseUp() {
      const { isResizing, eventId, originalStart, newEndISO } = resizeState;

      // Reset state
      setResizeState({
        pending: false,
        isResizing: false,
      });

      // If we never triggered a resize, do nothing
      if (!isResizing) {
        return;
      }

      // If we have a new end time and event ID, execute the resize
      if (eventId && originalStart && newEndISO) {
        const originalStartISO = originalStart.toFormat(
          "yyyy-MM-dd'T'HH:mm:ss",
        );
        changeEventDates(
          eventId,
          originalStartISO,
          newEndISO,
          "drag-to-resize",
        );
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      // If user hits ESC, cancel any resize
      if (e.key === "Escape") {
        if (resizeState.isResizing || resizeState.pending) {
          setResizeState({
            pending: false,
            isResizing: false,
          });
        }
      }
    }

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("keydown", handleKeyDown);
    document.body.style.cursor = resizeState.isResizing ? "ns-resize" : "";
    document.body.style.userSelect = "none";

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [resizeState, days, changeEventDates, timeGridRef]);

  // Function to get props for rendering ghost event during resize
  const getGhostResizeProps = useCallback((): GhostResizeEventProps | null => {
    const { isResizing, eventId, dayIndex, originalStart, newEndISO } =
      resizeState;

    if (
      !isResizing ||
      !eventId ||
      dayIndex === undefined ||
      !originalStart ||
      !newEndISO
    ) {
      return null;
    }

    const newEndDate = DateTime.fromISO(newEndISO, { zone: mockTimezone() });
    const startHour = originalStart.hour + originalStart.minute / 60;
    const endHour = newEndDate.hour + newEndDate.minute / 60;
    const duration = endHour - startHour;

    const topPx = `${Math.floor(startHour * 60) - 1}px`;
    const heightPx = `${Math.ceil(duration * 60) + 1}px`;

    let leftPct, widthPct;
    if (days.length === 1) {
      widthPct = 80;
      leftPct = 10;
    } else {
      const colWidth = 100 / days.length;
      widthPct = 90 / days.length;
      leftPct = dayIndex * colWidth + 5 / days.length;
    }

    // Find event for display
    const resizedEvent = timeEvents.find((ev) => ev.id === eventId);
    const summary = resizedEvent?.summary || "";

    const calendarColor =
      (resizedEvent && calendars[resizedEvent.calendarId]?.backgroundColor) ||
      getLighterShade(colorOptions.peacock.color, 0.35);

    // Get the event's color if it exists
    const eventColor = resizedEvent?.color ? resizedEvent?.color : undefined;

    return {
      top: topPx,
      height: heightPx,
      width: `${widthPct}%`,
      left: `${leftPct}%`,
      summary,
      startTimeFormatted: originalStart.toFormat("h:mm a"),
      endTimeFormatted: newEndDate.toFormat("h:mm a"),
      calendarColor,
      eventColor,
    };
  }, [resizeState, days, timeEvents, calendars]);

  // Check if an event is currently being resized
  const isEventBeingResized = useCallback(
    (eventId: string): boolean => {
      return resizeState.isResizing && resizeState.eventId === eventId;
    },
    [resizeState.isResizing, resizeState.eventId],
  );

  return {
    handleResizeMouseDown,
    getGhostResizeProps,
    isEventBeingResized,
    isResizing: resizeState.isResizing,
  };
}
