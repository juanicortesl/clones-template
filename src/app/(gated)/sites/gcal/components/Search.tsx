"use client";

import React, { useState, useEffect, useRef, useMemo, memo, FC } from "react";
import { DateTime } from "luxon";
import { IFuseOptions } from "fuse.js";
import { useVisibleCalendarIds } from "../utils/calendar";
import { getEventDateTimes } from "../utils/events";
import { useGCalUI } from "./GCalUIContext";
import { IconSearch } from "./icons/icon-search";
import { Dropdown } from "./ui/dropdown";
import {
  formatDateTime,
  parseISO,
} from "@/app/(gated)/sites/gcal/utils/timeGrid";
import {
  useCalendars,
  useEvents,
  useUsers,
} from "@/lib/site-mock-backends/gcal/selectors";
import { mockTimezone } from "@/lib/site-utils/time";
import {
  CalendarEvent,
  isAllDayEvent,
  isTimedEvent,
} from "@/lib/site-mock-backends/gcal/types";
import { cn } from "@/lib/utils/classname";
import { fuzzySearch } from "@/lib/utils/fuzzy";
import { memoizedObjectValues } from "@/lib/utils/memo";
import { assertUnreachable } from "@/types/utils";

const FUZZY_SEARCH_OPTIONS: IFuseOptions<CalendarEvent> = {
  keys: [
    { name: "summary", weight: 5 },
    "description",
    "location",
    `creator.email`,
    `creator.displayName`,
    `organizer.email`,
    `organizer.displayName`,
    `attendees.email`,
  ],
  minMatchCharLength: 3,
};

const Search: FC = memo(function Search() {
  const { searchQuery, setSearchQuery, setActivePopover, toggleSearch } =
    useGCalUI();
  const [searchResults, setSearchResults] = useState<CalendarEvent[]>([]);
  const [focusedIndex, setFocusedIndex] = useState<number>(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultRefs = useRef<Array<HTMLDivElement | null>>([]);
  const events = useEvents();
  const visibleCalendarIds = useVisibleCalendarIds();
  const calendars = useCalendars();
  const users = useUsers();

  const searchableEvents = useMemo(() => {
    const visibleCalendarIdSet = new Set(visibleCalendarIds);
    const visibleCalendars = memoizedObjectValues(calendars).filter((c) =>
      visibleCalendarIdSet.has(c.id),
    );
    const visibleAttendeeEmailSet = new Set(
      visibleCalendars.map((c) => users[c.owner]!.email),
    );
    return memoizedObjectValues(events).filter(
      (event) =>
        visibleCalendarIdSet.has(event.calendarId) ||
        event.attendees?.some((a) => visibleAttendeeEmailSet.has(a.email)),
    );
  }, [events, calendars, visibleCalendarIds, users]);

  // Focus input on mount
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  // Filter events when search query changes
  useEffect(() => {
    // Debounce the search
    const timeoutId = setTimeout(() => {
      if (!searchQuery.trim()) {
        setSearchResults([]);
        return;
      }

      const query = searchQuery.toLowerCase();

      const filteredEvents = fuzzySearch(
        memoizedObjectValues(searchableEvents),
        query,
        FUZZY_SEARCH_OPTIONS,
      )
        // Sort by relevance (exact matches first, then by date)
        .sort((a, b) => {
          if (a.score !== b.score) {
            return a.score! - b.score!;
          }
          // Then by date (most recent first)
          const { start: aDate } = getEventDateTimes(a.item);
          const { start: bDate } = getEventDateTimes(b.item);
          return bDate.toMillis() - aDate.toMillis();
        })
        .map((r) => r.item);

      // Limit to 10 results for performance
      setSearchResults(filteredEvents.slice(0, 10));

      // Reset focus when results change
      setFocusedIndex(-1);
    }, 300); // 300ms debounce delay

    // Cleanup function to clear the timeout if the component unmounts
    // or if searchQuery/events change before the timeout has executed
    return () => {
      clearTimeout(timeoutId);
    };
  }, [searchQuery, searchableEvents]);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (searchResults.length === 0) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setFocusedIndex((prev) => {
          const nextIndex = (prev + 1) % searchResults.length;
          if (resultRefs.current[nextIndex]) {
            resultRefs.current[nextIndex]?.scrollIntoView({ block: "nearest" });
          }
          return nextIndex;
        });
        break;

      case "ArrowUp":
        e.preventDefault();
        setFocusedIndex((prev) => {
          const nextIndex = prev <= 0 ? searchResults.length - 1 : prev - 1;
          if (resultRefs.current[nextIndex]) {
            resultRefs.current[nextIndex]?.scrollIntoView({ block: "nearest" });
          }
          return nextIndex;
        });
        break;

      case "Enter":
        if (focusedIndex >= 0 && focusedIndex < searchResults.length) {
          handleSelectEvent(searchResults[focusedIndex]!);
        }
        break;

      case "Escape":
        setSearchQuery("");
        break;
    }
  };

  // Format the date and time for display
  const formatEventDateTime = (event: CalendarEvent): string => {
    if (isTimedEvent(event)) {
      // Time-specific event
      return formatDateTime(parseISO(event.start.dateTime), "MMM d, h:mm a");
    } else if (isAllDayEvent(event)) {
      // All-day event
      return formatDateTime(parseISO(event.start.date), "MMM d") + " (All day)";
    }
    assertUnreachable();
  };

  // Handle event selection
  const handleSelectEvent = (event: CalendarEvent) => {
    setActivePopover({
      type: "event",
      eventId: event.id,
    });
    // Clear search query and close search
    setSearchQuery("");
    toggleSearch(false);
  };

  // Update refs array when results change
  useEffect(() => {
    resultRefs.current = resultRefs.current.slice(0, searchResults.length);
  }, [searchResults.length]);

  return (
    <Dropdown
      className={cn(`max-h-96 overflow-y-auto`)}
      matchTriggerWidth
      open={searchResults.length > 0}
      triggerRef={inputRef}
      renderTrigger={() => (
        <div className="relative w-full max-w-xl">
          <input
            ref={inputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={() => toggleSearch(false)}
            placeholder="Search calendar"
            className="mr-4 w-full rounded-lg border border-gray-300 py-2 pr-4 pl-10 focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
          />
          <IconSearch className="absolute top-2.5 left-3 h-5 w-5 text-gray-400" />
        </div>
      )}
      renderChildren={() =>
        searchResults.map((event, index) => (
          <div
            key={event.id}
            ref={(el) => {
              resultRefs.current[index] = el;
              return undefined;
            }}
            // HAX: We have to use `onMouseDown` instead of `onClick` because the input loses focus
            // when clicking on the result item and we currently deactivate search on blur.
            onMouseDown={() => handleSelectEvent(event)}
            className={`flex cursor-pointer items-center justify-between px-4 py-2 ${
              focusedIndex === index ? "bg-blue-50" : "hover:bg-gray-100"
            }`}
          >
            <div className="flex items-center">
              {/* Calendar color dot */}
              <div className="mr-3 h-3 w-3 shrink-0 rounded-full bg-blue-500"></div>

              <div>
                {/* Event title */}
                <div className="font-medium">{event.summary}</div>

                {/* Creator/organizer */}
                <div className="text-xs text-gray-500">
                  {event.organizer.displayName}
                </div>
              </div>
            </div>

            {/* Date and time */}
            <div className="ml-4 text-sm text-gray-500">
              {formatEventDateTime(event)}
            </div>
          </div>
        ))
      }
    />
  );
});

export default Search;
