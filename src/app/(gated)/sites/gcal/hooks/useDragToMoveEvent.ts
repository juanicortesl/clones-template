import { useState, useCallback, useEffect, RefObject } from "react";
import { DateTime } from "luxon";
import { getEventDateTimes } from "../utils/events";
import { colorOptions, getLighterShade } from "../utils/color";
import { CalendarEvent } from "@/lib/site-mock-backends/gcal/types";
import {
  getDayIndexFromX,
  getTimeFromYPosition,
  isSameDay,
} from "@/app/(gated)/sites/gcal/utils/timeGrid";
import { mockTimezone } from "@/lib/site-utils/time";

type DragMoveState = {
  pending: boolean;
  isDragging: boolean;
  eventId?: string;
  originalStart?: DateTime;
  durationHours?: number;
  offsetHours?: number;
  dayIndex?: number;
  startX?: number;
  startY?: number;
  newStartISO?: string;
  newEndISO?: string;
};

type GhostMoveEventProps = {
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

type UseDragToMoveEventProps = {
  timeGridRef: RefObject<HTMLDivElement | null>;
  days: DateTime[];
  changeEventDates: (
    eventId: string,
    newStart: string,
    newEnd: string,
    method: "drag-to-resize" | "drag-to-move" | "edit-form",
  ) => void;
  isDraggingCreate: boolean;
  calendars: Record<string, { backgroundColor: string; accessRole: string }>;
  timeEvents: CalendarEvent[];
};

type UseDragToMoveEventReturn = {
  handleEventMouseDown: (event: CalendarEvent, e: React.MouseEvent) => void;
  getGhostMoveProps: () => GhostMoveEventProps | null;
  isEventBeingDragged: (eventId: string) => boolean;
  isDragging: boolean;
};

/**
 * Custom hook for handling drag-to-move event functionality in calendar
 */
export default function useDragToMoveEvent({
  timeGridRef,
  days,
  changeEventDates,
  isDraggingCreate,
  calendars,
  timeEvents,
}: UseDragToMoveEventProps): UseDragToMoveEventReturn {
  const [dragMoveState, setDragMoveState] = useState<DragMoveState>({
    pending: false,
    isDragging: false,
  });

  // Handler for mousedown on an existing event
  const handleEventMouseDown = useCallback(
    (event: CalendarEvent, e: React.MouseEvent) => {
      if (e.button !== 0) return;

      // If user is in the middle of drag-create, ignore
      if (isDraggingCreate) return;

      // Check if user has permission to modify this event
      const calendar = calendars[event.calendarId];
      if (!calendar || calendar.accessRole === "reader") return;

      // For safety
      if (!timeGridRef.current) return;

      const { start: startDate, end: endDate } = getEventDateTimes(event);
      const eventDurationH = endDate.diff(startDate, "hours").hours;

      // day index is whichever day the event's start is in
      const dayIndex = days.findIndex((d) => isSameDay(d, startDate));
      const clampedDayIndex = dayIndex === -1 ? 0 : dayIndex;

      setDragMoveState({
        pending: true,
        isDragging: false,
        eventId: event.id,
        originalStart: startDate,
        durationHours: eventDurationH,
        offsetHours: 0,
        dayIndex: clampedDayIndex,
        startX: e.clientX,
        startY: e.clientY,
      });

      // We do NOT set isDragging yet. We'll wait for actual mouse movement.
    },
    [isDraggingCreate, days, calendars, timeGridRef],
  );

  // Effect for global mouse/key events
  useEffect(() => {
    if (!dragMoveState.isDragging && !dragMoveState.pending) {
      return;
    }

    function handleMouseMove(e: MouseEvent) {
      if (!timeGridRef.current || !dragMoveState.eventId) return;

      const gridRect = timeGridRef.current.getBoundingClientRect();
      const scrollTop = timeGridRef.current.scrollTop;
      const gridWidth = gridRect.width - 64; // subtract left label col
      const gridLeft = gridRect.left + 64;

      const {
        pending,
        isDragging,
        originalStart,
        durationHours,
        offsetHours,
        startX,
        startY,
      } = dragMoveState;

      if (!originalStart || durationHours === undefined) return;

      // Check if we should switch from pending -> isDragging
      const movedDist = Math.sqrt(
        Math.pow(e.clientX - (startX ?? 0), 2) +
          Math.pow(e.clientY - (startY ?? 0), 2),
      );

      // If we haven't started dragging yet but moved enough, set up offset
      if (pending && !isDragging && movedDist > 5) {
        // We'll compute offset now
        const mouseHour = getTimeFromYPosition(
          e.clientY,
          gridRect.top,
          scrollTop,
        );
        const startHour = originalStart.hour + originalStart.minute / 60.0;
        const newOffset = mouseHour - startHour;

        setDragMoveState((prev) => ({
          ...prev,
          pending: false,
          isDragging: true,
          offsetHours: newOffset,
        }));
        return;
      }

      // If we are not truly dragging yet
      if (!isDragging) {
        return;
      }

      // Now we are isDragging for real
      const mouseHour = getTimeFromYPosition(
        e.clientY,
        gridRect.top,
        scrollTop,
      );
      const dayIndex = getDayIndexFromX(
        e.clientX,
        gridLeft,
        gridWidth,
        days.length,
      );

      const newStartHour = mouseHour - (offsetHours ?? 0);
      const clampedStartHour = Math.max(0, Math.min(23.75, newStartHour));

      const dateStr = days[dayIndex]!.toFormat("yyyy-MM-dd");
      const startHoursInt = Math.floor(clampedStartHour);
      const startMinutesInt = Math.floor(
        (clampedStartHour - startHoursInt) * 60,
      );

      const newStartISO = `${dateStr}T${String(startHoursInt).padStart(
        2,
        "0",
      )}:${String(startMinutesInt).padStart(2, "0")}:00`;

      const newStartDate = DateTime.fromISO(newStartISO, {
        zone: mockTimezone(),
      });
      const newEndDate = newStartDate.plus({ hours: durationHours || 0 });
      const newEndISO = newEndDate.toFormat("yyyy-MM-dd'T'HH:mm:ss");

      // We'll store these new times in the state so the ghost can reflect them
      setDragMoveState((prev) => ({
        ...prev,
        dayIndex,
        newStartISO,
        newEndISO,
      }));
    }

    function handleMouseUp() {
      const { isDragging, eventId, newStartISO, newEndISO } = dragMoveState;

      // Reset states
      setDragMoveState({
        pending: false,
        isDragging: false,
      });

      // If we never triggered a drag (pending but not isDragging), do nothing
      if (!isDragging) {
        return;
      }

      // If we have new times and event ID, execute the move
      if (eventId && newStartISO && newEndISO) {
        changeEventDates(eventId, newStartISO, newEndISO, "drag-to-move");
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      // If user hits ESC, cancel any drag
      if (e.key === "Escape") {
        if (dragMoveState.isDragging || dragMoveState.pending) {
          setDragMoveState({
            pending: false,
            isDragging: false,
          });
        }
      }
    }

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("keydown", handleKeyDown);
    document.body.style.userSelect = "none";

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.userSelect = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragMoveState, days, changeEventDates]);

  // Function to get props for rendering ghost event during move
  const getGhostMoveProps = useCallback((): GhostMoveEventProps | null => {
    const { isDragging, eventId, dayIndex, newStartISO, newEndISO } =
      dragMoveState;

    if (
      !isDragging ||
      !eventId ||
      dayIndex === undefined ||
      !newStartISO ||
      !newEndISO
    ) {
      return null;
    }

    const newStartDate = DateTime.fromISO(newStartISO, {
      zone: mockTimezone(),
    });
    const newEndDate = DateTime.fromISO(newEndISO, { zone: mockTimezone() });
    const startHour = newStartDate.hour + newStartDate.minute / 60;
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
    const draggedEvent = timeEvents.find((ev) => ev.id === eventId);
    const summary = draggedEvent?.summary || "(No title)";

    const calendarColor =
      (draggedEvent && calendars[draggedEvent.calendarId]?.backgroundColor) ||
      getLighterShade(colorOptions.peacock.color, 0.35);

    // Get the event's color if it exists
    const eventColor = draggedEvent?.color ? draggedEvent?.color : undefined;

    return {
      top: topPx,
      height: heightPx,
      width: `${widthPct}%`,
      left: `${leftPct}%`,
      summary,
      startTimeFormatted: newStartDate.toFormat("h:mm a"),
      endTimeFormatted: newEndDate.toFormat("h:mm a"),
      calendarColor,
      eventColor,
    };
  }, [dragMoveState, days, timeEvents, calendars]);

  // Add this new method to the hook
  const isEventBeingDragged = useCallback(
    (eventId: string): boolean => {
      return dragMoveState.isDragging && dragMoveState.eventId === eventId;
    },
    [dragMoveState.isDragging, dragMoveState.eventId],
  );

  return {
    handleEventMouseDown,
    getGhostMoveProps,
    isEventBeingDragged,
    isDragging: dragMoveState.isDragging,
  };
}
