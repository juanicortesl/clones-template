import React from "react";
import { Button } from "./ui/Button";
import { useGCalOperations } from "@/lib/site-mock-backends/gcal/selectors";

// Import the exact conference data type from CalendarEvent
import type { CalendarEvent } from "@/lib/site-mock-backends/gcal/types";

type GoogleMeetConfigProps = {
  eventId: string;
  isNewEvent: boolean;
  conferenceData?: CalendarEvent[`conferenceData`];
  onUpdate: (conferenceData: CalendarEvent[`conferenceData`]) => void;
};

export const GoogleMeetConfig: React.FC<GoogleMeetConfigProps> = ({
  eventId,
  isNewEvent,
  conferenceData,
  onUpdate,
}) => {
  const { updateEvent } = useGCalOperations();
  const hasMeet = conferenceData && conferenceData.conferenceId;

  const handleAddMeet = () => {
    // Generate a meet ID with a predictable pattern
    const meetCode = generateMeetCode();
    const meetUri = `https://meet.google.com/${meetCode}`;

    // Create conference data structure that matches the CalendarEvent type
    const newConferenceData: CalendarEvent[`conferenceData`] = {
      conferenceId: meetCode,
      conferenceSolution: {
        key: { type: "hangoutsMeet" },
        name: "Google Meet",
        iconUri:
          "https://fonts.gstatic.com/s/i/productlogos/meet_2020q4/v6/web-512dp/logo_meet_2020q4_color_2x_web_512dp.png",
      },
      entryPoints: [
        {
          entryPointType: "video",
          uri: meetUri,
          label: meetUri,
        },
      ],
    };

    // If this isn't a new event, update it directly
    if (!isNewEvent) {
      updateEvent({ eventId, updates: { conferenceData: newConferenceData } });
    }

    // Call the onUpdate callback to update parent component state
    onUpdate(newConferenceData);
  };

  const handleRemoveMeet = () => {
    // If this isn't a new event, update it directly
    if (!isNewEvent) {
      updateEvent({ eventId, updates: { conferenceData: undefined } });
    }

    // Call the onUpdate callback to update parent component state
    onUpdate(undefined);
  };

  // Helper function to generate a Google Meet code (typically 3 parts with 4 chars each)
  const generateMeetCode = () => {
    const chars = "abcdefghijklmnopqrstuvwxyz";

    // Generate 3 groups of 4 random characters
    const part1 = Array.from(
      { length: 3 },
      () => chars[Math.floor(Math.random() * chars.length)],
    ).join("");
    const part2 = Array.from(
      { length: 4 },
      () => chars[Math.floor(Math.random() * chars.length)],
    ).join("");
    const part3 = Array.from(
      { length: 3 },
      () => chars[Math.floor(Math.random() * chars.length)],
    ).join("");

    return `${part1}-${part2}-${part3}`;
  };

  return (
    <div>
      {hasMeet ? (
        <div className="relative">
          <Button
            variant="primary"
            className="rounded-full px-5"
            onClick={() =>
              window.open(conferenceData?.entryPoints?.[0]?.uri, "_blank")
            }
          >
            Join with Google Meet
          </Button>
          <div className="mt-1 text-xs text-gray-600">
            {conferenceData?.entryPoints?.[0]?.uri?.replace("https://", "")}
          </div>
          <button
            className="absolute top-1/2 right-0 -translate-y-1/2 text-gray-500 hover:text-gray-700"
            onClick={handleRemoveMeet}
            aria-label="Remove Google Meet"
          >
            ✕
          </button>
        </div>
      ) : (
        <button
          className="px-3 py-2 text-gray-600 hover:bg-slate-100"
          onClick={handleAddMeet}
        >
          Add Google Meet video conferencing
        </button>
      )}
    </div>
  );
};
