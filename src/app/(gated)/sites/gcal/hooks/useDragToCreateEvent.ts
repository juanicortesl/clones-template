import { useState, useEffect, useCallback, RefObject } from "react";
import { DateTime } from "luxon";
import { colorOptions } from "../utils/color";
import {
  getTimeFromYPosition,
  formatDateTime,
} from "@/app/(gated)/sites/gcal/utils/timeGrid";
import { mockTimezone } from "@/lib/site-utils/time";

type DragToCreateEventState = {
  active: boolean;
  isDragging: boolean;
  startTime?: string;
  endTime?: string; // Using undefined instead of null
  dayIndex?: number;
  startX?: number;
  startY?: number;
};

type GhostEventRenderProps = {
  top: string;
  height: string;
  width: string;
  left: string;
  startTimeFormatted: string;
  endTimeFormatted: string;
  eventColor?: string;
  calendarColor: string;
};

type UseDragToCreateEventProps = {
  timeGridRef: RefObject<HTMLDivElement | null>;
  days: DateTime[];
  openCreateEventForm: (
    day: string,
    isAllDay: boolean,
    start?: string,
    end?: string,
  ) => void;
};

type UseDragToCreateEventReturn = {
  isDragging: boolean;
  handleMouseDown: (e: React.MouseEvent, dayIndex: number) => void;
  getGhostEventProps: () => GhostEventRenderProps | null;
};

/**
 * Custom hook for handling drag-to-create event functionality in calendar
 */
export default function useDragToCreateEvent({
  timeGridRef,
  days,
  openCreateEventForm,
}: UseDragToCreateEventProps): UseDragToCreateEventReturn {
  // State for tracking drag operation
  const [state, setState] = useState<DragToCreateEventState>({
    active: false,
    isDragging: false,
  });

  // Handler for mouse down on time grid
  const handleMouseDown = useCallback(
    (e: React.MouseEvent, dayIndex: number) => {
      if (e.button !== 0) return;

      // Only trigger if user clicked inside the time grid cell
      if (!(e.target as HTMLElement).closest(".time-grid-cell")) return;
      if (!timeGridRef.current) return;

      // Convert mouse position to time
      const gridRect = timeGridRef.current.getBoundingClientRect();
      const scrollTop = timeGridRef.current.scrollTop;
      const startHour = getTimeFromYPosition(
        e.clientY,
        gridRect.top,
        scrollTop,
      );

      // Create ISO time string using Luxon
      const day = days[dayIndex]!;
      const hoursInt = Math.floor(startHour);
      const minutesInt = Math.floor((startHour - hoursInt) * 60);

      // Create a new DateTime at the specified hour and minute of the day
      const eventStart = day.set({
        hour: hoursInt,
        minute: minutesInt,
        second: 0,
        millisecond: 0,
      });

      const isoStart = eventStart.toISO() || undefined;

      // Set initial state
      setState({
        active: true,
        isDragging: false,
        startTime: isoStart,
        endTime: isoStart,
        dayIndex,
        startX: e.clientX,
        startY: e.clientY,
      });
    },
    [days, timeGridRef],
  );

  // Effect for global mouse events
  useEffect(() => {
    // Only add listeners if drag is active
    if (!state.active) return;

    function handleMouseMove(e: MouseEvent) {
      if (!state.active || !timeGridRef.current) return;

      const { startTime, dayIndex, isDragging, startX, startY } = state;
      if (!startTime || dayIndex === undefined || !startX || !startY) return;

      const movedDist = Math.sqrt(
        Math.pow(e.clientX - startX, 2) + Math.pow(e.clientY - startY, 2),
      );

      // If user has moved at least 5px, consider it a real drag
      if (!isDragging && movedDist > 5) {
        setState((prev) => ({ ...prev, isDragging: true }));
      }

      const gridRect = timeGridRef.current.getBoundingClientRect();
      const scrollTop = timeGridRef.current.scrollTop;
      const currentHour = getTimeFromYPosition(
        e.clientY,
        gridRect.top,
        scrollTop,
      );

      const day = days[dayIndex]!;
      const hoursInt = Math.floor(currentHour);
      const minutesInt = Math.floor((currentHour - hoursInt) * 60);

      // Create a new DateTime at the specified hour and minute of the day
      const eventEnd = day.set({
        hour: hoursInt,
        minute: minutesInt,
        second: 0,
        millisecond: 0,
      });

      const isoEnd = eventEnd.toISO();

      setState((prev) => ({ ...prev, endTime: isoEnd || undefined }));
    }

    function handleMouseUp() {
      const { startTime, endTime, dayIndex, isDragging } = state;

      // Reset state
      setState({ active: false, isDragging: false });

      if (!startTime || !endTime || dayIndex === undefined) return;

      // If user never really dragged, create a 1-hour event from click
      if (!isDragging) {
        const startDateTime = DateTime.fromISO(startTime, {
          zone: mockTimezone(),
        });
        const forcedEndDateTime = startDateTime.plus({ hours: 1 });
        const forcedEndISO = forcedEndDateTime.toISO() || "";

        if (forcedEndISO) {
          openCreateEventForm(
            startTime.split("T")[0]!,
            false,
            startTime,
            forcedEndISO,
          );
        }
        return;
      }

      // If user dragged, use startTime <-> endTime
      const start = DateTime.fromISO(startTime, { zone: mockTimezone() });
      const end = DateTime.fromISO(endTime, { zone: mockTimezone() });
      const realStart = start < end ? start : end;
      let realEnd = start < end ? end : start;

      // clamp minimum 15 min
      const diffMs = realEnd.diff(realStart).as("milliseconds");
      if (diffMs < 15 * 60 * 1000) {
        realEnd = realStart.plus({ minutes: 15 });
      }

      const realStartISO = realStart.toISO() || "";
      const realEndISO = realEnd.toISO() || "";

      if (realStartISO && realEndISO) {
        openCreateEventForm(
          realStartISO.split("T")[0]!,
          false,
          realStartISO,
          realEndISO,
        );
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      // If user hits ESC, cancel drag
      if (e.key === "Escape") {
        setState({ active: false, isDragging: false });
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
  }, [state, days, timeGridRef, openCreateEventForm]);

  // Function to get props for rendering ghost event
  const getGhostEventProps = useCallback((): GhostEventRenderProps | null => {
    const { active, isDragging, startTime, endTime, dayIndex } = state;

    if (
      !active ||
      !isDragging ||
      !startTime ||
      !endTime ||
      dayIndex === undefined
    ) {
      return null;
    }

    const start = DateTime.fromISO(startTime, { zone: mockTimezone() });
    const end = DateTime.fromISO(endTime, { zone: mockTimezone() });
    const earliest = start < end ? start : end;
    const latest = start < end ? end : start;

    // clamp 15 min
    const diff = latest.diff(earliest).as("milliseconds");
    let finalLatest = latest;
    if (diff < 15 * 60000) {
      finalLatest = earliest.plus({ minutes: 15 });
    }

    const startHour = earliest.hour + earliest.minute / 60;
    const endHour = finalLatest.hour + finalLatest.minute / 60;
    const duration = endHour - startHour;

    let leftPct, widthPct;
    if (days.length === 1) {
      widthPct = 80;
      leftPct = 10;
    } else {
      const colWidth = 100 / days.length;
      widthPct = 90 / days.length;
      leftPct = dayIndex * colWidth + 5 / days.length;
    }

    return {
      top: `${Math.floor(startHour * 60) - 1}px`,
      height: `${Math.ceil(duration * 60) + 1}px`,
      width: `${widthPct}%`,
      left: `${leftPct}%`,
      startTimeFormatted: formatDateTime(earliest, "h:mm a"),
      endTimeFormatted: formatDateTime(finalLatest, "h:mm a"),
      calendarColor: colorOptions.peacock.color,
    };
  }, [state, days]);

  return {
    isDragging: state.active && state.isDragging,
    handleMouseDown,
    getGhostEventProps,
  };
}
