"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  ReactNode,
  memo,
  FC,
} from "react";
import { DateTime } from "luxon";
import { useMeetingWith } from "@/lib/site-mock-backends/gcal/selectors";
import { CalendarEvent } from "@/lib/site-mock-backends/gcal/types";
import {
  Visibility,
  Transparency,
  Reminder,
  CalendarAttendee,
} from "@/lib/site-mock-backends/gcal/initial-data/generate/types";
import { mockNow, mockTimezone } from "@/lib/site-utils/time";
import {
  useMyCalendars,
  useCurrentUser,
  useView,
  useActiveDate,
  useGCalOperations,
} from "@/lib/site-mock-backends/gcal/selectors";

type ConferenceData = NonNullable<CalendarEvent["conferenceData"]>;

type PopoverData = EventPopoverData | CreateEventPopoverData;
type EventPopoverData = {
  type: `event`;
  anchorRect?: PopoverAnchorRect;
  eventId: string;
};
type CreateEventPopoverData = {
  type: `create`;
  anchorRect?: PopoverAnchorRect;
};
export type PopoverAnchorRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

// Only keeping truly ephemeral UI state in this context
type GCalUIContextType = {
  // Date navigation - ephemeral UI state
  goToToday: () => void;
  goToNextPeriod: () => void;
  goToPreviousPeriod: () => void;

  // UI visibility - ephemeral UI state
  sidebarVisible: boolean;
  toggleSidebar: () => void;

  // Search - ephemeral UI state
  searchActive: boolean;
  searchQuery: string;
  toggleSearch: (active?: boolean) => void;
  setSearchQuery: (query: string) => void;

  // Popovers - ephemeral UI state
  activePopover: PopoverData | null;
  setActivePopover: (popover: PopoverData | null) => void;
  closePopover: () => void;

  // Ghost event indicator for event creation
  showGhostEvent: boolean; // Whether a ghost event should be shown in the TimeGridView

  // Event Form - ephemeral UI state
  eventFormState: {
    id?: string;
    summary: string;
    description: string;
    location: string;
    allDay: boolean;
    start: string;
    end: string;
    calendarId: string;
    visibility: Visibility;
    transparency: Transparency;
    guestsCanModify: boolean;
    guestsCanInviteOthers: boolean;
    guestsCanSeeGuests: boolean;
    recurrence?: string[];
    conferenceDataEnabled: boolean;
    conferenceData?: ConferenceData;
    reminders: {
      useDefault: boolean;
      overrides: Reminder[];
    };
    attendees: CalendarAttendee[];
  };
  resetEventForm: () => void;
  updateEventForm: (
    updates: Partial<GCalUIContextType["eventFormState"]>,
  ) => void;
  openCreateEventForm: (
    date: string,
    allDay?: boolean,
    startTime?: string,
    endTime?: string,
  ) => void;
};

// Create context with a default undefined value
const GCalUIContext = createContext<GCalUIContextType | undefined>(undefined);

// Custom hook to use the context
export const useGCalUI = () => {
  const context = useContext(GCalUIContext);
  if (context === undefined) {
    throw new Error("useGCalUI must be used within a GCalUIProvider");
  }
  return context;
};

type GCalUIProviderProps = {
  children: ReactNode;
};

export const GCalUIProvider: FC<GCalUIProviderProps> = memo(
  function GCalUIProvider({ children }) {
    // Get calendars for event creation
    const calendars = useMyCalendars();
    const defaultCalId = Object.values(calendars).find(
      (cal) => cal.accessRole === "owner",
    )!.id;

    // Get people we're meeting with from global state
    const meetingWith = useMeetingWith();

    // Get current user
    const currentUser = useCurrentUser();

    // Get the current view from Zustand
    const view = useView();

    // Get activeDate and setActiveDate from global Zustand store
    const activeDate = useActiveDate();
    const { setActiveDate } = useGCalOperations();

    // UI visibility
    const [sidebarVisible, setSidebarVisible] = useState(true);

    // Search
    const [searchActive, setSearchActive] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");

    // Popovers
    const [activePopover, setActivePopover] =
      useState<GCalUIContextType["activePopover"]>(null);

    // Track whether a ghost event should be shown
    const [showGhostEvent, setShowGhostEvent] = useState(false);

    // Event Form
    const [eventFormState, setEventFormState] = useState<
      GCalUIContextType["eventFormState"]
    >({
      summary: "",
      description: "",
      location: "",
      allDay: false,
      start: mockNow().toFormat("yyyy-MM-dd'T'HH:mm:ss"),
      end: mockNow().plus({ hours: 1 }).toFormat("yyyy-MM-dd'T'HH:mm:ss"),
      calendarId: defaultCalId,
      visibility: "default",
      transparency: "opaque",
      guestsCanModify: false,
      guestsCanInviteOthers: true,
      guestsCanSeeGuests: true,
      conferenceDataEnabled: false,
      conferenceData: undefined,
      reminders: {
        useDefault: true,
        overrides: [],
      },
      attendees: [],
    });

    const goToToday = useCallback(() => {
      setActiveDate({ date: mockNow().toFormat("yyyy-MM-dd") });
    }, [setActiveDate]);

    const goToNextPeriod = useCallback(() => {
      const date = DateTime.fromISO(`${activeDate}T00:00:00`, {
        zone: mockTimezone(),
      });
      let newDate;

      switch (view) {
        case "day":
        case "schedule":
          newDate = date.plus({ days: 1 });
          break;
        case "4days":
          newDate = date.plus({ days: 4 });
          break;
        case "week":
          newDate = date.plus({ days: 7 });
          break;
        case "month":
          newDate = date.plus({ months: 1 });
          break;
        case "year":
          newDate = date.plus({ years: 1 });
          break;
        default:
          newDate = date;
      }

      setActiveDate({ date: newDate.toFormat("yyyy-MM-dd") });
    }, [activeDate, view, setActiveDate]);

    const goToPreviousPeriod = useCallback(() => {
      const date = DateTime.fromISO(`${activeDate}T00:00:00`, {
        zone: mockTimezone(),
      });
      let newDate;

      switch (view) {
        case "day":
        case "schedule":
          newDate = date.minus({ days: 1 });
          break;
        case "4days":
          newDate = date.minus({ days: 4 });
          break;
        case "week":
          newDate = date.minus({ days: 7 });
          break;
        case "month":
          newDate = date.minus({ months: 1 });
          break;
        case "year":
          newDate = date.minus({ years: 1 });
          break;
        default:
          newDate = date;
      }

      setActiveDate({ date: newDate.toFormat("yyyy-MM-dd") });
    }, [activeDate, view, setActiveDate]);

    // Toggle functions
    const toggleSidebar = useCallback(() => {
      setSidebarVisible((prev) => !prev);
    }, []);

    const toggleSearch = useCallback((active?: boolean) => {
      setSearchActive((prev) => (active !== undefined ? active : !prev));
      if (active === false) {
        setSearchQuery("");
      }
    }, []);

    // Popover functions
    const closePopover = useCallback(() => {
      setActivePopover(null);
      setShowGhostEvent(false); // Hide ghost event when popover is closed
    }, []);

    // Event Form functions
    const resetEventForm = useCallback(() => {
      setEventFormState({
        summary: "",
        description: "",
        location: "",
        allDay: false,
        start: mockNow().toFormat("yyyy-MM-dd'T'HH:mm:ss"),
        end: mockNow().plus({ hours: 1 }).toFormat("yyyy-MM-dd'T'HH:mm:ss"),
        calendarId: defaultCalId,
        visibility: "default",
        transparency: "opaque",
        guestsCanModify: false,
        guestsCanInviteOthers: true,
        guestsCanSeeGuests: true,
        conferenceDataEnabled: false,
        conferenceData: undefined,
        reminders: {
          useDefault: true,
          overrides: [],
        },
        attendees: [],
      });
    }, [defaultCalId]);

    const updateEventForm = useCallback(
      (updates: Partial<GCalUIContextType["eventFormState"]>) => {
        setEventFormState((prev) => ({
          ...prev,
          ...updates,
        }));
      },
      [],
    );

    const openCreateEventForm = useCallback(
      (
        date: string,
        allDay: boolean = false,
        startTime?: string,
        endTime?: string,
      ) => {
        // Reset form state and set new values
        resetEventForm();

        // Only add attendees if we're meeting with people
        let attendees: CalendarAttendee[] = [];
        if (meetingWith.length > 0) {
          // Add current user as first attendee with accepted status
          attendees.push({
            email: currentUser.email,
            responseStatus: "accepted" as const,
            optional: false,
            organizer: true,
          });

          // Then add meeting people as attendees
          const otherAttendees = meetingWith.map((person) => ({
            email: person.email,
            responseStatus: "needsAction" as const,
            optional: false,
            organizer: false,
          }));

          attendees = [...attendees, ...otherAttendees];
        }

        if (startTime && endTime) {
          // If specific start and end times are provided, use them directly
          updateEventForm({
            allDay: false,
            start: startTime,
            end: endTime,
            calendarId: defaultCalId,
            attendees: attendees,
          });
        } else {
          // For non-all-day events, use 12:00 PM as the default time
          // This ensures the event appears in the middle of the day
          const timeString = allDay ? "00:00:00" : "12:00:00";
          const startDate = DateTime.fromISO(`${date}T${timeString}`, {
            zone: mockTimezone(),
          });
          let endDate;

          if (allDay) {
            // For all-day events, end date is typically the same day
            endDate = startDate;

            updateEventForm({
              allDay: true,
              start: startDate.toFormat("yyyy-MM-dd"),
              end: endDate.toFormat("yyyy-MM-dd"),
              calendarId: defaultCalId,
              attendees: attendees,
            });
          } else {
            // For time-specific events, default to 1 hour
            endDate = startDate.plus({ hours: 1 });

            updateEventForm({
              allDay: false,
              start: startDate.toFormat("yyyy-MM-dd'T'HH:mm:ss"),
              end: endDate.toFormat("yyyy-MM-dd'T'HH:mm:ss"),
              calendarId: defaultCalId,
              attendees: attendees,
            });
          }
        }

        // Enable ghost event display
        setShowGhostEvent(true);

        setActivePopover({
          type: "create",
          anchorRect: {
            x: 30,
            y: 30,
            width: 0,
            height: 0,
          },
        });
      },
      [resetEventForm, updateEventForm, defaultCalId, meetingWith, currentUser],
    );

    const contextValue: GCalUIContextType = {
      // Date navigation
      goToToday,
      goToNextPeriod,
      goToPreviousPeriod,

      // UI visibility
      sidebarVisible,
      toggleSidebar,

      // Search
      searchActive,
      searchQuery,
      toggleSearch,
      setSearchQuery,

      // Popovers
      activePopover,
      setActivePopover,
      closePopover,

      // Ghost event
      showGhostEvent,

      // Event Form
      eventFormState,
      resetEventForm,
      updateEventForm,
      openCreateEventForm,
    };

    return (
      <GCalUIContext.Provider value={contextValue}>
        {children}
      </GCalUIContext.Provider>
    );
  },
);
