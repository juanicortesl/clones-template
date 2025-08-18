"use client";

import React, { useState, useRef, useEffect } from "react";
import { DateTime } from "luxon";
import { Dropdown } from "./ui/dropdown";
import {
  formatDateTime,
  addMinutes,
  isValid,
  parseISO,
  parseWithFormat,
} from "@/app/(gated)/sites/gcal/utils/timeGrid";
import { mockTimezone } from "@/lib/site-utils/time";

// Utility to parse user-typed time input
function parseUserInput(input: string): DateTime | null {
  const trimmed = input.trim().toLowerCase();
  if (!trimmed) return null;

  const today = DateTime.now().setZone(mockTimezone()).startOf("day");

  // Handle special cases first
  if (trimmed === "noon") {
    return today.set({ hour: 12 });
  }

  if (trimmed === "midnight") {
    return today; // Already set to midnight
  }

  // Handle am/pm suffixes
  const ampmMatch = trimmed.match(/^(.+?)\s*(a|am|p|pm)$/i);
  if (ampmMatch) {
    const [, timeStr, ampmStr] = ampmMatch;
    const isPm = ampmStr!.toLowerCase().startsWith("p");

    // Try to parse hour and minute
    const timeMatch = timeStr!.match(/^(\d{1,2})(?::(\d{1,2}))?$/);
    if (timeMatch) {
      const [, hourStr, minuteStr] = timeMatch;
      const hour = parseInt(hourStr!, 10);
      const minute = minuteStr ? parseInt(minuteStr, 10) : 0;

      if (hour >= 0 && hour <= 12 && minute >= 0 && minute < 60) {
        // Adjust for PM and handle 12 AM/PM correctly
        const adjustedHour = isPm
          ? hour === 12
            ? 12
            : hour + 12
          : hour === 12
            ? 0
            : hour;

        return today.set({ hour: adjustedHour, minute });
      }
    }
  }

  // Handle hour:minute without am/pm, assuming defaults based on hour
  const timeMatch = trimmed.match(/^(\d{1,2})(?::(\d{1,2}))?$/);
  if (timeMatch) {
    const [, hourStr, minuteStr] = timeMatch;
    const hour = parseInt(hourStr!, 10);
    const minute = minuteStr ? parseInt(minuteStr, 10) : 0;

    if (hour >= 0 && hour < 24 && minute >= 0 && minute < 60) {
      // Apply business hours assumptions for times without am/pm
      let adjustedHour = hour;

      // If hour is 1-6, assume PM
      if (hour >= 1 && hour < 7) {
        adjustedHour = hour + 12;
      }
      // If hour is 12, assume PM (noon)
      else if (hour === 12) {
        adjustedHour = 12;
      }
      // 7-11 stays as AM (no adjustment needed)
      // 0 stays as midnight (no adjustment needed)
      // 13-23 stays as 24h format (no adjustment needed)

      return today.set({ hour: adjustedHour, minute });
    }
  }

  // Try to parse standard formats
  const formats = [
    "h:mm a", // 3:30 pm
    "h:mma", // 3:30pm
    "h a", // 3 pm
    "ha", // 3pm
    "H:mm", // 15:30 (24-hour)
    "HH:mm", // 15:30 (24-hour, padded)
  ];

  for (const fmt of formats) {
    try {
      const parsedDate = parseWithFormat(trimmed, fmt);
      if (isValid(parsedDate)) {
        return parsedDate;
      }
    } catch {
      // Continue to next format if this one fails
      continue;
    }
  }

  return null;
}

// Format time string (ISO) to display format
function formatTime(isoTime: string, use12Hour: boolean = true): string {
  if (!isoTime) return "";

  // Parse ISO time string to DateTime object
  const date = parseISO(`2000-01-01T${isoTime}`);

  if (!isValid(date)) return "";

  // Format based on 12-hour or 24-hour preference
  return use12Hour
    ? formatDateTime(date, "h:mm a")
    : formatDateTime(date, "HH:mm");
}

// Generate time options for the dropdown
function generateTimeOptions(
  startTime: string | null = null,
  use12Hour: boolean = true,
): Array<{ value: string; label: string }> {
  const options: Array<{ value: string; label: string }> = [];

  if (startTime) {
    // EndTime picker mode (with startTime provided)
    const start = parseISO(`2000-01-01T${startTime}`);
    let current = start;

    // 15-minute intervals for the first hour
    for (let i = 0; i < 4; i++) {
      current = addMinutes(current, 15);
      const timeValue = formatDateTime(current, "HH:mm");
      const timeLabel = use12Hour
        ? formatDateTime(current, "h:mm a")
        : formatDateTime(current, "HH:mm");

      // Calculate duration in minutes or hours
      const duration = current.diff(start, "minutes").minutes;
      let durationStr;

      if (duration < 60) {
        durationStr = `${Math.round(duration)} mins`;
      } else {
        const durationHours = duration / 60;
        durationStr = durationHours.toFixed(1) + " hrs";
      }

      options.push({
        value: timeValue,
        label: `${timeLabel} (${durationStr})`,
      });
    }

    // 30-minute intervals after the first hour
    while (current.diff(start, "hours").hours < 23.5) {
      current = addMinutes(current, 30);
      const timeValue = formatDateTime(current, "HH:mm");
      const timeLabel = use12Hour
        ? formatDateTime(current, "h:mm a")
        : formatDateTime(current, "HH:mm");

      // Calculate duration in minutes or hours
      const duration = current.diff(start, "minutes").minutes;
      let durationStr;

      if (duration < 60) {
        durationStr = `${Math.round(duration)} mins`;
      } else {
        const durationHours = duration / 60;
        durationStr = durationHours.toFixed(1) + " hrs";
      }

      options.push({
        value: timeValue,
        label: `${timeLabel} (${durationStr})`,
      });
    }
  } else {
    // Standard time picker mode (no startTime)
    const midnight = DateTime.now().setZone(mockTimezone()).startOf("day");

    // 15-minute intervals from 12:00 AM to 11:45 PM
    for (let i = 0; i < 24 * 4; i++) {
      const current = addMinutes(midnight, i * 15);
      const timeValue = formatDateTime(current, "HH:mm");
      const timeLabel = use12Hour
        ? formatDateTime(current, "h:mm a")
        : formatDateTime(current, "HH:mm");
      options.push({
        value: timeValue,
        label: timeLabel,
      });
    }
  }

  return options;
}

// TimeList component for the dropdown
const TimeList: React.FC<{
  options: Array<{ value: string; label: string }>;
  highlightedIndex: number;
  onSelect: (value: string) => void;
}> = ({ options, highlightedIndex, onSelect }) => {
  const listRef = useRef<HTMLDivElement>(null);
  const highlightedRef = useRef<HTMLButtonElement>(null);

  // Scroll highlighted option into view
  useEffect(() => {
    if (highlightedRef.current && listRef.current) {
      highlightedRef.current.scrollIntoView({
        behavior: "auto",
        block: "nearest",
      });
    }
  }, [highlightedIndex]);

  return (
    <div ref={listRef} className="max-h-60 overflow-y-auto py-1">
      {options.map((option, index) => (
        <button
          key={option.value}
          ref={index === highlightedIndex ? highlightedRef : null}
          onClick={() => onSelect(option.value)}
          className={`w-full px-3 py-1 text-left text-sm ${
            index === highlightedIndex ? "bg-blue-100" : "hover:bg-gray-100"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
};

// Main TimePicker component
type TimePickerProps = {
  value: string; // 24-hour format, e.g., "13:30"
  onChange: (time: string) => void;
  startTime?: string; // Optional start time for range selection
  use12Hour?: boolean; // Whether to use 12-hour format (default: true)
  className?: string;
};

export const TimePicker: React.FC<TimePickerProps> = ({
  value,
  onChange,
  startTime = null,
  use12Hour = true,
  className = "",
}) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const textWidthRef = useRef<HTMLSpanElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [typedTime, setTypedTime] = useState<DateTime | null>(null);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [inputWidth, setInputWidth] = useState<string>("80px"); // Default width

  // Generate time options for dropdown
  const timeOptions = generateTimeOptions(startTime, use12Hour);

  // Format the selected time for display
  const formattedTime = formatTime(value, use12Hour);

  // Calculate and set input width based on text content
  const updateInputWidth = () => {
    if (textWidthRef.current) {
      // Add padding to ensure text fits comfortably
      const width = Math.max(textWidthRef.current.offsetWidth + 24, 60);
      setInputWidth(`${width}px`);
    }
  };

  const findClosestTimeOption = (timeValue: string): number => {
    if (!timeValue) return 0;

    // Look for exact match first
    const exactMatch = timeOptions.findIndex(
      (option) => option.value === timeValue,
    );
    if (exactMatch !== -1) return exactMatch;

    // Find closest time if no exact match
    let closest = 0;
    let minDiff = Infinity;

    const [hours, minutes] = timeValue!.split(":");
    const valueMinutes = parseInt(hours!, 10) * 60 + parseInt(minutes!, 10);

    timeOptions.forEach((option, index) => {
      const [h, m] = option.value.split(":");
      const optionMinutes = parseInt(h!, 10) * 60 + parseInt(m!, 10);

      const diff = Math.abs(valueMinutes - optionMinutes);
      if (diff < minDiff) {
        minDiff = diff;
        closest = index;
      }
    });

    return closest;
  };

  // When dropdown opens, set the highlighted index to match current value
  const handleOpen = () => {
    setIsOpen(true);
    setHighlightedIndex(findClosestTimeOption(value));
  };

  // --- Event Handlers ---

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);

    const parsed = parseUserInput(val);
    if (parsed) {
      setTypedTime(parsed);
      setHighlightedIndex(
        findClosestTimeOption(formatDateTime(parsed, "HH:mm")),
      );
    }
  };

  // On blur, commit typed time (if valid) and close
  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (wrapperRef.current?.contains(e.relatedTarget as Node)) return; // If still inside dropdown, don't close

    setTimeout(() => {
      if (typedTime) {
        const timeStr = formatDateTime(typedTime, "HH:mm");
        onChange(timeStr);
      }
      setIsEditing(false);
      setIsOpen(false);
      // Update width after state has been updated
      setTimeout(updateInputWidth, 0);
    }, 100);
  };

  // On keydown: Enter commits, Escape cancels, Arrow keys navigate dropdown
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();

      if (typedTime) {
        // Prioritize the user's typed time if valid
        onChange(formatDateTime(typedTime, "HH:mm"));
      } else if (highlightedIndex >= 0) {
        // Fall back to highlighted option only if no valid typed time
        onChange(timeOptions[highlightedIndex]!.value);
      }

      setIsEditing(false);
      setIsOpen(false);
    } else if (e.key === "Escape") {
      setIsEditing(false);
      setIsOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev < timeOptions.length - 1 ? prev + 1 : prev,
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : 0));
    }
  };

  // Click outside -> close
  useEffect(() => {
    const handleClickOutside = (ev: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(ev.target as Node)
      ) {
        setIsOpen(false);
        setIsEditing(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // When editing starts, focus input
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  // If parent value changes behind the scenes, reset if not editing
  useEffect(() => {
    if (!isEditing) {
      setInputValue("");
      setTypedTime(null);
    }
  }, [value, isEditing]);

  // Handle time selection from dropdown
  const handleTimeSelect = (timeValue: string) => {
    onChange(timeValue);
    setIsOpen(false);
    setIsEditing(false);
  };

  // Update width when formattedTime changes, but not during editing
  useEffect(() => {
    if (!isEditing) {
      updateInputWidth();
    }
  }, [formattedTime, isEditing]);

  // When component mounts, calculate initial width
  useEffect(() => {
    updateInputWidth();
  }, []);

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      {/* Hidden span to measure text width */}
      <span
        ref={textWidthRef}
        className="-left-9999px pointer-events-none absolute text-sm whitespace-nowrap opacity-0"
        aria-hidden="true"
      >
        {formattedTime || "Enter time"}
      </span>

      <Dropdown
        open={isOpen}
        portalRef={wrapperRef}
        triggerRef={inputRef}
        renderTrigger={() => (
          <input
            ref={inputRef}
            type="text"
            readOnly={!isEditing}
            value={isEditing ? inputValue : formattedTime}
            onChange={handleInputChange}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            onClick={(e) => {
              if (!isEditing) {
                // Load the displayed time into the text box and select it
                setInputValue(formattedTime);
                e.currentTarget.select();
              }
              setIsEditing(true);
              handleOpen(); // Use the new handler instead of directly setting isOpen
            }}
            placeholder="Enter time (e.g. 3:30pm)"
            className={`w-full rounded border-y-[3px] border-transparent ${
              isEditing ? "bg-slate-200/70" : "bg-slate-200/70"
            } px-3 py-1.5 hover:bg-slate-200 focus:border-b-blue-600 focus:outline-hidden`}
            style={{
              width: inputWidth,
            }}
          />
        )}
        renderChildren={() => (
          <TimeList
            options={timeOptions}
            highlightedIndex={highlightedIndex}
            onSelect={handleTimeSelect}
          />
        )}
      />
    </div>
  );
};
