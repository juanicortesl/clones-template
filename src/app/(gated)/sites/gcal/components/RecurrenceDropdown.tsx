import { DateTime } from "luxon";
import React, { useMemo } from "react";
import {
  getOrdinal,
  getRecurrenceDisplayText,
  getRecurrenceFromParam,
} from "../utils/recurrence";
import { IconChevronDown } from "./icons/icon-chevron-down";
import { Dropdown } from "./ui/dropdown";
import { Menu } from "./ui/menu";

type RecurrenceDropdownProps = {
  value: string[] | undefined;
  onChange: (value: string[] | undefined) => void;
  className?: string;
  startDate: DateTime;
};

export const RecurrenceDropdown: React.FC<RecurrenceDropdownProps> = ({
  value,
  onChange,
  className = "",
  startDate,
}) => {
  // Define the recurrence options
  const repeatOptions = useMemo(
    () => [
      {
        label: "Does not repeat",
        onClick: () => onChange(getRecurrenceFromParam(undefined, startDate)),
      },
      {
        label: "Daily",
        onClick: () => onChange(getRecurrenceFromParam("daily", startDate)),
      },
      {
        label: `Weekly on ${startDate.weekdayLong}`,
        onClick: () => {
          onChange(getRecurrenceFromParam("weekly", startDate));
        },
      },
      {
        label: `Monthly on the ${getOrdinal(startDate.day)} ${
          startDate.weekdayLong
        }`,
        onClick: () => {
          onChange(getRecurrenceFromParam("monthly", startDate));
        },
      },
      {
        label: `Annually on ${startDate.monthLong} ${startDate.day}`,
        onClick: () => {
          onChange(getRecurrenceFromParam("yearly", startDate));
        },
      },
      {
        label: "Every weekday (Monday to Friday)",
        onClick: () => {
          onChange(getRecurrenceFromParam("weekdays", startDate));
        },
      },
    ],
    [startDate, onChange],
  );

  return (
    <Dropdown<HTMLButtonElement>
      renderTrigger={({ onClick, ref }) => (
        <button
          ref={ref}
          onClick={onClick}
          className={`rounded border-y-[3px] border-transparent bg-slate-200/70 px-3 py-1.5 hover:bg-slate-200 focus:border-b-blue-600 focus:outline-hidden ${className}`}
        >
          {getRecurrenceDisplayText(value) || "Does not repeat"}
          <IconChevronDown className="ml-1 inline h-3 w-3" />
        </button>
      )}
      renderChildren={({ onClose }) => (
        <Menu options={repeatOptions} onOptionClick={onClose} />
      )}
    />
  );
};
