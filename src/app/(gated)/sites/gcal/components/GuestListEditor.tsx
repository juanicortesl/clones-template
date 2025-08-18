"use client";

import React, { useState, useRef, useEffect } from "react";
import { IconClose } from "./icons/icon-close";
import { Dropdown } from "./ui/dropdown";
import { useUsers } from "@/lib/site-mock-backends/gcal/selectors";
import { CalendarUser } from "@/lib/site-mock-backends/gcal/types";
import { CalendarAttendee } from "@/lib/site-mock-backends/gcal/initial-data/generate/types";
import { cn } from "@/lib/utils/classname";

type GuestListEditorProps = {
  attendees: Array<Omit<CalendarAttendee, "responseStatus">>;
  onAttendeeAdd: (attendee: Omit<CalendarAttendee, "responseStatus">) => void;
  onAttendeeRemove: (email: string) => void;
  onToggleOptional?: (email: string) => void;
  organizerId: string;
};

export const GuestListEditor: React.FC<GuestListEditorProps> = ({
  attendees,
  onAttendeeAdd,
  onAttendeeRemove,
  onToggleOptional,
  organizerId,
}) => {
  // If onToggleOptional wasn't provided, create a default implementation
  const handleToggleOptional = (email: string) => {
    if (onToggleOptional) {
      onToggleOptional(email);
    } else {
      // Find the guest and toggle optional status
      const attendee = attendees.find((a) => a.email === email);
      if (!attendee) return;

      // Remove old attendee
      onAttendeeRemove(email);

      // Add updated attendee
      onAttendeeAdd({
        ...attendee,
        optional: !attendee.optional,
      });
    }
  };

  return (
    <div className="w-full">
      <GuestInput
        attendees={attendees}
        onAttendeeAdd={onAttendeeAdd}
        organizerId={organizerId}
      />
      <GuestList
        attendees={attendees}
        onAttendeeRemove={onAttendeeRemove}
        onToggleOptional={handleToggleOptional}
      />
    </div>
  );
};

type GuestInputProps = {
  attendees: Array<Omit<CalendarAttendee, "responseStatus">>;
  onAttendeeAdd: (attendee: Omit<CalendarAttendee, "responseStatus">) => void;
  organizerId: string;
};

const GuestInput: React.FC<GuestInputProps> = ({
  attendees,
  onAttendeeAdd,
  organizerId,
}) => {
  const [inputValue, setInputValue] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [suggestions, setSuggestions] = useState<CalendarUser[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isValid, setIsValid] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Get all users from the store
  const users = useUsers();

  // Email validation regex
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  // Filter users based on input text
  useEffect(() => {
    const lowerInput = inputValue.toLowerCase();

    // Show all users if no input, otherwise filter by input text
    const filtered = Object.values(users).filter((user) => {
      if (organizerId === user.id) {
        return false;
      }
      if (inputValue.trim() === ``) {
        return true;
      }
      return (
        user.displayName.toLowerCase().includes(lowerInput) ||
        user.email.toLowerCase().includes(lowerInput)
      );
    });

    setSuggestions(filtered);
    setActiveIndex(0); // Reset selection when suggestions change
  }, [inputValue, users, organizerId]);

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

    // Validate email format if it looks like an email
    if (value.includes("@")) {
      setIsValid(emailRegex.test(value));
    } else {
      setIsValid(true);
    }
  };

  // Handle selecting a suggestion
  const handleSelectSuggestion = (user: CalendarUser) => {
    // Check if already added
    if (!attendees.some((a) => a.email === user.email)) {
      // Add the selected user
      onAttendeeAdd({
        email: user.email,
        organizer: false,
        optional: false,
      });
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
        if (selectedUser && !isAlreadyAdded(selectedUser.email)) {
          handleSelectSuggestion(selectedUser);
        }
        return;
      }
    }

    // If no dropdown or enter pressed with text but no selection
    if (e.key === "Enter" && inputValue.trim() !== "") {
      if (emailRegex.test(inputValue)) {
        // Check if already added
        if (!attendees.some((a) => a.email === inputValue)) {
          // Add the entered email
          onAttendeeAdd({
            email: inputValue,
            organizer: false,
            optional: false,
          });
        }

        // Reset input
        setInputValue("");
        setShowDropdown(false);
      } else {
        setIsValid(false);
      }
    } else if (e.key === "Escape") {
      setShowDropdown(false);
    }
  };

  // Check if an email is already in the attendees list
  const isAlreadyAdded = (email: string) => {
    return attendees.some((a) => a.email === email);
  };

  return (
    <Dropdown
      ref={dropdownRef}
      className={cn(`max-h-56 overflow-auto`)}
      matchTriggerWidth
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
            placeholder="Add guests"
            className={`w-full rounded border-y-[3px] border-transparent ${
              isValid ? "bg-slate-200/70" : "bg-red-100"
            } px-3 py-1.5 hover:bg-slate-200 focus:border-b-blue-600 focus:outline-hidden`}
          />

          {!isValid && (
            <div className="mt-1 text-xs text-red-500">
              Please enter a valid email address
            </div>
          )}
        </div>
      )}
      renderChildren={() =>
        suggestions.map((user, index) => {
          const added = isAlreadyAdded(user.email);

          return (
            <div
              key={user.email}
              className={`flex cursor-pointer items-center justify-between px-3 py-2 ${
                added ? "opacity-60" : ""
              } ${index === activeIndex ? "bg-blue-50" : ""} hover:bg-gray-100`}
              onClick={() => !added && handleSelectSuggestion(user)}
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
                  <div className="text-sm font-medium">{user.displayName}</div>
                  <div className="text-xs text-gray-500">{user.email}</div>
                </div>
              </div>

              {added && <span className="text-green-500">✓</span>}
            </div>
          );
        })
      }
    />
  );
};

type GuestListProps = {
  attendees: Array<Omit<CalendarAttendee, "responseStatus">>;
  onAttendeeRemove: (email: string) => void;
  onToggleOptional?: (email: string) => void;
};

const GuestList: React.FC<GuestListProps> = ({
  attendees,
  onAttendeeRemove,
  onToggleOptional,
}) => {
  // Get user details for the attendees
  const users = useUsers();

  // Find user details or create a placeholder from email
  const getUserDetails = (email: string) => {
    const user = Object.values(users).find((user) => user.email === email);

    if (user) {
      return {
        displayName: user.displayName,
        avatar: user.avatar,
        email: user.email,
      };
    }

    // Create a placeholder for external users
    return {
      displayName: email.split("@")[0],
      avatar: undefined,
      email: email,
    };
  };

  if (attendees.length === 0) {
    return null;
  }

  return (
    <div className="mt-3 space-y-0.5">
      {attendees.map((attendee) => {
        const user = getUserDetails(attendee.email);

        return (
          <div
            key={attendee.email}
            className="flex items-center justify-between rounded p-2 hover:bg-gray-100"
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
                    {user.displayName!.charAt(0)}
                  </span>
                </div>
              )}
              <div>
                <div className="flex items-center text-sm font-medium">
                  {user.displayName}
                  {attendee.organizer && (
                    <span className="ml-1 text-xs text-gray-500">
                      (Organizer)
                    </span>
                  )}
                  {attendee.optional && (
                    <span className="ml-1 text-xs text-gray-500">
                      (Optional)
                    </span>
                  )}
                </div>
                <div className="text-xs text-gray-500">{user.email}</div>
              </div>
            </div>

            <div className="flex space-x-1">
              {/* Optional toggle button */}
              {!attendee.organizer && onToggleOptional && (
                <button
                  className="rounded p-1 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
                  onClick={() => onToggleOptional(attendee.email)}
                  title={
                    attendee.optional ? "Mark as required" : "Mark as optional"
                  }
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={attendee.optional ? "text-blue-500" : ""}
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M8 12h8" />
                    {!attendee.optional && <path d="M12 8v8" />}
                  </svg>
                </button>
              )}

              {/* Remove button */}
              {!attendee.organizer && (
                <button
                  className="rounded p-1 text-gray-400 hover:bg-gray-200 hover:text-red-500"
                  onClick={() => onAttendeeRemove(attendee.email)}
                  title="Remove guest"
                >
                  <IconClose className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
