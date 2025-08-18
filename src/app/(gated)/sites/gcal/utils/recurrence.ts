import { DateTime } from "luxon";
import { CalendarEventParams } from "@/lib/site-mock-backends/gcal/initial-data/generate/types";
import { CalendarEvent } from "@/lib/site-mock-backends/gcal/types";

export function getRecurrenceFromParam(
  recurrence: CalendarEventParams["recurrence"],
  startDate: DateTime,
): CalendarEvent["recurrence"] {
  switch (recurrence) {
    case "daily": {
      return [`RRULE:FREQ=DAILY`];
    }
    case "weekly": {
      const dayCode = getDayCode(startDate.weekday);
      return [`RRULE:FREQ=WEEKLY;BYDAY=${dayCode}`];
    }
    case "monthly": {
      const weekNum = Math.ceil(startDate.day / 7);
      const dayCode = getDayCode(startDate.weekday);
      return [`RRULE:FREQ=MONTHLY;BYDAY=${weekNum}${dayCode}`];
    }
    case "yearly": {
      return [
        `RRULE:FREQ=YEARLY;BYMONTH=${startDate.month};BYMONTHDAY=${startDate.day}`,
      ];
    }
    case "weekdays": {
      return [`RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR`];
    }
  }
  return undefined;
}

// Helper to get ordinal suffix (1st, 2nd, 3rd, etc.)
export function getOrdinal(n: number): string {
  const weekNum = Math.ceil(n / 7);
  const suffixes = ["first", "second", "third", "fourth", "fifth"];
  return suffixes[weekNum - 1] || "last";
}

// Generate day code for RRULE (MO, TU, WE, etc.)
export function getDayCode(day: number): string {
  const codes = ["MO", "TU", "WE", "TH", "FR", "SA", "SU"];
  return codes[(day - 1) % 7]!;
}

export function getRecurrenceDisplayText(
  recurrence: string[] | undefined,
): string {
  if (!recurrence || recurrence.length === 0) return "";

  const rrule = recurrence[0]; // Use the first rule in the array

  if (!rrule || rrule === "Does not repeat") return "";

  // Parse RRULE components
  const parseRRule = (rule: string) => {
    // Strip RRULE: prefix if present
    const cleanRule = rule.startsWith("RRULE:") ? rule.substring(6) : rule;

    // Split into components and convert to object
    const parts = cleanRule.split(";");
    const ruleObj: Record<string, string> = {};

    parts.forEach((part) => {
      const [key, value] = part.split("=");
      ruleObj[key!] = value!;
    });

    return ruleObj;
  };

  const ruleObj = parseRRule(rrule);
  const freq = ruleObj["FREQ"];

  if (freq === "DAILY") return "Daily";

  if (freq === "WEEKLY") {
    const byDay = ruleObj["BYDAY"];

    if (byDay === "MO,TU,WE,TH,FR") {
      return "Every weekday (Monday to Friday)";
    }

    if (byDay) {
      // Convert day code to full name
      const dayMap: Record<string, string> = {
        MO: "Monday",
        TU: "Tuesday",
        WE: "Wednesday",
        TH: "Thursday",
        FR: "Friday",
        SA: "Saturday",
        SU: "Sunday",
      };

      // Extract day code (might have a number prefix like 2MO)
      const dayCode = byDay.replace(/^\d+/, "");
      const dayName = dayMap[dayCode] || dayCode;

      return `Weekly on ${dayName}`;
    }

    return "Weekly";
  }

  if (freq === "MONTHLY") {
    if (ruleObj["BYDAY"]) {
      // Format: 2MO (2nd Monday)
      const byDay = ruleObj["BYDAY"];
      const match = byDay.match(/^(\d+)([A-Z]{2})$/);

      if (match) {
        const weekNum = parseInt(match[1]!, 10);
        const dayCode = match[2];

        const dayMap: Record<string, string> = {
          MO: "Monday",
          TU: "Tuesday",
          WE: "Wednesday",
          TH: "Thursday",
          FR: "Friday",
          SA: "Saturday",
          SU: "Sunday",
        };

        const ordinals = ["first", "second", "third", "fourth", "fifth"];
        const ordinal = ordinals[weekNum - 1] || "last";
        const day = dayMap[dayCode!] || dayCode;

        return `Monthly on the ${ordinal} ${day}`;
      }
    }

    if (ruleObj["BYMONTHDAY"]) {
      const day = parseInt(ruleObj["BYMONTHDAY"], 10);
      return `Monthly on day ${day}`;
    }

    return "Monthly";
  }

  if (freq === "YEARLY") {
    if (ruleObj["BYMONTH"] && ruleObj["BYMONTHDAY"]) {
      const monthNum = parseInt(ruleObj["BYMONTH"], 10);
      const day = parseInt(ruleObj["BYMONTHDAY"], 10);

      const monthNames = [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ];

      const month = monthNames[monthNum - 1] || `Month ${monthNum}`;

      return `Annually on ${month} ${day}`;
    }

    return "Annually";
  }

  return rrule;
}
