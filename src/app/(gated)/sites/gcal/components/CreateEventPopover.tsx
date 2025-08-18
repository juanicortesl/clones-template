"use client";

import { useRouter } from "next/navigation";
import React, { useState, useEffect, memo, FC } from "react";
import { colorOptions } from "../utils/color";
import { EventTimeConfig } from "./EventTimeConfig";
import { useGCalUI } from "./GCalUIContext";
import { GoogleMeetConfig } from "./GoogleMeetConfig";
import { GuestListEditor } from "./GuestListEditor";
import { IconAttendees } from "./icons/icon-attendees";
import { IconCalendar } from "./icons/icon-calendar";
import { IconCamera } from "./icons/icon-camera";
import { IconDescription } from "./icons/icon-description";
import { IconLocation } from "./icons/icon-location";
import { Popover } from "./popover";
import { Button } from "./ui/Button";
import {
  useGCalOperations,
  useMyCalendars,
} from "@/lib/site-mock-backends/gcal/selectors";
import { useGCalStore } from "@/lib/site-mock-backends/gcal";

const CreateEventPopover: FC = memo(function CreateEventPopover() {
  const {
    eventFormState: formState,
    updateEventForm,
    closePopover,
    resetEventForm,
  } = useGCalUI();
  const calendars = useMyCalendars();
  const { createEvent } = useGCalOperations();
  const user = useGCalStore((state) => state.user);

  const router = useRouter();

  // Extract save event logic into a reusable function
  const handleSaveEvent = () => {
    console.log("attendees", formState.attendees);
    const eventData = {
      summary: formState.summary,
      description: formState.description,
      location: formState.location,
      start: formState.allDay
        ? { date: formState.start }
        : { dateTime: formState.start },
      end: formState.allDay
        ? { date: formState.end }
        : { dateTime: formState.end },
      calendarId: formState.calendarId,
      attendees: formState.attendees,
      visibility: formState.visibility,
      transparency: formState.transparency,
      reminders: formState.reminders,
      recurrence: formState.recurrence,
    };

    // Create the event
    // If we have conference data, send it to createEvent
    if (formState.conferenceData && formState.conferenceDataEnabled) {
      // Cast to appropriate type to include conferenceData
      (
        eventData as typeof eventData & {
          conferenceData: typeof formState.conferenceData;
        }
      ).conferenceData = formState.conferenceData;
    }

    createEvent({ eventData });

    closePopover();
    resetEventForm();
  };

  return (
    <Popover
      draggable
      className="min-w-[460px]"
      content={
        <>
          {/* Title input */}
          <div className="flex items-start">
            <div className="mt-3 mr-2 flex w-8 shrink-0 justify-center">
              {/* Empty div to align with other inputs */}
            </div>
            <div className="flex-1">
              <input
                type="text"
                placeholder="Add title"
                value={formState.summary}
                onChange={(e) => updateEventForm({ summary: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSaveEvent();
                  }
                }}
                className="w-full border-b border-gray-400 bg-transparent px-3 py-1.5 text-lg font-medium focus:border-b-blue-600 focus:outline-hidden"
                autoFocus
              />
            </div>
          </div>

          {/* Time configuration */}
          <div className="flex items-start">
            <div className="mt-3 mr-2 flex w-8 shrink-0 justify-center">
              <IconCalendar />
            </div>
            <div className="flex-1">
              <EventTimeConfig
                formState={formState}
                updateEventForm={updateEventForm}
              />
            </div>
          </div>

          {/* Add guests */}
          <div className="flex items-start">
            <div className="mr-2 flex w-8 shrink-0 justify-center pt-2">
              <IconAttendees />
            </div>
            <div className="flex-1">
              <GuestListEditor
                organizerId={user.id}
                attendees={formState.attendees || []}
                onAttendeeAdd={(attendee) => {
                  // Create a new attendees array
                  const currentAttendees = formState.attendees || [];
                  let newAttendees = [];

                  // If this is the first guest and the current user is not already an attendee,
                  // add current user as organizer first
                  if (currentAttendees.length === 0) {
                    // Add the current user as organizer
                    newAttendees.push({
                      email: user.email, // Current user email
                      responseStatus: "accepted" as const,
                      organizer: true,
                    });
                  } else {
                    // Just use existing attendees
                    newAttendees = [...currentAttendees];
                  }

                  // Add the new attendee after the current user
                  newAttendees.push({
                    ...attendee,
                    responseStatus: "needsAction" as const,
                    organizer: false,
                  });

                  // Update the form state
                  updateEventForm({ attendees: newAttendees });
                }}
                onAttendeeRemove={(email) =>
                  updateEventForm({
                    attendees: (formState.attendees || []).filter(
                      (a) => a.email !== email,
                    ),
                  })
                }
                onToggleOptional={(email) => {
                  const attendees = formState.attendees || [];
                  const updatedAttendees = attendees.map((a) =>
                    a.email === email ? { ...a, optional: !a.optional } : a,
                  );
                  updateEventForm({ attendees: updatedAttendees });
                }}
              />
            </div>
          </div>

          {/* Google Meet - Replace with AddGoogleMeetButton */}
          <div className="flex items-center">
            <div className="mr-2 flex w-8 shrink-0 justify-center">
              <IconCamera />
            </div>
            <div className="flex-1">
              <GoogleMeetConfig
                eventId="new"
                isNewEvent={true}
                conferenceData={formState.conferenceData}
                onUpdate={(newConferenceData) => {
                  // Update both conferenceData and conferenceDataEnabled
                  updateEventForm({
                    conferenceData: newConferenceData,
                    conferenceDataEnabled: !!newConferenceData,
                  });
                }}
              />
            </div>
          </div>

          {/* Location */}
          <div className="flex items-center">
            <div className="mr-2 flex w-8 shrink-0 justify-center">
              <IconLocation />
            </div>
            <div className="flex-1">
              <input
                type="text"
                placeholder="Add location"
                value={formState.location}
                onChange={(e) => updateEventForm({ location: e.target.value })}
                className="w-full rounded border-y-[3px] border-transparent bg-slate-200/70 px-3 py-1.5 hover:bg-slate-200 focus:border-b-blue-600 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Description */}
          <div className="flex items-start">
            <div className="mr-2 flex w-8 shrink-0 justify-center pt-2">
              <IconDescription />
            </div>
            <div className="flex-1">
              <textarea
                placeholder="Add description"
                value={formState.description}
                onChange={(e) =>
                  updateEventForm({ description: e.target.value })
                }
                rows={2}
                className="w-full resize-none rounded border-y-[3px] border-transparent bg-slate-200/70 px-3 py-1.5 hover:bg-slate-200 focus:border-b-blue-600 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Calendar selection - SIMPLIFIED */}
          <div className="flex items-center">
            <div className="mr-2 flex w-8 shrink-0 justify-center">
              <div
                className="h-4 w-4 rounded-full"
                style={{
                  backgroundColor:
                    calendars[formState.calendarId]?.backgroundColor ||
                    colorOptions.peacock.color,
                }}
              ></div>
            </div>
            <div className="flex-1">
              <select
                value={formState.calendarId}
                onChange={(e) =>
                  updateEventForm({ calendarId: e.target.value })
                }
                className="w-full border-none bg-transparent p-0 text-sm focus:border-none focus:outline-hidden"
              >
                {Object.values(calendars)
                  .filter(
                    (calendar) =>
                      calendar.accessRole === "owner" ||
                      calendar.accessRole === "writer",
                  )
                  .map((calendar) => (
                    <option key={calendar.id} value={calendar.id}>
                      {calendar.summary}
                    </option>
                  ))}
              </select>
            </div>
          </div>
        </>
      }
      footerContent={
        <div className="flex justify-end gap-2">
          <Button
            className="rounded-full"
            onClick={() => {
              router.push("/eventedit/new");
              closePopover();
            }}
            variant="ghost"
            size="default"
          >
            More options
          </Button>

          <Button
            onClick={handleSaveEvent}
            variant="primary"
            size="default"
            className="rounded-full"
          >
            Save
          </Button>
        </div>
      }
    />
  );
});

export default CreateEventPopover;
