"use client";

import React, {
  useState,
  memo,
  useMemo,
  useCallback,
  Dispatch,
  SetStateAction,
} from "react";
import { useParams, useRouter } from "next/navigation";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";
import InsertInvitationOutlinedIcon from "@mui/icons-material/InsertInvitationOutlined";
import WorkOutlineOutlinedIcon from "@mui/icons-material/WorkOutlineOutlined";
import NotesOutlinedIcon from "@mui/icons-material/NotesOutlined";
import VideocamOutlinedIcon from "@mui/icons-material/VideocamOutlined";
import Link from "next/link";
import _ from "lodash";
import { GuestListEditor } from "../../components/GuestListEditor";
import { ColorPicker } from "../../components/ui/ColorPicker";
import { useGCalUI } from "../../components/GCalUIContext";
import { EventTimeEditor } from "../../components/EventTimeEditor";
import { GoogleMeetConfig } from "../../components/GoogleMeetConfig";
import { useRecurringModal } from "../../components/RecurringModalContext";
import { Dropdown } from "../../components/ui/dropdown";
import { Menu } from "../../components/ui/menu";
import { colorOptions } from "../../utils/color";
import { timestampToStr } from "../../utils/events";
import { Tabs } from "@/app/(gated)/sites/gcal/components/ui/Tabs";
import {
  useMyCalendars,
  useEvent,
  useGCalOperations,
  useCalendarDefaultReminders,
} from "@/lib/site-mock-backends/gcal/selectors";
import { CalendarEvent } from "@/lib/site-mock-backends/gcal/types";
import {
  CalendarAttendee,
  Reminder,
  ResponseStatus,
} from "@/lib/site-mock-backends/gcal/initial-data/generate/types";
import { computeEventDelta } from "@/lib/site-mock-backends/gcal/utils";
import { IconPrint } from "@/app/(gated)/sites/gcal/components/icons/icon-print";
import { IconTrash } from "@/app/(gated)/sites/gcal/components/icons/icon-trash";
import { IconCopy } from "@/app/(gated)/sites/gcal/components/icons/icon-copy";
import { IconChevronDown } from "@/app/(gated)/sites/gcal/components/icons/icon-chevron-down";
import { useGCalStore } from "@/lib/site-mock-backends/gcal";
import { isAllDayEvent } from "@/lib/site-mock-backends/gcal/types";
import { NextPage } from "@/types/next";

/**
 * A mock "Google Calendar Event" editor that looks like the screenshot.
 * This page supports both creating new events (id="new") and editing existing events.
 */
const EventEditPage: NextPage<{ id: string }> = memo(function EventEditPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = params["id"] as string;
  const isNewEvent = eventId === "new";

  // Get the GCalUI context for new event creation flow
  const { eventFormState: contextFormState } = useGCalUI();
  const user = useGCalStore((state) => state.user);

  // Fetch data based on whether this is a new or existing event
  const existingEvent = useEvent(isNewEvent ? "" : eventId);
  const calendars = useMyCalendars();
  const { updateEvent, createEvent } = useGCalOperations();

  // Initialize form state with appropriate values
  const [localAttendees, setLocalAttendees] = useState<
    CalendarEvent["attendees"]
  >(isNewEvent ? contextFormState.attendees : existingEvent?.attendees);

  const [title, setTitle] = useState<CalendarEvent["summary"]>(
    isNewEvent ? contextFormState.summary : (existingEvent?.summary ?? ""),
  );

  const [startDate, setStartDate] = useState<string>(
    isNewEvent
      ? contextFormState.start
      : existingEvent != null
        ? timestampToStr(existingEvent.start)
        : "2025-03-11T11:00",
  );

  const [endDate, setEndDate] = useState<string>(
    isNewEvent
      ? contextFormState.end
      : existingEvent != null
        ? timestampToStr(existingEvent.end)
        : "2025-03-11T12:00",
  );

  const [isAllDay, setIsAllDay] = useState<boolean>(
    isNewEvent
      ? contextFormState.allDay
      : existingEvent != null && isAllDayEvent(existingEvent),
  );

  const [recurrence, setRecurrence] = useState<CalendarEvent[`recurrence`]>(
    isNewEvent ? contextFormState.recurrence : existingEvent?.recurrence,
  );

  const [location, setLocation] = useState<CalendarEvent[`location`]>(
    isNewEvent ? contextFormState.location : existingEvent?.location,
  );

  const [selectedCalendarId, setSelectedCalendarId] = useState<
    CalendarEvent[`calendarId`]
  >(
    isNewEvent
      ? contextFormState.calendarId
      : existingEvent?.calendarId || Object.keys(calendars)[0]!,
  );

  const calendarDefaultReminders =
    useCalendarDefaultReminders(selectedCalendarId);

  const [notifications, setNotifications] = useState<Reminder[]>(
    (() => {
      if (isNewEvent) {
        if (contextFormState.reminders.useDefault) {
          return calendarDefaultReminders;
        } else {
          return contextFormState.reminders.overrides ?? [];
        }
      } else {
        if (existingEvent?.reminders?.useDefault) {
          return calendarDefaultReminders;
        } else {
          return existingEvent?.reminders?.overrides ?? [];
        }
      }
    })(),
  );

  const usingDefaultNotifications = useMemo(() => {
    const sortedNotifications = _.sortBy(
      notifications,
      (r) => `${r.method}-${r.minutes}`,
    );
    const sortedCalendarDefaultReminders = _.sortBy(
      calendarDefaultReminders,
      (r) => `${r.method}-${r.minutes}`,
    );
    return _.isEqual(sortedNotifications, sortedCalendarDefaultReminders);
  }, [notifications, calendarDefaultReminders]);

  const updateCalendarId: Dispatch<
    SetStateAction<CalendarEvent[`calendarId`]>
  > = useCallback(
    (update) => {
      setSelectedCalendarId(update);

      if (usingDefaultNotifications) {
        const newCalendarId =
          typeof update === "function" ? update(selectedCalendarId) : update;
        setNotifications(calendars[newCalendarId]?.defaultReminders ?? []);
      }
    },
    [usingDefaultNotifications, selectedCalendarId, calendars],
  );

  const [visibility, setVisibility] = useState<CalendarEvent[`visibility`]>(
    isNewEvent ? contextFormState.visibility : existingEvent?.visibility,
  );

  const [transparency, setTransparency] = useState<
    CalendarEvent[`transparency`]
  >(isNewEvent ? contextFormState.transparency : existingEvent?.transparency);

  const [description, setDescription] = useState<CalendarEvent[`description`]>(
    isNewEvent ? contextFormState.description : existingEvent?.description,
  );

  // Right‐pane "Guests" & their permissions
  const [canModifyEvent, setCanModifyEvent] = useState<
    CalendarEvent[`guestsCanModify`]
  >(
    isNewEvent
      ? contextFormState.guestsCanModify
      : existingEvent?.guestsCanModify,
  );
  const [canInviteOthers, setCanInviteOthers] = useState<
    CalendarEvent[`guestsCanInviteOthers`]
  >(
    isNewEvent
      ? contextFormState.guestsCanInviteOthers
      : existingEvent?.guestsCanInviteOthers,
  );
  const [canSeeGuestList, setCanSeeGuestList] = useState<
    CalendarEvent[`guestsCanSeeGuests`]
  >(
    isNewEvent
      ? contextFormState.guestsCanSeeGuests
      : existingEvent?.guestsCanSeeGuests,
  );

  const [conferenceData, setConferenceData] = useState<
    CalendarEvent[`conferenceData`]
  >(
    isNewEvent
      ? contextFormState.conferenceData
      : existingEvent?.conferenceData,
  );

  const handleAddAttendee = (
    attendee: Omit<CalendarAttendee, "responseStatus">,
  ) => {
    // Create the new attendee
    const newAttendee = {
      ...attendee,
      responseStatus: "needsAction" as ResponseStatus,
    };

    setLocalAttendees((prev) => {
      // If this is the first attendee, add current user as organizer first
      if (prev == null || prev.length === 0) {
        return [
          // Current user as organizer
          {
            email: user.email,
            responseStatus: "accepted" as ResponseStatus,
            organizer: true,
          },
          // The new attendee
          newAttendee,
        ];
      } else {
        // Just add the new attendee
        return [...prev, newAttendee];
      }
    });
  };

  const handleRemoveAttendee = (email: string) => {
    setLocalAttendees((prev) => prev?.filter((a) => a.email !== email));
  };

  const handleToggleOptional = (email: string) => {
    setLocalAttendees((prev) =>
      prev?.map((a) =>
        a.email === email ? { ...a, optional: !a.optional } : a,
      ),
    );
  };

  const [activeMainTab, setActiveMainTab] = useState<string>("details");
  const [activeGuestsTab] = useState<string>("guests"); // Only one tab for guests

  // Define tabs
  const mainTabs = [{ id: "details", label: "Event details" }];

  const guestsTabs = [{ id: "guests", label: "Add guests" }];

  // Define dropdown options
  const moreOptions = [
    {
      label: "Print",
      onClick: () => alert("Print clicked"),
      icon: <IconPrint className="h-4 w-4" />,
    },
    {
      label: "Delete",
      onClick: () => alert("Delete clicked"),
      icon: <IconTrash className="h-4 w-4" />,
    },
    {
      label: "Duplicate",
      onClick: () => alert("Duplicate clicked"),
      icon: <IconCopy className="h-4 w-4" />,
    },
  ];

  // Add state for event color
  const [eventColor, setEventColor] = useState<CalendarEvent[`color`]>(
    existingEvent?.color,
  );

  const { promptForEditRecurrenceMode } = useRecurringModal();

  const handleSave = async () => {
    // Prepare the event data from form state
    const eventUpdates: Partial<CalendarEvent> = {
      summary: title,
      description: description,
      location: location,
      calendarId: selectedCalendarId,
      color: eventColor,
      visibility: visibility,
      transparency: transparency,
      reminders: {
        useDefault: usingDefaultNotifications,
        overrides: usingDefaultNotifications ? [] : notifications,
      },
      attendees: localAttendees,
      guestsCanModify: canModifyEvent,
      guestsCanInviteOthers: canInviteOthers,
      guestsCanSeeGuests: canSeeGuestList,
      conferenceData: conferenceData,
      recurrence: recurrence,
    };

    // Handle date fields based on whether it's an all-day event
    if (isAllDay) {
      // For all-day events, use date fields
      eventUpdates.start = { date: startDate.split("T")[0]! };
      eventUpdates.end = { date: endDate.split("T")[0]! };
    } else {
      // For time-specific events, use dateTime fields
      eventUpdates.start = { dateTime: startDate };
      eventUpdates.end = { dateTime: endDate };
    }

    if (isNewEvent) {
      // Create a new event - ensure we have a summary
      createEvent({
        eventData: {
          ...eventUpdates,
          summary: title || "",
          start: eventUpdates.start,
          end: eventUpdates.end,
          calendarId: selectedCalendarId,
        },
      });

      router.push("/");
    } else {
      // Compute delta for existing event - only include fields that changed
      const deltaUpdates = computeEventDelta(existingEvent!, eventUpdates);

      if (
        existingEvent?.recurrence != null &&
        `recurrence` in deltaUpdates &&
        deltaUpdates.recurrence == null
      ) {
        // Special case: When a recurring event is transitioned to non-recurring,
        // we need to delete all the recurring instances by using `editRecurrenceMode: 'all'`.
        updateEvent({
          eventId,
          updates: deltaUpdates,
          editRecurrenceMode: `all`,
        });
        router.push("/");
      } else if (existingEvent?.recurrence != null) {
        try {
          const mode = await promptForEditRecurrenceMode({
            title: "Edit recurring event",
            showSingleEventOption: !deltaUpdates.recurrence,
          });
          updateEvent({
            eventId,
            updates: deltaUpdates,
            editRecurrenceMode: mode,
          });
          router.push("/");
        } catch {
          // User cancelled the operation
        }
      } else {
        updateEvent({ eventId, updates: deltaUpdates });
        router.push("/");
      }
    }
  };

  return (
    <div className="ml-2 flex h-screen w-[calc(800px+10%)] flex-col bg-white text-sm text-gray-900">
      {/* Top toolbar: Title row & Save button */}
      <div className="flex items-start">
        <Link
          href="/"
          className="mt-5 -mr-2 ml-2 rounded-full p-2 hover:bg-gray-200"
          aria-label="Close"
        >
          <CloseOutlinedIcon className="h-5 w-5" />
        </Link>
        <div>
          <div className="flex items-center space-x-4 p-4">
            <input
              type="text"
              className="w-full border-b border-gray-400 bg-transparent px-3 py-1.5 text-2xl font-medium focus:border-b-blue-600 focus:outline-hidden"
              placeholder="Add title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <button
              className="mr-2 rounded-full bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
              onClick={handleSave}
            >
              Save
            </button>
            <Dropdown<HTMLButtonElement>
              renderTrigger={({ onClick, ref }) => (
                <button
                  ref={ref}
                  onClick={onClick}
                  className="flex items-center rounded-full border border-gray-300 px-4 py-2 hover:bg-gray-100"
                >
                  More
                  <IconChevronDown className="ml-1 h-4 w-4" />
                </button>
              )}
              renderChildren={({ onClose }) => (
                <Menu options={moreOptions} onOptionClick={onClose} />
              )}
            />
          </div>

          {/* Date/time row */}
          <div className="mb-8 px-4 py-2">
            <EventTimeEditor
              wideView={true}
              formState={{
                start: startDate,
                end: endDate,
                allDay: isAllDay,
                recurrence: recurrence,
              }}
              updateEventForm={(updates) => {
                if (`start` in updates)
                  setStartDate(updates["start"] as string);
                if (`end` in updates) setEndDate(updates["end"] as string);
                if (`allDay` in updates)
                  setIsAllDay(updates["allDay"] as boolean);
                if (`recurrence` in updates)
                  setRecurrence(updates["recurrence"] as string[] | undefined);
              }}
            />
          </div>
        </div>
      </div>

      {/* Main content area with two tab systems side by side */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left side with Event details/Find a time tabs */}
        <div className="mr-4 flex w-2/3 flex-col">
          <div className="ml-14">
            <Tabs
              tabs={mainTabs}
              activeTab={activeMainTab}
              onTabChange={setActiveMainTab}
            />
          </div>

          {activeMainTab === "details" && (
            <div className="space-y-4 overflow-y-auto p-4">
              {/* Add Google Meet */}
              <div className="flex">
                <VideocamOutlinedIcon className="mt-1 mr-4 h-5 w-5 shrink-0" />
                <div className="flex-1">
                  <GoogleMeetConfig
                    eventId={eventId}
                    isNewEvent={isNewEvent}
                    conferenceData={conferenceData}
                    onUpdate={(newConferenceData) =>
                      setConferenceData(newConferenceData)
                    }
                  />
                </div>
              </div>

              {/* Location */}
              <div className="flex">
                <LocationOnOutlinedIcon className="mt-1 mr-4 h-5 w-5 shrink-0" />
                <input
                  type="text"
                  className="w-full rounded border-y-[3px] border-transparent bg-slate-200/70 px-3 py-1.5 hover:bg-slate-200 focus:border-b-blue-600 focus:outline-hidden"
                  placeholder="Add location"
                  value={location || ""}
                  onChange={(e) => setLocation(e.target.value || undefined)}
                />
              </div>

              {/* Notifications */}
              <div className="flex">
                <NotificationsNoneOutlinedIcon className="mt-1 mr-4 h-5 w-5 shrink-0" />
                <div className="w-full space-y-2">
                  {notifications.map((notif, idx) => (
                    <div key={idx} className="flex items-center space-x-2">
                      <div className="relative inline-block">
                        <select
                          className="w-full appearance-none rounded border-y-[3px] border-transparent bg-slate-200/70 px-3 py-1.5 pr-10 hover:bg-slate-200 focus:border-b-blue-600 focus:outline-hidden"
                          value={notif.method}
                          onChange={(e) => {
                            const newMethod = e.target.value as
                              | "popup"
                              | "email";
                            setNotifications((old) =>
                              old.map((n, i) =>
                                i === idx ? { ...n, method: newMethod } : n,
                              ),
                            );
                          }}
                        >
                          <option value="popup">Notification</option>
                          <option value="email">Email</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                          <IconChevronDown className="h-4 w-4 fill-current" />
                        </div>
                      </div>
                      <input
                        type="number"
                        className="w-16 rounded border-y-[3px] border-transparent bg-slate-200/70 px-3 py-1.5 hover:bg-slate-200 focus:border-b-blue-600 focus:outline-hidden"
                        value={(() => {
                          const mins = notif.minutes;
                          const currentUnit = (() => {
                            if (mins % (60 * 24 * 7) === 0 && mins > 0)
                              return "weeks";
                            if (mins % (60 * 24) === 0 && mins > 0)
                              return "days";
                            if (mins % 60 === 0 && mins > 0) return "hours";
                            return "minutes";
                          })();

                          if (currentUnit === "weeks") {
                            return mins / (60 * 24 * 7);
                          } else if (currentUnit === "days") {
                            return mins / (60 * 24);
                          } else if (currentUnit === "hours") {
                            return mins / 60;
                          } else {
                            return mins;
                          }
                        })()}
                        onChange={(e) => {
                          const inputValue = +e.target.value;
                          const currentUnit = (() => {
                            const mins = notif.minutes;
                            if (mins % (60 * 24 * 7) === 0 && mins > 0)
                              return "weeks";
                            if (mins % (60 * 24) === 0 && mins > 0)
                              return "days";
                            if (mins % 60 === 0 && mins > 0) return "hours";
                            return "minutes";
                          })();

                          let newMinutes: number;
                          if (currentUnit === "weeks") {
                            newMinutes = inputValue * (60 * 24 * 7);
                          } else if (currentUnit === "days") {
                            newMinutes = inputValue * (60 * 24);
                          } else if (currentUnit === "hours") {
                            newMinutes = inputValue * 60;
                          } else {
                            newMinutes = inputValue;
                          }

                          setNotifications((old) =>
                            old.map((n, i) =>
                              i === idx ? { ...n, minutes: newMinutes } : n,
                            ),
                          );
                        }}
                      />
                      <div className="relative inline-block">
                        <select
                          className="w-full appearance-none rounded border-y-[3px] border-transparent bg-slate-200/70 px-3 py-1.5 pr-10 hover:bg-slate-200 focus:border-b-blue-600 focus:outline-hidden"
                          onChange={(e) => {
                            const newUnit = e.target.value;
                            const currentUnit = (() => {
                              const mins = notif.minutes;
                              if (mins % (60 * 24 * 7) === 0 && mins > 0)
                                return "weeks";
                              if (mins % (60 * 24) === 0 && mins > 0)
                                return "days";
                              if (mins % 60 === 0 && mins > 0) return "hours";
                              return "minutes";
                            })();

                            let displayValue: number;
                            const mins = notif.minutes;

                            if (currentUnit === "weeks") {
                              displayValue = mins / (60 * 24 * 7);
                            } else if (currentUnit === "days") {
                              displayValue = mins / (60 * 24);
                            } else if (currentUnit === "hours") {
                              displayValue = mins / 60;
                            } else {
                              displayValue = mins;
                            }

                            let newMinutes: number;
                            if (newUnit === "weeks") {
                              newMinutes = displayValue * (60 * 24 * 7);
                            } else if (newUnit === "days") {
                              newMinutes = displayValue * (60 * 24);
                            } else if (newUnit === "hours") {
                              newMinutes = displayValue * 60;
                            } else {
                              newMinutes = displayValue;
                            }

                            setNotifications((old) =>
                              old.map((n, i) =>
                                i === idx ? { ...n, minutes: newMinutes } : n,
                              ),
                            );
                          }}
                          value={(() => {
                            const mins = notif.minutes;
                            if (mins % (60 * 24 * 7) === 0 && mins > 0)
                              return "weeks";
                            if (mins % (60 * 24) === 0 && mins > 0)
                              return "days";
                            if (mins % 60 === 0 && mins > 0) return "hours";
                            return "minutes";
                          })()}
                        >
                          <option value="minutes">minutes</option>
                          <option value="hours">hours</option>
                          <option value="days">days</option>
                          <option value="weeks">weeks</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                          <IconChevronDown className="h-4 w-4 fill-current" />
                        </div>
                      </div>
                      {/* "X" remove button */}
                      <button
                        className="flex h-6 w-6 items-center justify-center rounded-full font-medium text-gray-500 hover:bg-gray-200 hover:text-gray-700"
                        onClick={() => {
                          setNotifications((old) =>
                            old.filter((_, i) => i !== idx),
                          );
                        }}
                      >
                        ×
                      </button>
                    </div>
                  ))}
                  <button
                    className="mt-2 rounded-full px-4 py-2 text-blue-600 hover:bg-slate-200/70"
                    onClick={() => {
                      const newReminder = {
                        method: "popup" as const,
                        minutes: 10,
                      };
                      setNotifications([...notifications, newReminder]);
                    }}
                  >
                    Add notification
                  </button>
                </div>
              </div>

              {/* Owner row: Calendar dropdown and color picker */}
              <div className="flex">
                <InsertInvitationOutlinedIcon className="mt-1 mr-4 h-5 w-5 shrink-0" />
                <div className="relative mr-2 inline-block flex-1">
                  <select
                    className="w-full appearance-none rounded border-y-[3px] border-transparent bg-slate-200/70 px-3 py-1.5 pr-10 hover:bg-slate-200 focus:border-b-blue-600 focus:outline-hidden"
                    value={selectedCalendarId}
                    onChange={(e) => updateCalendarId(e.target.value)}
                  >
                    {Object.values(calendars).map((calendar) => (
                      <option key={calendar.id} value={calendar.id}>
                        {calendar.summary}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                    <IconChevronDown className="h-4 w-4 fill-current" />
                  </div>
                </div>

                {/* Color picker component */}
                <ColorPicker
                  selectedColor={
                    eventColor ||
                    calendars[
                      existingEvent?.calendarId || Object.keys(calendars)[0]!
                    ]?.backgroundColor ||
                    colorOptions.peacock.color
                  }
                  onChange={setEventColor}
                />
              </div>

              {/* Busy / Default visibility */}
              <div className="flex">
                <WorkOutlineOutlinedIcon className="mt-1 mr-4 h-5 w-5 shrink-0" />
                <div className="mr-2 flex-1">
                  <div className="relative inline-block w-full">
                    <select
                      className="w-full appearance-none rounded border-y-[3px] border-transparent bg-slate-200/70 px-3 py-1.5 pr-10 hover:bg-slate-200 focus:border-b-blue-600 focus:outline-hidden"
                      value={transparency}
                      onChange={(e) =>
                        setTransparency(
                          e.target.value as "opaque" | "transparent",
                        )
                      }
                    >
                      <option value="opaque">Busy</option>
                      <option value="transparent">Free</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                      <IconChevronDown className="h-4 w-4 fill-current" />
                    </div>
                  </div>
                </div>
                <div className="flex-1">
                  <div className="relative inline-block w-full">
                    <select
                      className="w-full appearance-none rounded border-y-[3px] border-transparent bg-slate-200/70 px-3 py-1.5 pr-10 hover:bg-slate-200 focus:border-b-blue-600 focus:outline-hidden"
                      value={visibility}
                      onChange={(e) =>
                        setVisibility(
                          e.target.value as "default" | "public" | "private",
                        )
                      }
                    >
                      <option value="default">Default visibility</option>
                      <option value="public">Public</option>
                      <option value="private">Private</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                      <IconChevronDown className="h-4 w-4 fill-current" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Description area */}
              <div className="flex">
                <NotesOutlinedIcon className="mt-1 mr-4 h-5 w-5 shrink-0" />
                <div className="w-full">
                  <textarea
                    className="w-full rounded border-y-[3px] border-transparent bg-slate-200/70 px-3 py-1.5 hover:bg-slate-200 focus:border-b-blue-600 focus:outline-hidden"
                    rows={4}
                    placeholder="Add description"
                    value={description || ""}
                    onChange={(e) => setDescription(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right side with Guests tab */}
        <div className="flex w-1/3 flex-col">
          <Tabs
            tabs={guestsTabs}
            activeTab={activeGuestsTab}
            onTabChange={() => {}}
          />

          <div className="h-full space-y-4 overflow-y-auto p-4">
            <div>
              <GuestListEditor
                organizerId={existingEvent?.organizer.id ?? user.id}
                attendees={
                  localAttendees?.map((a) => ({
                    email: a.email,
                    organizer: a.organizer,
                    optional: a.optional,
                  })) ?? []
                }
                onAttendeeAdd={handleAddAttendee}
                onAttendeeRemove={handleRemoveAttendee}
                onToggleOptional={handleToggleOptional}
              />
            </div>

            {/* Guest permissions */}
            <div className="mt-4">
              <div className="mb-2 font-medium">Guest permissions</div>
              <div className="space-y-1">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    defaultChecked={canModifyEvent ?? false}
                    onChange={(e) => setCanModifyEvent(e.target.checked)}
                  />
                  <span>Modify event</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    defaultChecked={canInviteOthers ?? true}
                    onChange={(e) => setCanInviteOthers(e.target.checked)}
                  />
                  <span>Invite others</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    defaultChecked={canSeeGuestList ?? true}
                    onChange={(e) => setCanSeeGuestList(e.target.checked)}
                  />
                  <span>See guest list</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export default EventEditPage;
