"use client";

import React, { useEffect, memo, FC } from "react";
import { Button } from "./ui/Button";
import Search from "./Search";
import { useGCalUI } from "./GCalUIContext";
import { IconMenu } from "./icons/icon-menu";
import { IconChevronLeft } from "./icons/icon-chevron-left";
import { IconChevronRight } from "./icons/icon-chevron-right";
import { IconSearch } from "./icons/icon-search";
import { IconHelp } from "./icons/icon-help";
import { IconSettings } from "./icons/icon-settings";
import { IconChevronDown } from "./icons/icon-chevron-down";
import { Dropdown } from "./ui/dropdown";
import { cn } from "@/lib/utils/classname";
import {
  formatDateTime,
  parseISO,
} from "@/app/(gated)/sites/gcal/utils/timeGrid";
import {
  useCurrentUser,
  useView,
  useGCalOperations,
  useActiveDate,
} from "@/lib/site-mock-backends/gcal/selectors";
import { ViewType } from "@/lib/site-mock-backends/gcal/types";

// View options with their labels and keyboard shortcuts
const viewOptions = {
  day: { label: "Day", shortcut: "d" },
  week: { label: "Week", shortcut: "w" },
  month: { label: "Month", shortcut: "m" },
  year: { label: "Year", shortcut: "y" },
  schedule: { label: "Schedule", shortcut: "a" },
  "4days": { label: "4 days", shortcut: "x" },
};

// Map view types to their display labels
const viewLabels: Record<string, string> = {
  day: "Day",
  week: "Week",
  month: "Month",
  year: "Year",
  schedule: "Schedule",
  "4days": "4 days",
};

const Header: FC = memo(function Header() {
  const user = useCurrentUser();
  const view = useView();
  const {
    searchActive,
    toggleSidebar,
    goToToday,
    goToNextPeriod,
    goToPreviousPeriod,
    toggleSearch,
  } = useGCalUI();
  const activeDate = useActiveDate();

  // Get setView operation from Zustand store
  const { setView } = useGCalOperations();

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore keyboard shortcuts when user is typing in an input or when modifier keys are pressed
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.ctrlKey ||
        e.metaKey ||
        e.altKey
      ) {
        return;
      }

      // Map keys to view types
      switch (e.key.toLowerCase()) {
        case "d":
          setView({ view: "day" });
          break;
        case "w":
          setView({ view: "week" });
          break;
        case "m":
          setView({ view: "month" });
          break;
        case "y":
          setView({ view: "year" });
          break;
        case "a":
          setView({ view: "schedule" });
          break;
        case "x":
          setView({ view: "4days" });
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [setView]);

  // Format the current date based on the view to match the real Google Calendar
  const formattedDate = React.useMemo(() => {
    const date = parseISO(activeDate);

    switch (view) {
      case "day":
        return formatDateTime(date, "MMMM d, yyyy");
      case "week":
      case "4days":
        return formatDateTime(date, "MMMM yyyy");
      case "month":
        return formatDateTime(date, "MMMM yyyy");
      case "year":
        return formatDateTime(date, "yyyy");
      default:
        return formatDateTime(date, "MMMM d, yyyy");
    }
  }, [activeDate, view]);

  return (
    <header className="flex h-16 items-center justify-between space-x-4 px-4 py-2">
      <div className="flex flex-1 items-center space-x-4">
        <Button
          onClick={() => toggleSidebar()}
          variant="icon"
          size="icon"
          className="text-gray-700"
          aria-label="Toggle sidebar"
        >
          <IconMenu className="h-6 w-6" />
        </Button>

        {/* Logo */}
        <div className="mr-8! flex shrink-0 items-center">
          <img
            src="/avatars/gcal.png"
            alt="Google Calendar"
            className="mr-1 h-9 w-9"
          />
          <span className="ml-1 hidden text-xl text-gray-600 sm:inline">
            Calendar
          </span>
        </div>

        {!searchActive ? (
          <>
            {/* Navigation Controls */}
            <div className="ml-4 flex items-center space-x-2">
              <Button
                onClick={() => goToToday()}
                variant="outline"
                size="sm"
                className="px-4"
              >
                Today
              </Button>

              <div className="flex">
                <Button
                  onClick={() => goToPreviousPeriod()}
                  variant="icon"
                  size="circle"
                  className="mr-1"
                  aria-label="Previous"
                >
                  <IconChevronLeft className="h-4 w-4" />
                </Button>

                <Button
                  onClick={() => goToNextPeriod()}
                  variant="icon"
                  size="circle"
                  aria-label="Next"
                >
                  <IconChevronRight className="h-4 w-4" />
                </Button>
              </div>

              <span className="ml-2 truncate text-lg font-medium whitespace-nowrap">
                {formattedDate}
              </span>
            </div>
          </>
        ) : (
          <div className="ml-4 flex-1">
            <Search />
          </div>
        )}
      </div>

      <div className="flex items-center space-x-2">
        {!searchActive && (
          <Button
            onClick={() => toggleSearch(true)}
            variant="icon"
            size="circle"
            aria-label="Search"
          >
            <IconSearch />
          </Button>
        )}

        {searchActive && (
          <Button
            onClick={() => toggleSearch(false)}
            variant="outline"
            size="sm"
            className="mr-2"
          >
            Cancel
          </Button>
        )}

        <Button variant="icon" size="circle" aria-label="Support">
          <IconHelp />
        </Button>

        <Button variant="icon" size="circle" aria-label="Settings">
          <IconSettings />
        </Button>

        <Dropdown<HTMLButtonElement>
          className={cn(`w-64`)}
          renderTrigger={({ ref, onClick, isOpen }) => (
            <Button
              ref={ref}
              onClick={onClick}
              variant="outline"
              size="sm"
              className="flex items-center gap-1 px-3"
              aria-haspopup="true"
              aria-expanded={isOpen}
            >
              <span className="whitespace-nowrap">{viewLabels[view]}</span>
              <IconChevronDown
                className={cn(
                  "h-4 w-4 transition-transform",
                  isOpen && "rotate-180",
                )}
              />
            </Button>
          )}
          renderChildren={({ onClose }) =>
            Object.entries(viewOptions).map(
              ([viewType, { label, shortcut }]) => (
                <button
                  key={viewType}
                  onClick={() => {
                    setView({ view: viewType as ViewType });
                    onClose();
                  }}
                  className={`flex w-full items-center justify-between px-4 py-2 text-left hover:bg-gray-100 ${
                    view === viewType
                      ? "bg-blue-50 font-medium text-blue-600"
                      : ""
                  }`}
                >
                  <span>{label}</span>
                  <span className="font-mono text-xs text-gray-500">
                    {shortcut}
                  </span>
                </button>
              ),
            )
          }
        />

        {/* User Profile */}
        <div className="ml-2 shrink-0">
          {user.avatar ? (
            <img
              src={user.avatar}
              alt={user.displayName}
              className="h-8 w-8 cursor-pointer rounded-full"
            />
          ) : (
            <div className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-gray-200">
              <span className="text-xs font-medium text-gray-600">
                {user.displayName.charAt(0)}
              </span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
});

export default Header;
