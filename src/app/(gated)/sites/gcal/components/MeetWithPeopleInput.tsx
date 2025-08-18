"use client";

import React, { useState, useRef, useEffect } from "react";
import { colorOptions, getLighterShade } from "../utils/color";
import { IconClose } from "./icons/icon-close";
import { IconAttendees } from "./icons/icon-attendees";
import { Dropdown } from "./ui/dropdown";
import {
  useUsers,
  useCurrentUser,
  useCalendars,
  useMeetingWith,
  useGCalOperations,
} from "@/lib/site-mock-backends/gcal/selectors";
import { CalendarUser } from "@/lib/site-mock-backends/gcal/types";
import { cn } from "@/lib/utils/classname";

const MeetWithPeopleInput: React.FC = () => {
  // Get state and operations from global store
  const meetingWith = useMeetingWith();
  const { activateMeetingWith, deactivateMeetingWith } = useGCalOperations();

  const [inputValue, setInputValue] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [suggestions, setSuggestions] = useState<CalendarUser[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Get all users from the store
  const users = useUsers();
  const currentUser = useCurrentUser();
  const calendars = useCalendars();

  // Email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Filter users based on input text
  useEffect(() => {
    const lowerInput = inputValue.toLowerCase();

    // Filter all users that aren't already selected and aren't the current user
    const filtered = Object.values(users).filter(
      (user) =>
        // Only filter by text if there's input, otherwise show all
        (inputValue.trim() === "" ||
          user.displayName.toLowerCase().includes(lowerInput) ||
          user.email.toLowerCase().includes(lowerInput)) &&
        !meetingWith.some((person) => person.email === user.email) &&
        user.email !== currentUser.email,
    );

    setSuggestions(filtered);
    setActiveIndex(0); // Reset selection when suggestions change
  }, [inputValue, users, meetingWith, currentUser]);

  // Handle click outside to close dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
    setShowDropdown(true); // Always show dropdown when typing
  };

  // Check if a person is already selected
  const isPersonSelected = (email: string) => {
    return meetingWith.some((person) => person.email === email);
  };

  // Handle selecting a suggestion
  const handleSelectSuggestion = (user: CalendarUser) => {
    // Check if already added
    if (!isPersonSelected(user.email)) {
      // Add the selected user
      activateMeetingWith({ userId: user.id });
    }

    // Reset input
    setInputValue("");
    setShowDropdown(false);
  };

  // Handle keyboard navigation and selection
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // If dropdown is open and we have suggestions
    if (showDropdown && suggestions.length > 0) {
      // Arrow down - move selection down
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : prev,
        );
      }

      // Arrow up - move selection up
      else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex((prev) => (prev > 0 ? prev - 1 : 0));
      }

      // Enter - select current option
      else if (e.key === "Enter") {
        e.preventDefault();
        const selectedUser = suggestions[activeIndex];
        if (selectedUser && !isPersonSelected(selectedUser.email)) {
          handleSelectSuggestion(selectedUser);
        }
        return;
      }
    }

    // If enter pressed with text but no selection
    if (e.key === "Enter" && inputValue.trim() !== "") {
      if (emailRegex.test(inputValue) && !isPersonSelected(inputValue)) {
        const newUser = {
          id: inputValue,
          email: inputValue,
          displayName: inputValue.split("@")[0],
        } as CalendarUser;
        activateMeetingWith({ userId: newUser.id });
      }

      setInputValue("");
      setShowDropdown(false);
    } else if (e.key === "Escape") {
      setShowDropdown(false);
    }
  };

  // Get calendar color for a user
  const getUserCalendarColor = (user: CalendarUser) => {
    const calendar = calendars[user.primaryCalendarId];
    if (calendar) {
      return calendar.backgroundColor;
    }
    return colorOptions.peacock.color;
  };

  return (
    <div className="w-full rounded bg-slate-200/70">
      {/* Selected People Pills */}
      {meetingWith.length > 0 && (
        <div className="flex flex-wrap gap-1 p-1">
          {meetingWith.map((person) => {
            const calendarColor = getUserCalendarColor(person);
            const bgColor = getLighterShade(calendarColor, 0.9);

            return (
              <div
                key={person.email}
                className="flex items-center rounded-full px-2 py-1 text-sm"
                style={{
                  borderWidth: "2px",
                  borderStyle: "solid",
                  borderColor: calendarColor,
                  backgroundColor: bgColor,
                }}
              >
                {person.avatar ? (
                  <img
                    src={person.avatar}
                    alt={person.displayName}
                    className="mr-1 h-5 w-5 rounded-full"
                  />
                ) : (
                  <div
                    className="mr-1 flex h-5 w-5 items-center justify-center rounded-full"
                    style={{ backgroundColor: calendarColor }}
                  >
                    <span className="text-xs font-medium text-white">
                      {person.displayName.charAt(0)}
                    </span>
                  </div>
                )}
                <span className="mr-1">{person.displayName}</span>
                <button
                  onClick={() => deactivateMeetingWith({ userId: person.id })}
                  className="ml-1 rounded-full p-0.5 text-gray-500 hover:bg-gray-200 hover:text-gray-700"
                  aria-label={`Remove ${person.displayName}`}
                >
                  <IconClose className="h-3 w-3" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Search Input */}
      <Dropdown
        className={cn(`max-h-56 w-[240px] overflow-auto`)}
        open={showDropdown && suggestions.length > 0}
        triggerRef={inputRef}
        renderTrigger={() => (
          <div className="relative">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onFocus={() => setShowDropdown(true)}
              placeholder="Search for people"
              className={`w-full rounded border-y-[3px] border-transparent bg-transparent px-3 py-1.5 ${
                meetingWith.length > 0 ? "pl-3" : "pl-9"
              } text-sm hover:bg-slate-200 focus:border-b-blue-600 focus:outline-hidden`}
            />
            {meetingWith.length === 0 && (
              <div className="absolute top-2 left-2">
                <IconAttendees className="h-5 w-5 text-gray-400" />
              </div>
            )}
          </div>
        )}
        renderChildren={() => (
          <div ref={dropdownRef}>
            {suggestions.map((user, index) => (
              <div
                key={user.email}
                className={`flex cursor-pointer items-center px-3 py-2 ${
                  index === activeIndex ? "bg-blue-50" : ""
                } hover:bg-gray-100`}
                onClick={() => handleSelectSuggestion(user)}
                onMouseEnter={() => setActiveIndex(index)}
              >
                <div className="flex items-center">
                  {user.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.displayName}
                      className="mr-2 h-6 w-6 rounded-full"
                    />
                  ) : (
                    <div className="mr-2 flex h-6 w-6 items-center justify-center rounded-full bg-gray-200">
                      <span className="text-xs font-medium text-gray-600">
                        {user.displayName.charAt(0)}
                      </span>
                    </div>
                  )}
                  <div>
                    <div className="text-sm font-medium">
                      {user.displayName}
                    </div>
                    <div className="text-xs text-gray-500">{user.email}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      />
    </div>
  );
};

export default MeetWithPeopleInput;
