"use client";

import React, { useState, useRef, useEffect } from "react";
import { DateTime } from "luxon";
import { Dropdown } from "./ui/dropdown";
import {
  parseISO,
  isValid,
  isSameDay,
  isSameMonth,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMonths,
  subMonths,
  parseWithFormat,
  formatDateTime,
} from "@/app/(gated)/sites/gcal/utils/timeGrid";
import { mockNow } from "@/lib/site-utils/time";

function parseUserInput(input: string, today: DateTime): DateTime | null {
  const originalTrimmedInput = input.trim();
  if (!originalTrimmedInput) {
    return null;
  }

  // Remove ordinal suffixes (st, nd, rd, th)
  const cleanedInputBase = originalTrimmedInput.replace(
    /(\d+)(st|nd|rd|th)/gi,
    "$1",
  );

  const allFormatsInOrder = [
    // Most specific and common (Year, Month, Day)
    "MM/dd/yyyy",
    "M/d/yyyy",
    "MMMM d, yyyy",
    "MM/dd/yy",
    "M/d/yy", // Luxon handles 'yy' (e.g., 34) by defaulting to 2034
    "MMM. d, yyyy", // For "Jan. 2, 2034"
    "yyyy-MM-dd",
    "MM-dd-yyyy",
    "M-d-yyyy",
    "MM-dd-yy",
    "M-d-yy",
    "d MMMM yyyy",
    "MM.dd.yyyy",
    "M.d.yyyy",

    // Month and Day (Year defaults to today.year)
    "MM/dd",
    "M/d",
    "MMMM d",
    "MMM. d", // For "Jan. 2"
    "MM-dd",
    "M-d",
    "d MMMM",
    "MM.dd",
    "M.d",

    // Month and Year (Day defaults to 1st)
    "MM/yyyy",
    "M/yyyy",
    "MMMM yyyy",
    "MMM. yyyy", // For "Jan. 2034"
    "MM-yyyy",
    "M-yyyy",
    "yyyy-MM", // For "2034-01"
    "MM.yyyy",
    "M.yyyy",

    // Month Only (Day defaults to 1st, Year defaults to today.year)
    "MMMM", // For "January"
    "MMM.", // For "Jan."
    "LL", // For "01".."12" (numeric month, padded)
    "L", // For "1".."12" (numeric month, not padded)
  ];

  const words = cleanedInputBase.split(/\s+/);

  for (let i = 0; i < words.length; i++) {
    const candidateSubArray = words.slice(i);
    const candidateInput = candidateSubArray.join(" ").trim();

    if (!candidateInput) {
      continue;
    }

    for (const fmt of allFormatsInOrder) {
      // parseWithFormat from timeGrid already sets the zone.
      // We pass locale: 'en-US' for robust parsing of month names (e.g., "January", "Jan.").
      const dt = parseWithFormat(candidateInput, fmt, { locale: "en-US" });

      if (isValid(dt)) {
        let finalDate = dt;
        // If the format string did not include a year token (y or Y),
        // Luxon's fromFormat defaults to the *actual current system year*.
        // We need to override this to use `today.year` if the input itself
        // didn't provide a year (implied if the matched format `fmt` has no year token).
        if (!/[yY]/.test(fmt)) {
          finalDate = finalDate.set({ year: today.year });
        }

        // Re-validate after potential year change.
        // This is important for cases like parsing "Feb 29" when `today.year` is not a leap year.
        // If setting the year makes the date invalid (e.g., Feb 29 in a non-leap year),
        // `isValid(finalDate)` will be false, and we'll continue to try other formats.
        if (isValid(finalDate)) {
          return finalDate;
        }
      }
    }
  }

  return null;
}

const MiniCalendarGrid: React.FC<{
  month: DateTime;
  selectedDate: DateTime;
  today: DateTime;
  onSelect: (dateStr: string) => void;
}> = ({ month, selectedDate, today, onSelect }) => {
  const monthStart = startOfMonth(month);
  const monthEnd = endOfMonth(month);
  const startDate = startOfWeek(monthStart, 0);
  const endDate = endOfWeek(monthEnd, 0);

  // Days-of-week header (S M T W T F S)
  const headers = Array.from({ length: 7 }, (_, i) => {
    const label = formatDateTime(addDays(startDate, i), "EEE")[0]; // first letter
    return (
      <div key={i} className="w-6 text-center text-xs text-gray-500">
        {label}
      </div>
    );
  });

  // Fill rows with day cells
  const rows: React.ReactNode[] = [];
  let day = startDate;

  while (day <= endDate) {
    const daysInRow: React.ReactNode[] = [];

    for (let i = 0; i < 7; i++) {
      const dateStr = formatDateTime(day, "yyyy-MM-dd");
      const isCurrentMonth = isSameMonth(day, monthStart);
      const isToday = isSameDay(day, today);
      const isSelected = isSameDay(day, selectedDate);

      daysInRow.push(
        <button
          key={dateStr}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(dateStr);
          }}
          className={[
            "flex h-6 w-6 items-center justify-center text-xs",
            isCurrentMonth ? "" : "text-gray-300",
            isToday
              ? "rounded-full bg-blue-600 text-white"
              : isSelected
                ? "rounded-full bg-blue-100"
                : "hover:rounded-full hover:bg-gray-100",
          ].join(" ")}
        >
          {formatDateTime(day, "d")}
        </button>,
      );

      day = addDays(day, 1);
    }

    rows.push(
      <div
        key={formatDateTime(addDays(day, -7), "yyyy-MM-dd")}
        className="flex justify-between"
      >
        {daysInRow}
      </div>,
    );
  }

  return (
    <div className="select-none">
      <div className="mb-1 flex justify-between">{headers}</div>
      <div className="space-y-1">{rows}</div>
    </div>
  );
};

type DatePickerProps = {
  value: string; // ISO string, e.g. "2025-03-03"
  onChange: (date: string) => void;
  className?: string;
};

export const DatePicker: React.FC<DatePickerProps> = ({
  value,
  onChange,
  className = "",
}) => {
  const today = mockNow();
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const textWidthRef = useRef<HTMLSpanElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [typedDate, setTypedDate] = useState<DateTime | null>(() =>
    parseISO(value),
  );
  const [month, setMonth] = useState(() => startOfMonth(parseISO(value)));
  const [inputWidth, setInputWidth] = useState<string>("200px"); // Default width in px

  // The "committed" date from parent
  const selectedDate = parseISO(value);

  // Display string for the committed date (when not editing)
  const formattedDate = (() => {
    if (!isValid(selectedDate)) return "";
    const sameYear = selectedDate.year === today.year;
    return sameYear
      ? formatDateTime(selectedDate, "EEEE, MMMM d")
      : formatDateTime(selectedDate, "EEEE, MMMM d, yyyy");
  })();

  // Calculate and set input width based on text content
  const updateInputWidth = () => {
    if (textWidthRef.current) {
      // Add padding to ensure text fits comfortably
      const width = Math.max(textWidthRef.current.offsetWidth + 24, 80);
      setInputWidth(`${width}px`);
    }
  };

  // --- Event Handlers ---

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setInputValue(val);

    const parsed = parseUserInput(val, today);
    if (parsed != null) {
      setTypedDate(parsed);
      setMonth(startOfMonth(parsed));
    } else {
      setTypedDate(null);
    }
  };

  // On blur, commit typed date (if valid) and close
  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (wrapperRef.current?.contains(e.relatedTarget as Node)) return; // If still inside, don't close
    setTimeout(() => {
      if (typedDate && isValid(typedDate)) {
        onChange(formatDateTime(typedDate, "yyyy-MM-dd"));
      }
      setIsEditing(false);
      setIsOpen(false);
      // Update width after state has been updated
      setTimeout(updateInputWidth, 0);
    }, 100);
  };

  // On keydown: Enter commits, Escape cancels
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      if (typedDate && isValid(typedDate)) {
        onChange(formatDateTime(typedDate, "yyyy-MM-dd"));
      }
      setIsEditing(false);
      setIsOpen(false);
    } else if (e.key === "Escape") {
      setIsEditing(false);
      setIsOpen(false);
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
      const newDate = parseISO(value);
      setTypedDate(newDate);
      setMonth(startOfMonth(newDate));
    }
  }, [value, isEditing]);

  // Final mini-calendar date selection
  const handleDateSelect = (dateStr: string) => {
    onChange(dateStr);
    setIsOpen(false);
    setIsEditing(false);
  };

  // Update width when formattedDate changes, but not during editing
  useEffect(() => {
    if (!isEditing) {
      updateInputWidth();
    }
  }, [formattedDate, isEditing]);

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
        {formattedDate || "Enter date (e.g. Mar 15 or 3/15)"}
      </span>

      <Dropdown
        className="w-64 p-2"
        open={isOpen}
        portalRef={wrapperRef}
        triggerRef={inputRef}
        renderTrigger={() => (
          <input
            ref={inputRef}
            type="text"
            readOnly={!isEditing}
            value={isEditing ? inputValue : formattedDate}
            onChange={handleInputChange}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            onClick={(e) => {
              if (!isEditing) {
                // Load the displayed date into the text box and select it
                setInputValue(formattedDate);
                e.currentTarget.select();
              }
              setIsEditing(true);
              setIsOpen(true);
              // Width remains the same when editing
            }}
            placeholder="Enter date (e.g. Mar 15 or 3/15)"
            className={`w-full rounded border-y-[3px] border-transparent ${
              isEditing ? "bg-slate-200/70" : "bg-slate-200/70"
            } px-3 py-1.5 hover:bg-slate-200 focus:border-b-blue-600 focus:outline-hidden`}
            style={{
              width: inputWidth,
            }}
          />
        )}
        renderChildren={() => (
          <>
            {/* Month navigation */}
            <div className="mb-2 flex items-center justify-between">
              <button
                onClick={() => setMonth(subMonths(month, 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100"
              >
                &lt;
              </button>
              <div className="font-medium">
                {formatDateTime(month, "MMMM yyyy")}
              </div>
              <button
                onClick={() => setMonth(addMonths(month, 1))}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-gray-100"
              >
                &gt;
              </button>
            </div>

            <MiniCalendarGrid
              month={month}
              // highlight typedDate if valid, otherwise highlight the committed selectedDate
              selectedDate={
                typedDate && isValid(typedDate) ? typedDate : selectedDate
              }
              today={today}
              onSelect={handleDateSelect}
            />
          </>
        )}
      />
    </div>
  );
};
