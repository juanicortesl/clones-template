"use client";

import React, { useState, useRef } from "react";
import { EventTimeEditor } from "./EventTimeEditor";
import {
  formatDateTime,
  parseISO,
  isSameDay,
} from "@/app/(gated)/sites/gcal/utils/timeGrid";

type EventTimeConfigProps = {
  formState: {
    start: string;
    end: string;
    allDay: boolean;
    recurrence?: string[];
  };
  updateEventForm: (updates: Partial<Record<string, unknown>>) => void;
  showRepeat?: boolean;
};

export const EventTimeConfig: React.FC<EventTimeConfigProps> = ({
  formState,
  updateEventForm,
  showRepeat = true,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Format dates for display
  const getDisplayText = () => {
    const startDate = parseISO(formState.start);
    const endDate = parseISO(formState.end);

    let dateText = formatDateTime(startDate, "EEEE, MMMM d");

    if (formState.allDay) {
      if (!isSameDay(startDate, endDate)) {
        dateText += ` – ${formatDateTime(endDate, "EEEE, MMMM d")}`;
      }
    } else {
      dateText += `   ${formatDateTime(startDate, "h:mma")} – ${formatDateTime(
        endDate,
        "h:mma",
      )}`;
    }

    return dateText;
  };

  return (
    <div
      ref={containerRef}
      className={`flex rounded ${
        !isEditing ? "cursor-pointer p-2 hover:bg-gray-100" : "py-2"
      }`}
      onClick={() => !isEditing && setIsEditing(true)}
    >
      <div className="flex-1">
        {!isEditing ? (
          <div className="text-sm">
            <div className="text-gray-700">{getDisplayText()}</div>
            <div className="text-gray-500">Time zone · Does not repeat</div>
          </div>
        ) : (
          <EventTimeEditor
            formState={formState}
            updateEventForm={updateEventForm}
            showRepeat={showRepeat}
          />
        )}
      </div>
    </div>
  );
};
